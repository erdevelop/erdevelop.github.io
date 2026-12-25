/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Not Defteri · arayüz: defter ağacı, sayfa listesi, yazı alanı. Veri notlar-veri.js, eşitleme notlar-bulut.js */
'use strict';
const SV = d => '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>', IK = {
  ara: SV('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'), defter: SV('<path d="M6 3h12a1 1 0 011 1v16a1 1 0 01-1 1H6a2 2 0 01-2-2V5a2 2 0 012-2zM8 3v18M12 8h4"/>'), saat: SV('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'), pim: SV('<path d="M9 3h6l-1 6 4 4H6l4-4-1-6zM12 13v8"/>'), is: SV('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12l3 3 5-6"/>'), cop: SV('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>'),
  ok: SV('<path d="M9 5l7 7-7 7"/>'), arti: SV('<path d="M12 5v14M5 12h14"/>'), nokta: SV('<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'), geri: SV('<path d="M15 5l-7 7 7 7"/>'), sablon: SV('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M10 10v10"/>'), bulut: SV('<path d="M7 18a4 4 0 01-.5-8A6 6 0 0118 9a4.5 4.5 0 010 9H7z"/>'),
  kisiler: SV('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 010 6.500M18 14.500c2.200.8 3.500 2.600 3.500 5.500"/>'),
  sayfa: SV('<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>'), kalem: SV('<path d="M4 20l1-4L16 5l3 3L8 19l-4 1z"/>'), ust: SV('<path d="M12 19V5M6 11l6-6 6 6"/>'), alt: SV('<path d="M12 5v14M6 13l6 6 6-6"/>'), tasi: SV('<path d="M4 7h6l2 2h8v10H4zM11 14h5M14 12l2 2-2 2"/>'), kopya: SV('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>'), bag: SV('<path d="M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1"/>'), yazdir: SV('<path d="M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7z"/>'), indir: SV('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'), yukle: SV('<path d="M12 16V5M7 9l5-5 5 5M5 20h14"/>'),
  tam: SV('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), liste: SV('<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>'), sirali: SV('<path d="M10 6h10M10 12h10M10 18h10M4 4.500l1.500-.5v4M4 14c0-1.500 2.500-1.500 2.500 0 0 1-2.500 2-2.500 3h2.500"/>'), icgir: SV('<path d="M4 5h16M11 10h9M11 14h9M4 19h16M4 9.500l3.500 2.500L4 14.500"/>'), iccik: SV('<path d="M4 5h16M11 10h9M11 14h9M4 19h16M7.500 9.500L4 12l3.500 2.500"/>'), resim: SV('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.500" cy="10" r="1.500"/><path d="M4 18l5-5 3 3 4-5 5 6"/>'), ciz: SV('<path d="M3 17c3-8 6-9 7-6s-3 7 0 7 4-8 7-8 0 6 4 5"/>'), tablo: SV('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16M15 4v16"/>'), cizgi: SV('<path d="M4 12h16"/>'), takvim: SV('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>'), gerial: SV('<path d="M8 5L4 9l4 4M4 9h10a5 5 0 010 10h-4"/>'), ileri: SV('<path d="M16 5l4 4-4 4M20 9H10a5 5 0 000 10h4"/>'), temiz: SV('<path d="M5 5h12M11 5L9 15M15 14l5 5M20 14l-5 5"/>'), vurgu: SV('<path d="M9 14l-3 3 1 2h4l1-2M9 14l7-10 4 3-7 10-4-3zM4 22h16"/>'), kagit: SV('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h8"/>'), gecmis: SV('<path d="M4 12a8 8 0 108-8 8 8 0 00-7 4M4 4v4h4M12 8v4l3 2"/>')
};
const W = { ls: '', gor: 0, sec: 'b0', acik: null, kirli: false, q: '', kapaliD: new Set() }, kok = byId('nd'), yaziEl = byId('nd-yazi'), adEl = byId('nd-ad'), dar = matchMedia('(max-width:820px)'), OZEL = ['son', 'pim', 'is', 'cop'];
const sirala = L => L.sort((a, b) => a.o - b.o || a.c - b.c || (a.id < b.id ? -1 : 1)), dil = () => T('tr-TR', 'en-GB'), adi = (x, y) => x.ad || y || T('Başlıksız sayfa', 'Untitled page');
const defterler = () => sirala(ND.hepsi('d')), bolumler = d => sirala(ND.hepsi('b').filter(x => x.d === d)), sayfalar = b => sirala(ND.hepsi('s').filter(x => x.b === b && !x.cop));
const al = id => { const x = ND.K.get(id); return x && !x.x ? x : null; };
const metinler = new Map(), metin = s => { const m = metinler.get(s.id); if (m && m.h === s.h) return m.m; const y = duzMetin(s.h); metinler.set(s.id, { h: s.h, m: y }); return y; };
const degistir = (id, o) => { const x = al(id); if (!x) return Promise.resolve(); const p = ND.yaz({ ...x, ...o }); BU.planla(); return p.catch(() => { }); };
const ekle = x => { const p = ND.yaz(x); BU.planla(); return p.catch(() => { }); };
let kalici = false; const kaliciIste = () => { if (kalici) return; kalici = true; try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { } };
ND.dolu = () => toast(T('Kaydedilemedi: cihazda yer kalmamış olabilir. Yedek al ve yer aç.', 'Could not save: the device may be out of space. Save a backup and free some space.'), 6000);

/* ---- küçük parçalar: menü, soru, seçim ---- */
let menuEl = null, menuDon = null;
function menuKapat() { if (menuEl) { menuEl.remove(); menuEl = null; if (menuDon && menuDon.isConnected && !yaziEl.contains(document.activeElement)) menuDon.focus({ preventScroll: true }); } }
/* öğeler: [ikon, ad, iş, 'kir'?] · '-' ayraç · 'metin' başlık · { renk, sec, is } renk sırası */
function menu(yer, ogeler) {
  menuKapat(); const m = document.createElement('div'); m.className = 'nd-menu'; m.setAttribute('role', 'menu'); menuDon = yer;
  for (const o of ogeler) {
    if (!o) continue;
    if (o === '-') m.appendChild(document.createElement('hr'));
    else if (typeof o === 'string') { const b = document.createElement('div'); b.className = 'bs'; b.textContent = o; m.appendChild(b); }
    else if (o.renk) { const d = document.createElement('div'); d.className = 'nd-renk'; o.renk.forEach(([r, ad]) => { const b = document.createElement('button'); b.type = 'button'; b.style.background = r || 'transparent'; b.textContent = r ? '' : '✕'; b.setAttribute('aria-label', ad || r || T('Renksiz', 'No colour')); b.className = o.sec === r ? 'on' : ''; b.onmousedown = e => e.preventDefault(); b.onclick = () => { menuKapat(); o.is(r); }; d.appendChild(b); }); m.appendChild(d); }
    else { const b = document.createElement('button'); b.type = 'button'; b.className = 'm' + (o[3] ? ' kir' : ''); b.setAttribute('role', 'menuitem'); b.innerHTML = (o[0] || '') + '<span></span>'; b.lastChild.textContent = o[1]; b.onmousedown = e => e.preventDefault(); b.onclick = () => { menuKapat(); o[2](); }; m.appendChild(b); }
  }
  document.body.appendChild(m); menuEl = m; const r = yer.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight;
  m.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px'; m.style.top = (r.bottom + h + 8 > innerHeight ? Math.max(8, r.top - h - 4) : r.bottom + 4) + 'px';
}
addEventListener('pointerdown', e => { if (menuEl && !menuEl.contains(e.target)) menuKapat(); }, true);
addEventListener('keydown', e => { if (menuEl && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); menuKapat(); } else if (menuEl && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); const L = [...menuEl.querySelectorAll('button')], i = L.indexOf(document.activeElement); L[(i + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length].focus(); } }, true);
function pencere(ic, kur, sinif) {
  const d = document.createElement('dialog'); d.className = 'nd-dlg ' + (sinif || ''); d.innerHTML = ic; document.body.appendChild(d); d.addEventListener('close', () => d.remove());
  d.addEventListener('click', e => { if (e.target === d) d.close(); }); if (kur) kur(d, s => d.querySelector(s)); d.showModal(); return d;
}
const sor = (baslik, deger, yer) => new Promise(ok => { let s = null; const d = pencere('<h2>' + esc(baslik) + '</h2><form method="dialog"><input maxlength="80" aria-label="' + esc(baslik) + '" placeholder="' + esc(yer || '') + '"><div class="btns"><button type="button" class="btn ghost">' + T('Vazgeç', 'Cancel') + '</button><button class="btn">' + T('Tamam', 'OK') + '</button></div></form>', (d, $1) => { $1('input').value = deger || ''; $1('.ghost').onclick = () => d.close(); $1('form').onsubmit = () => { s = $1('input').value.replace(/\s+/g, ' ').trim() || null; }; d.addEventListener('close', () => ok(s)); }); d.querySelector('input').select(); });
const onay = (m, dugme) => new Promise(ok => { let s = false; pencere('<p>' + esc(m) + '</p><div class="btns"><button type="button" class="btn ghost">' + T('Vazgeç', 'Cancel') + '</button><button type="button" class="btn red">' + esc(dugme) + '</button></div>', (d, $1) => { $1('.ghost').onclick = () => d.close(); $1('.red').onclick = () => { s = true; d.close(); }; d.addEventListener('close', () => ok(s)); }); });
function secim(baslik, L, bos) { return new Promise(ok => { let s = null; pencere('<h2>' + esc(baslik) + '</h2><div class="sec">' + (L.map((x, i) => '<button type="button" data-i="' + i + '">' + esc(x[1]) + (x[2] ? '<small>' + esc(x[2]) + '</small>' : '') + '</button>').join('') || '<p class="nd-bos">' + esc(bos || '') + '</p>') + '</div>', d => { d.onclick = e => { const b = e.target.closest('[data-i]'); if (b) { s = L[b.dataset.i][0]; d.close(); } }; d.addEventListener('close', () => ok(s)); }); }); }
function geriAl(m, f) { toast(m, 6000); const t = byId('toast'), b = document.createElement('button'); b.type = 'button'; b.textContent = T('Geri al', 'Undo'); b.style.cssText = 'margin-left:12px;border:0;background:none;color:inherit;font:inherit;font-weight:800;text-decoration:underline;cursor:pointer;pointer-events:auto'; b.onclick = () => { t.classList.remove('on'); f(); }; t.appendChild(b); setTimeout(() => b.remove(), 6000); }

/* ---- gezinme: telefonda 0 defterler, 1 sayfalar, 2 sayfa ---- */
function gor(n) { W.gor = n; kok.dataset.gor = n; if (dar.matches) scrollTo(0, 0); }
function ileri(n) { if (dar.matches && n > W.gor) for (let i = W.gor + 1; i <= n; i++) history.pushState({ nd: i }, ''); gor(n); }
function geriGit() { if (history.state && history.state.nd) history.back(); else gor(W.sec === 'is' ? 0 : Math.max(0, W.gor - 1)); }
addEventListener('popstate', e => { if (!dar.matches) return; menuKapat(); const n = (e.state && e.state.nd) || 0; if (W.gor === 2) kaydet(); gor(W.sec === 'is' && n === 1 ? 0 : n); });

function secYer(id, git) {
  kaydet(); W.sec = id; W.q = ''; byId('nd-ara').value = ''; const b = al(id); if (b && b.k === 'b') W.kapaliD.delete(b.d);
  const sade = id === 'is'; kok.classList.toggle('isler', sade); byId('nd-is').hidden = !sade; byId('nd-sayfa').hidden = sade;
  if (sade) { W.acik = null; isCiz(); if (!ORT.birak) BU.oturum().then(u => { if (u) { ORT.onbellek(u); ORT.basla(); } }); }
  ciz(); if (!dar.matches && !sade) { const L = listem(); if (!L.some(x => x.id === W.acik)) L.length ? sayfaAc(L[0].id, false) : bosSayfa(); }
  if (git) ileri(sade ? 2 : 1); hatirla();
}
const hatirla = () => LS.set('notlar-cache-yer', JSON.stringify([W.sec, W.acik, W.ls]));

/* ---- sol ağaç ---- */
function agacCiz() {
  const S = ND.hepsi('s'), say = {}; let cop = 0, pim = 0; for (const s of S) { if (s.cop) cop++; else { say[s.b] = (say[s.b] || 0) + 1; if (s.sab) pim++; } }
  const LL = listeler(), acikSay = LL.map(l => isler(l.id).filter(x => !x.ok).length), acikIs = acikSay.reduce((a, b) => a + b, 0);
  byId('nd-acik').textContent = acikIs || ''; $$('#nd-tabs button').forEach(b => b.classList.toggle('on', (b.dataset.t === 'is') === (W.sec === 'is')));
  const oz = (id, ik, ad, n) => '<div class="nd-s' + (W.sec === id && !W.q ? ' on' : '') + '"><button type="button" data-yer="' + id + '">' + ik + '<span>' + ad + '</span>' + (n ? '<small>' + n + '</small>' : '') + '</button></div>';
  const dh = (id, ad) => '<button type="button" class="nd-ib dh" data-men="' + id + '" aria-label="' + esc(ad) + ' · ' + T('seçenekler', 'options') + '">' + IK.nokta + '</button>';
  const y = byId('nd-agac'), kay = y.scrollTop;
  y.innerHTML = '<h2>' + T('Yapılacaklar', 'To-do') + '<button type="button" class="nd-ib" data-yenil aria-label="' + T('Yeni liste', 'New list') + '" title="' + T('Yeni liste', 'New list') + '">' + IK.arti + '</button></h2>'
    + LL.map((l, i) => '<div class="nd-s lis' + (W.sec === 'is' && W.ls === l.id ? ' on' : '') + '" style="--r:' + (l.r || ND_RENK[0]) + '"><button type="button" data-ls="' + esc(l.id) + '">' + (l.id ? '<i></i>' : IK.is) + '<span>' + esc(l.ad) + '</span>' + (l.ort ? IK.kisiler.replace('<svg', '<svg class="ort"') : '') + (acikSay[i] ? '<small>' + acikSay[i] + '</small>' : '') + '</button></div>').join('')
    + '<h2>' + T('Sayfalar', 'Pages') + '</h2>' + oz('son', IK.saat, T('Son düzenlenenler', 'Recently edited')) + oz('pim', IK.pim, T('Sabitlenenler', 'Pinned'), pim)
    + '<h2>' + T('Defterler', 'Notebooks') + '<button type="button" class="nd-ib" data-yenid aria-label="' + T('Yeni defter', 'New notebook') + '" title="' + T('Yeni defter', 'New notebook') + '">' + IK.arti + '</button></h2>'
    + defterler().map(d => { const ac = !W.kapaliD.has(d.id); return '<div class="nd-s defter" style="--r:' + (d.r || ND_RENK[0]) + '"><button type="button" data-def="' + d.id + '" aria-expanded="' + ac + '">' + IK.defter + '<span>' + esc(adi(d, T('Adsız defter', 'Untitled notebook'))) + '</span>' + IK.ok.replace('<svg', '<svg class="nd-ok' + (ac ? ' ac' : '') + '"') + '</button>' + dh(d.id, d.ad) + '<button type="button" class="nd-ib dh" data-yenib="' + d.id + '" aria-label="' + T('Yeni bölüm', 'New section') + '" title="' + T('Yeni bölüm', 'New section') + '">' + IK.arti + '</button></div>'
      + (ac ? bolumler(d.id).map(b => '<div class="nd-s bolum' + (W.sec === b.id && !W.q ? ' on' : '') + '" data-bol="' + b.id + '" style="--r:' + (b.r || ND_RENK[0]) + '"><button type="button" data-yer="' + b.id + '"><i></i><span>' + esc(adi(b, T('Adsız bölüm', 'Untitled section'))) + '</span>' + (say[b.id] ? '<small>' + say[b.id] + '</small>' : '') + '</button>' + dh(b.id, b.ad) + '</div>').join('') : ''); }).join('')
    + '<h2></h2>' + oz('cop', IK.cop, T('Çöp kutusu', 'Recycle bin'), cop)
    + '<div class="nd-s"><button type="button" data-yedek>' + IK.indir + '<span>' + T('Yedek ve dışa aktarma', 'Backup and export') + '</span></button></div>';
  y.scrollTop = kay;
}
const yeniDefter = async () => { const ad = await sor(T('Yeni defter', 'New notebook'), '', T('Örn. İş, Okul, Ev', 'E.g. Work, School, Home')); if (!ad) return; const D = defterler(), id = yid(), b = yid(); await ekle({ id, k: 'd', ad, r: ND_RENK[D.length % 8], o: (D.length ? D[D.length - 1].o : 0) + 1 }); await ekle({ id: b, k: 'b', ad: T('Yeni bölüm', 'New section'), r: ND_RENK[(D.length + 1) % 8], d: id, o: 0 }); secYer(b, true); };
const yeniBolum = async d => { const ad = await sor(T('Yeni bölüm', 'New section'), '', T('Örn. Toplantılar', 'E.g. Meetings')); if (!ad) return; const B = bolumler(d), id = yid(); await ekle({ id, k: 'b', ad, r: ND_RENK[(B.length + 1) % 8], d, o: (B.length ? B[B.length - 1].o : 0) + 1 }); secYer(id, true); };
async function kaydir(L, id, yon) { const i = L.findIndex(x => x.id === id), j = i + yon; if (i < 0 || j < 0 || j >= L.length) return; L.splice(j, 0, L.splice(i, 1)[0]); await sirayaKoy(L); }
async function sirayaKoy(L) { for (const [i, x] of L.entries()) if (x.o !== i) await degistir(x.id, { o: i }); ciz(); }
const renkler = (x, is) => ({ renk: ND_RENK.map(r => [r]), sec: x.r, is });
async function copeAt(L) { const t = Date.now(); kaydet(); for (const s of L) await degistir(s.id, { cop: t }); if (L.some(s => s.id === W.acik)) { const K = listem().filter(x => !L.includes(x)); !dar.matches && K.length ? sayfaAc(K[0].id, false) : bosSayfa(); } ciz(); }
function agacMenu(yer, id) {
  const x = al(id); if (!x) return;
  if (x.k === 'd') return menu(yer, [[IK.kalem, T('Yeniden adlandır', 'Rename'), async () => { const ad = await sor(T('Defterin adı', 'Notebook name'), x.ad); if (ad) { await degistir(id, { ad }); ciz(); } }], [IK.arti, T('Bölüm ekle', 'Add section'), () => yeniBolum(id)], [IK.ust, T('Yukarı taşı', 'Move up'), () => kaydir(defterler(), id, -1)], [IK.alt, T('Aşağı taşı', 'Move down'), () => kaydir(defterler(), id, 1)], '-', renkler(x, async r => { await degistir(id, { r }); ciz(); }), '-', [IK.cop, T('Defteri sil', 'Delete notebook'), async () => { const B = bolumler(id), S = B.flatMap(b => sayfalar(b.id)); if (!await onay(T('“' + adi(x) + '” defteri ve ' + B.length + ' bölümü silinsin mi? İçindeki ' + S.length + ' sayfa çöp kutusunda 30 gün durur.', 'Delete the notebook “' + adi(x) + '” and its ' + B.length + ' sections? Its ' + S.length + ' pages stay in the recycle bin for 30 days.'), T('Sil', 'Delete'))) return; await copeAt(S); for (const b of B) await ND.sil(b).catch(() => { }); await ND.sil(x).catch(() => { }); BU.planla(); if (B.some(b => b.id === W.sec)) secYer(ilkYer()); else ciz(); }, 1]]);
  menu(yer, [[IK.kalem, T('Yeniden adlandır', 'Rename'), async () => { const ad = await sor(T('Bölümün adı', 'Section name'), x.ad); if (ad) { await degistir(id, { ad }); ciz(); } }], [IK.ust, T('Yukarı taşı', 'Move up'), () => kaydir(bolumler(x.d), id, -1)], [IK.alt, T('Aşağı taşı', 'Move down'), () => kaydir(bolumler(x.d), id, 1)], defterler().length > 1 && [IK.tasi, T('Başka deftere taşı', 'Move to another notebook'), async () => { const d = await secim(T('Hangi deftere?', 'Which notebook?'), defterler().filter(y => y.id !== x.d).map(y => [y.id, adi(y)])); if (d) { await degistir(id, { d, o: bolumler(d).length }); W.kapaliD.delete(d); ciz(); } }], '-', renkler(x, async r => { await degistir(id, { r }); ciz(); }), '-', [IK.cop, T('Bölümü sil', 'Delete section'), async () => { const S = sayfalar(id); if (!await onay(T('“' + adi(x) + '” bölümü silinsin mi? İçindeki ' + S.length + ' sayfa çöp kutusunda 30 gün durur.', 'Delete the section “' + adi(x) + '”? Its ' + S.length + ' pages stay in the recycle bin for 30 days.'), T('Sil', 'Delete'))) return; await copeAt(S); await ND.sil(x).catch(() => { }); BU.planla(); if (W.sec === id) secYer(ilkYer()); else ciz(); }, 1]]);
}
const ilkYer = () => { for (const d of defterler()) { const b = bolumler(d.id)[0]; if (b) return b.id; } return 'son'; };
byId('nd-agac').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const s = b.dataset;
  if ('ls' in s) listeAc(s.ls, true); else if ('yenil' in s) yeniListe(); else if (s.yer) secYer(s.yer, true); else if (s.def) { W.kapaliD.has(s.def) ? W.kapaliD.delete(s.def) : W.kapaliD.add(s.def); LS.set('notlar-cache-kapali', [...W.kapaliD].join()); agacCiz(); } else if (s.men) agacMenu(b, s.men); else if ('yenid' in s) yeniDefter(); else if (s.yenib) yeniBolum(s.yenib); else if ('yedek' in s) yedekMenu(b); });

/* ---- sayfa listesi ---- */
function listem() {
  if (W.q) { const q = kucuk(W.q), K = q.split(/\s+/); return ND.hepsi('s').filter(s => { if (s.cop) return false; const m = kucuk(s.ad + ' ' + metin(s)); return K.every(k => m.includes(k)); }).sort((a, b) => kucuk(b.ad).includes(q) - kucuk(a.ad).includes(q) || b.t - a.t).slice(0, 200); }
  if (W.sec === 'son') return ND.hepsi('s').filter(s => !s.cop).sort((a, b) => b.t - a.t).slice(0, 40);
  if (W.sec === 'pim') return ND.hepsi('s').filter(s => s.sab && !s.cop).sort((a, b) => b.t - a.t);
  if (W.sec === 'cop') return ND.hepsi('s').filter(s => s.cop).sort((a, b) => b.cop - a.cop);
  const L = sayfalar(W.sec); return L.filter(s => s.sab).concat(L.filter(s => !s.sab));
}
const kucuk = s => s.toLocaleLowerCase('tr');
const yolu = s => { const b = al(s.b), d = b && al(b.d); return b ? (d ? adi(d) + ' › ' : '') + adi(b) : T('Bölümü silinmiş', 'Section deleted'); };
function parca(s) { const m = metin(s).replace(/\s+/g, ' '); if (!W.q) return esc(m.slice(0, 90)); const k = kucuk(W.q).split(/\s+/)[0], i = kucuk(m).indexOf(k); if (i < 0) return esc(m.slice(0, 90)); const a = Math.max(0, i - 25); return (a ? '…' : '') + esc(m.slice(a, i)) + '<mark>' + esc(m.slice(i, i + k.length)) + '</mark>' + esc(m.slice(i + k.length, i + 70)); }
function tarih(t) { const d = new Date(t), b = new Date(); return d.toDateString() === b.toDateString() ? d.toLocaleTimeString(dil(), { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString(dil(), { day: 'numeric', month: 'short', ...(d.getFullYear() !== b.getFullYear() && { year: 'numeric' }) }); }
function listeCiz() {
  const L = listem(), b = al(W.sec), ozel = W.q || !b, cop = W.sec === 'cop' && !W.q;
  byId('nd-lad').textContent = W.q ? T('Arama: ', 'Search: ') + L.length : b ? adi(b) : { son: T('Son düzenlenenler', 'Recently edited'), pim: T('Sabitlenenler', 'Pinned'), cop: T('Çöp kutusu', 'Recycle bin') }[W.sec] || '';
  byId('nd-bas').style.setProperty('--r', b && !W.q ? b.r || ND_RENK[0] : 'transparent'); byId('nd-lmen').hidden = ozel && !cop; byId('nd-yeni').hidden = !!ozel;
  const y = byId('nd-liste'), kay = y.scrollTop;
  y.innerHTML = L.map(s => '<li data-id="' + s.id + '" data-sv="' + (ozel || s.sab ? 0 : s.sv) + '" class="' + (s.id === W.acik ? 'on' : '') + '" style="--r:' + (s.r || 'transparent') + '"' + (ozel ? '' : ' draggable="true"') + '><button type="button" class="sf"' + (s.id === W.acik ? ' aria-current="true"' : '') + '><b>' + (s.sab ? IK.pim : '') + '<span>' + esc(adi(s)) + '</span></b><small>' + (ozel ? esc(yolu(s)) + ' · ' : '') + tarih(cop ? s.cop : s.t) + '</small><small>' + (parca(s) || '&nbsp;') + '</small></button><button type="button" class="nd-ib dh" data-smen aria-label="' + esc(adi(s)) + ' · ' + T('seçenekler', 'options') + '">' + IK.nokta + '</button></li>').join('')
    || '<li class="nd-bos" style="display:block">' + (W.q ? T('Aramayla eşleşen sayfa yok.', 'No pages match the search.') : cop ? T('Çöp kutusu boş. Silinen sayfalar burada 30 gün durur.', 'The recycle bin is empty. Deleted pages stay here for 30 days.') : W.sec === 'pim' ? T('Sabitlenmiş sayfa yok. Sayfa menüsünden sabitleyebilirsin.', 'No pinned pages. You can pin one from the page menu.') : T('Henüz sayfa yok.', 'No pages yet.')) + '</li>';
  y.scrollTop = kay;
}
function ciz() { agacCiz(); listeCiz(); yolCiz(); }
async function yeniSayfa(sab) {
  const b = al(W.sec); if (!b || b.k !== 'b') return; kaydet(); kaliciIste(); const L = sayfalar(b.id), id = yid(), t = Date.now();
  ekle({ id, k: 's', ad: sab ? sab.ad : '', h: sab ? temizHtml(sab.h) : '', b: b.id, o: L.length ? L[L.length - 1].o + 1 : 0, sv: 0, r: '', sab: 0, kg: '', c: t, cop: 0 });
  sayfaAc(id); ciz(); const li = byId('nd-liste').querySelector('.on'); if (li && !dar.matches) li.scrollIntoView({ block: 'nearest' }); (sab ? yaziEl : adEl).focus();
}
function sablonlar() {
  const g = new Date().toLocaleDateString(dil(), { day: 'numeric', month: 'long', year: 'numeric' }), y = L => '<ul class="yap">' + L.map(x => '<li>' + x + '</li>').join('') + '</ul>', bs = '<p><br></p>', tab = (n, L) => '<table><tbody><tr>' + L.map(x => '<td>' + x + '</td>').join('') + '</tr>' + ('<tr>' + L.map(() => '<td><br></td>').join('') + '</tr>').repeat(n) + '</tbody></table>', ul = '<ul><li><br></li></ul>';
  const gun = T('Pazartesi,Salı,Çarşamba,Perşembe,Cuma,Cumartesi,Pazar', 'Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday').split(',');
  return [[T('Toplantı notu', 'Meeting notes'), T('Katılanlar, gündem, kararlar, yapılacaklar', 'Attendees, agenda, decisions, actions'), T('Toplantı · ', 'Meeting · ') + g, `<h2>${T('Katılanlar', 'Attendees')}</h2>${ul}<h2>${T('Gündem', 'Agenda')}</h2><ol><li><br></li></ol><h2>${T('Kararlar', 'Decisions')}</h2>${ul}<h2>${T('Yapılacaklar', 'Actions')}</h2>${tab(3, [T('İş', 'Task'), T('Kim', 'Who'), T('Ne zaman', 'When')])}${bs}`],
    [T('Ders notu', 'Lecture notes'), T('Anahtar kavramlar, notlar, özet', 'Key terms, notes, summary'), T('Ders · ', 'Lecture · ') + g, `<h2>${T('Konu', 'Topic')}</h2>${bs}<table><tbody><tr><td>${T('Anahtar kavram ve sorular', 'Key terms and questions')}</td><td>${T('Notlar', 'Notes')}</td></tr><tr><td><br><br><br><br></td><td><br></td></tr></tbody></table><h2>${T('Özet', 'Summary')}</h2>${bs}`],
    [T('Haftalık plan', 'Weekly plan'), T('Yedi gün ve haftanın hedefleri', 'Seven days and goals for the week'), T('Hafta · ', 'Week · ') + g, `<h2>${T('Bu haftanın hedefleri', 'Goals this week')}</h2>${y(['<br>', '<br>'])}${gun.map(x => `<h3>${x}</h3>${y(['<br>'])}`).join('')}`],
    [T('Proje', 'Project'), T('Amaç, adımlar, kaynaklar', 'Goal, steps, resources'), T('Proje: ', 'Project: '), `<h2>${T('Amaç', 'Goal')}</h2>${bs}<h2>${T('Adımlar', 'Steps')}</h2>${y(['<br>'])}<h2>${T('Tarihler', 'Dates')}</h2>${tab(3, [T('Aşama', 'Stage'), T('Başlangıç', 'Start'), T('Bitiş', 'End')])}<h2>${T('Bağlantılar ve kaynaklar', 'Links and resources')}</h2>${ul}`],
    [T('Günlük', 'Journal'), T('Günün özeti, iyi giden, yarın', 'Summary, what went well, tomorrow'), g, `<h3>${T('Bugün neler oldu?', 'What happened today?')}</h3>${bs}<h3>${T('İyi giden üç şey', 'Three things that went well')}</h3><ol><li><br></li></ol><h3>${T('Yarın için', 'For tomorrow')}</h3>${y(['<br>'])}`]];
}
byId('nd-ysayfa').onclick = () => yeniSayfa();
byId('nd-sablon').onclick = async () => { const L = sablonlar(), i = await secim(T('Şablondan sayfa', 'Page from template'), L.map((x, i) => [i, x[0], x[1]])); if (i != null) yeniSayfa({ ad: L[i][2], h: L[i][3] }); };
byId('nd-lmen').onclick = e => { if (W.sec !== 'cop') return agacMenu(e.currentTarget, W.sec); menu(e.currentTarget, [[IK.cop, T('Çöp kutusunu boşalt', 'Empty recycle bin'), async () => { const L = listem(); if (!L.length || !await onay(T(L.length + ' sayfa kalıcı olarak silinsin mi? Geri alınamaz.', 'Permanently delete ' + L.length + ' pages? This cannot be undone.'), T('Kalıcı sil', 'Delete forever'))) return; for (const s of L) await ND.sil(s).catch(() => { }); BU.planla(); bosSayfa(); ciz(); }, 1]]); };
byId('nd-liste').addEventListener('click', e => { const li = e.target.closest('li[data-id]'); if (!li) return; if (e.target.closest('[data-smen]')) sayfaMenu(e.target.closest('button'), li.dataset.id); else sayfaAc(li.dataset.id, true); });
let araZ = 0; byId('nd-ara').addEventListener('input', e => { clearTimeout(araZ); araZ = setTimeout(() => { kaydet(); W.q = e.target.value.trim(); if (W.q && W.sec === 'is') { W.sec = 'son'; kok.classList.remove('isler'); byId('nd-is').hidden = true; byId('nd-sayfa').hidden = false; bosSayfa(); } agacCiz(); listeCiz(); if (W.q && dar.matches && W.gor === 0) kok.classList.add('arama'); }, 160); });
byId('nd-ara').addEventListener('keydown', e => { if (e.key === 'Enter' && dar.matches) { e.target.blur(); setTimeout(() => ileri(1), 180); } });

/* sürükle bırak: sayfayı sıraya ya da başka bölüme */
let suruk = null; const temizSuruk = () => $$('.nd .ust[data-id],.nd .birak').forEach(x => x.classList.remove('ust', 'birak'));
byId('nd-liste').addEventListener('dragstart', e => { const li = e.target.closest('li[data-id]'); if (!li) return; kaydet(); suruk = li.dataset.id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); });
kok.addEventListener('dragover', e => { if (!suruk) return; const h = e.target.closest('.nd-liste li[data-id],.nd-s.bolum'); temizSuruk(); if (h) { e.preventDefault(); h.classList.add(h.dataset.bol ? 'birak' : 'ust'); } });
kok.addEventListener('drop', async e => { if (!suruk) return; const h = e.target.closest('.nd-liste li[data-id],.nd-s.bolum'), id = suruk; suruk = null; temizSuruk(); if (!h) return; e.preventDefault(); if (h.dataset.bol) return tasi(id, h.dataset.bol); if (h.dataset.id === id) return; const L = sayfalar(W.sec), x = L.splice(L.findIndex(y => y.id === id), 1)[0]; L.splice(L.findIndex(y => y.id === h.dataset.id), 0, x); sirayaKoy(L); });
kok.addEventListener('dragend', () => { suruk = null; temizSuruk(); });
async function tasi(id, b) { const L = sayfalar(b), s = al(id); if (!s || s.b === b) return; await degistir(id, { b, o: L.length ? L[L.length - 1].o + 1 : 0, sv: 0 }); toast(T('Taşındı: ', 'Moved to: ') + yolu(al(id))); ciz(); }

/* ---- sayfa menüsü ---- */
const bolumSec = () => secim(T('Hangi bölüme?', 'Which section?'), defterler().flatMap(d => bolumler(d.id).map(b => [b.id, adi(b), adi(d)])), T('Önce bir bölüm ekle.', 'Add a section first.'));
function sayfaMenu(yer, id) {
  kaydet(); const s = al(id); if (!s) return;
  if (s.cop) return menu(yer, [[IK.gerial, T('Geri yükle', 'Restore'), async () => { let b = s.b; if (!al(b)) { b = await bolumSec(); if (!b) return; } await degistir(id, { cop: 0, b }); toast(T('Geri yüklendi: ', 'Restored to: ') + yolu(al(id))); ciz(); if (W.acik === id) sayfaAc(id, false); }], [IK.cop, T('Kalıcı sil', 'Delete forever'), async () => { if (!await onay(T('“' + adi(s) + '” kalıcı olarak silinsin mi? Geri alınamaz.', 'Permanently delete “' + adi(s) + '”? This cannot be undone.'), T('Kalıcı sil', 'Delete forever'))) return; await ND.sil(s).catch(() => { }); BU.planla(); if (W.acik === id) bosSayfa(); ciz(); }, 1]]);
  const kagit = kg => async () => { await degistir(id, { kg }); if (W.acik === id) yaziEl.dataset.kg = kg; };
  menu(yer, [[IK.pim, s.sab ? T('Sabitlemeyi kaldır', 'Unpin') : T('Sabitle', 'Pin'), async () => { await degistir(id, { sab: s.sab ? 0 : 1 }); ciz(); }], [IK.tasi, T('Bölüme taşı…', 'Move to section…'), async () => { const b = await bolumSec(); if (b) tasi(id, b); }], [IK.kopya, T('Kopyasını oluştur', 'Duplicate'), async () => { const n = yid(); await ekle({ ...s, id: n, u: undefined, ad: yazi(adi(s) + T(' (kopya)', ' (copy)'), 160), o: s.o + .5, c: Date.now(), sab: 0 }); ciz(); sayfaAc(n); }], [IK.bag, T('Sayfa bağlantısını kopyala', 'Copy page link'), () => navigator.clipboard.writeText(location.origin + location.pathname + '#s=' + id).then(() => toast(T('Bağlantı kopyalandı; başka bir sayfaya yapıştırabilirsin.', 'Link copied; you can paste it into another page.')), () => { })], [IK.gecmis, T('Önceki sürümler', 'Earlier versions'), () => gecmisAc(id)], '-',
    !s.sab && s.sv < 2 && [IK.icgir, T('Alt sayfa yap', 'Make subpage'), async () => { await degistir(id, { sv: s.sv + 1 }); ciz(); }], !s.sab && s.sv > 0 && [IK.iccik, T('Üst düzeye çıkar', 'Promote subpage'), async () => { await degistir(id, { sv: s.sv - 1 }); ciz(); }], [IK.ust, T('Yukarı taşı', 'Move up'), () => kaydir(sayfalar(s.b), id, -1)], [IK.alt, T('Aşağı taşı', 'Move down'), () => kaydir(sayfalar(s.b), id, 1)], '-',
    T('Sayfa rengi', 'Page colour'), { renk: [['']].concat(ND_RENK.map(r => [r])), sec: s.r, is: async r => { await degistir(id, { r }); listeCiz(); } }, T('Kâğıt', 'Paper'), [IK.sayfa, T('Düz', 'Plain'), kagit('')], [IK.kagit, T('Çizgili', 'Lined'), kagit('cizgi')], [IK.tablo, T('Kareli', 'Grid'), kagit('kare')], '-',
    [IK.yazdir, T('Yazdır ya da PDF yap', 'Print or save as PDF'), () => { if (W.acik !== id) sayfaAc(id); setTimeout(() => print(), 400); }], [IK.indir, T('Metin olarak indir', 'Download as text'), () => download(dosyaAdi(s) + '.txt', new Blob([adi(s) + '\n\n' + metin(s)], { type: 'text/plain;charset=utf-8' }))], [IK.indir, T('Web sayfası olarak indir', 'Download as web page'), () => htmlIndir(s)], '-',
    [IK.cop, T('Sil', 'Delete'), async () => { await copeAt([s]); if (dar.matches && W.gor === 2) geriGit(); geriAl(T('Çöp kutusuna taşındı.', 'Moved to the recycle bin.'), async () => { await degistir(id, { cop: 0 }); ciz(); sayfaAc(id, false); }); }, 1]]);
}
const dosyaAdi = s => adi(s).replace(/[\\/:*?"<>|]+/g, ' ').trim().slice(0, 60) || 'not';
async function resimli(h) { const b = document.createElement('div'); b.appendChild(temizle(htmlOku(h))); for (const i of b.querySelectorAll('img[data-r]')) { const r = await ND.resim(i.dataset.r); if (r && r.d) i.src = r.d; i.removeAttribute('data-r'); } return b.innerHTML; }
async function htmlIndir(s) { download(dosyaAdi(s) + '.html', new Blob(['<!doctype html><meta charset="utf-8"><title>' + esc(adi(s)) + '</title><style>body{font:16px/1.6 system-ui,sans-serif;max-width:760px;margin:30px auto;padding:0 16px}img{max-width:100%}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:6px 10px}blockquote{border-left:4px solid #2563eb;margin:0;padding-left:14px}ul.yap{list-style:"☐ "}ul.yap>li[data-ok]{list-style:"☑ "}</style><h1>' + esc(adi(s)) + '</h1>' + await resimli(s.h)], { type: 'text/html;charset=utf-8' })); }
async function gecmisAc(id) {
  const L = await ND.gecmis(id), s = al(id); if (!s) return;
  pencere('<h2>' + T('Önceki sürümler', 'Earlier versions') + '</h2><p class="hint" style="margin:0">' + T('Bu cihazda yazarken en çok 10 dakikada bir saklanır, son 15 sürüm tutulur.', 'Saved on this device at most every 10 minutes while you write; the last 15 versions are kept.') + '</p>' + (L.length ? '<div class="sec">' + L.map((g, i) => '<button type="button" data-g="' + i + '">' + new Date(g.t).toLocaleString(dil(), { dateStyle: 'medium', timeStyle: 'short' }) + '<small>' + esc(duzMetin(g.h).replace(/\s+/g, ' ').slice(0, 80)) + '</small></button>').join('') + '</div><div class="onz nd-yazi" hidden></div><div class="btns"><button type="button" class="btn" hidden>' + T('Bu sürüme dön', 'Restore this version') + '</button></div>' : '<p class="nd-bos">' + T('Henüz eski sürüm yok.', 'No earlier versions yet.') + '</p>'), (d, $1) => {
    d.addEventListener('click', async e => { const b = e.target.closest('[data-g]'); if (!b) return; const g = L[b.dataset.g], o = $1('.onz'), t = $1('.btn'); o.innerHTML = await resimli(g.h); o.hidden = t.hidden = false; t.onclick = async () => { const x = al(id); await ND.sor('gecmis', 'readwrite', t => { t.objectStore('gecmis').put([{ t: Date.now(), ad: x.ad, h: x.h }, ...L].slice(0, 15), id); }); await degistir(id, { ad: g.ad, h: temizHtml(g.h) }); d.close(); if (W.acik === id) sayfaAc(id, false); ciz(); }; });
  }, 'genis');
}

/* ---- sayfa açma ve kaydetme ---- */
function bosSayfa() { W.acik = null; W.kirli = false; kok.classList.add('bos'); byId('nd-hos').hidden = false; byId('nd-ed').hidden = true; if (dar.matches && W.gor === 2) gor(1); }
function yolCiz() { const s = al(W.acik); if (!s) return; byId('nd-yol').textContent = yolu(s); byId('nd-tar').textContent = new Date(s.c).toLocaleString(dil(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
function sayfaAc(id, git = true) {
  if (W.acik !== id) kaydet(); const s = al(id); if (!s) return; W.acik = id; W.kirli = false; W.baslangic = { ad: s.ad, h: s.h }; kok.classList.remove('bos'); byId('nd-hos').hidden = true; byId('nd-ed').hidden = false; byId('nd-is').hidden = true; byId('nd-sayfa').hidden = false; kok.classList.remove('isler');
  if (W.sec === 'is') W.sec = al(s.b) ? s.b : 'son';
  adEl.value = s.ad; yaziEl.replaceChildren(temizle(htmlOku(s.h))); yaziEl.dataset.kg = s.kg; const sil = !!s.cop; yaziEl.contentEditable = !sil; adEl.readOnly = sil; byId('nd-arac').hidden = sil; resimSec(null); resimDoldur(); bosMu(); yolCiz(); sayac(); byId('nd-kayit').textContent = sil ? T('Çöp kutusunda, düzenlenemez', 'In the recycle bin, read-only') : T('Son değişiklik: ', 'Last edited: ') + tarih(s.t); byId('nd-kay').scrollTop = 0;
  $$('#nd-liste li').forEach(l => l.classList.toggle('on', l.dataset.id === id)); if (git) ileri(2); hatirla();
}
async function resimDoldur() { for (const i of yaziEl.querySelectorAll('img[data-r]:not([src])')) { const r = await ND.resim(i.dataset.r); if (r && r.d) i.src = r.d; else i.alt = T('Resim başka cihazda, eşitlenince görünür', 'Image is on another device; appears after sync'); } }
function editorHtml() { const d = document.createElement('div'); d.appendChild(temizle(yaziEl)); const h = d.innerHTML; return /^(<(p|div)>)?(<br>)?(<\/(p|div)>)?$/.test(h) ? '' : h; }
const bosMu = () => yaziEl.classList.toggle('bos', !yaziEl.textContent.trim() && !yaziEl.querySelector('img,table,hr,li,h1,h2,h3,blockquote,pre'));
let kz = 0, sz = 0;
function degisti() { if (!W.acik) return; W.kirli = true; kaliciIste(); bosMu(); clearTimeout(kz); kz = setTimeout(kaydet, 700); clearTimeout(sz); sz = setTimeout(sayac, 400); byId('nd-kayit').textContent = T('Yazılıyor…', 'Writing…'); }
function kaydet() {
  clearTimeout(kz); if (!W.kirli || !W.acik) return Promise.resolve(); W.kirli = false; const id = W.acik, s = al(id); if (!s) return Promise.resolve(); const h = editorHtml(), ad = adEl.value.slice(0, 160); if (h === s.h && ad === s.ad) { byId('nd-kayit').textContent = T('Kaydedildi', 'Saved'); return Promise.resolve(); }
  if (h.length > ND_HMAX) toast(T('Bu sayfa çok uzun; hesapla eşitlenebilmesi için ikiye böl.', 'This page is too long; split it in two so it can sync.'), 5000);
  if (W.baslangic && s.h) { const b = W.baslangic; ND.gecmiseYaz(id, b.ad, b.h || s.h).catch(() => { }); W.baslangic = null; } else if (s.h) ND.gecmiseYaz(id, s.ad, s.h).catch(() => { });
  const p = ND.yaz({ ...s, h, ad }).then(() => { if (W.acik === id && !W.kirli) byId('nd-kayit').textContent = T('Kaydedildi ', 'Saved ') + tarih(Date.now()); LS.set('notlar-cache-taslak', ''); }, () => { byId('nd-kayit').textContent = T('Kaydedilemedi', 'Not saved'); }); BU.planla(); listeCiz(); return p;
}
function sayac() { const m = yaziEl.innerText.trim(); byId('nd-sayac').textContent = (m ? m.split(/\s+/).length : 0) + T(' sözcük', ' words'); }
/* sekme kapanırken tarayıcı veritabanı yazmasını kesebilir: son hâl bir de eşzamanlı saklanır, açılışta gerekirse geri alınır */
const cikis = () => { if (!W.kirli) return; const id = W.acik; LS.set('notlar-cache-taslak', JSON.stringify({ db: ND.ad, id, ad: adEl.value, h: editorHtml(), t: Date.now() })); kaydet(); };
addEventListener('pagehide', cikis); document.addEventListener('visibilitychange', () => { if (document.hidden) cikis(); });

/* ---- yazı araçları ---- */
let sonSec = null; const secSakla = () => { const s = getSelection(); if (s.rangeCount && yaziEl.contains(s.anchorNode)) sonSec = s.getRangeAt(0).cloneRange(); };
function odak() { const s = getSelection(); if (s.rangeCount && yaziEl.contains(s.anchorNode)) { if (document.activeElement !== yaziEl) yaziEl.focus({ preventScroll: true }); return; } yaziEl.focus({ preventScroll: true }); if (sonSec && yaziEl.contains(sonSec.startContainer)) { s.removeAllRanges(); s.addRange(sonSec); } else { const r = document.createRange(); r.selectNodeContents(yaziEl); r.collapse(false); s.removeAllRanges(); s.addRange(r); } }
const kmt = (k, v, css) => { odak(); document.execCommand('styleWithCSS', false, !!css); document.execCommand(k, false, v); degisti(); durumCiz(); };
const htmlEkle = h => { kmt('insertHTML', h); duzenle(); };
const ust = (sel, n) => { n = n || (getSelection().rangeCount ? getSelection().anchorNode : null); n = n && (n.nodeType === 1 ? n : n.parentElement); const e = n && n.closest(sel); return e && yaziEl.contains(e) && e !== yaziEl ? e : null; };
const blokYap = b => { const v = ust('blockquote,pre'); if (v && (b === 'p' || v.tagName.toLowerCase() === b)) { kmt(v.tagName === 'BLOCKQUOTE' ? 'outdent' : 'formatBlock', '<p>'); if (ust('blockquote,pre') || !ust('p')) kmt('formatBlock', '<p>'); return; } kmt('formatBlock', '<' + b + '>'); };
function listeYap(t) {
  const u = ust('ul,ol'), yap = u && u.classList.contains('yap');
  if (u && ((t === 'yap') === !!yap) && (t === 'ol') === (u.tagName === 'OL')) { kmt(t === 'ol' ? 'insertOrderedList' : 'insertUnorderedList'); return duzenle(); }   /* aynı düğme: listeden çık */
  if (u && u.tagName === 'UL' && t !== 'ol') { if (yap) { u.removeAttribute('class'); u.querySelectorAll('li[data-ok]').forEach(l => l.removeAttribute('data-ok')); } else u.className = 'yap'; degisti(); return durumCiz(); }
  /* tarayıcı yeni listeyi bitişiğindeki eski listeyle birleştirir; türü farklıysa yeniden ayrılır */
  const sinif = t === 'yap' ? 'yap' : ''; yaziEl.querySelectorAll('li').forEach(l => { l._s = l.parentNode.className; });
  if (u) u.querySelectorAll('li').forEach(l => { delete l._s; });
  kmt(t === 'ol' ? 'insertOrderedList' : 'insertUnorderedList'); duzenle();
  const g = getSelection(), im = g.rangeCount ? [g.anchorNode, g.anchorOffset] : null;
  yaziEl.querySelectorAll('ul').forEach(y => { let son = null, hedef = y; for (const l of [...y.children]) { const s = l.tagName === 'LI' ? (l._s === undefined ? sinif : l._s) : son; if (son === null) y.className = s; else if (s !== son) { const n = document.createElement('ul'); n.className = s; hedef.after(n); hedef = n; } if (hedef !== y) hedef.appendChild(l); son = s; } if (!y.className) y.removeAttribute('class'); });
  yaziEl.querySelectorAll('ol[class]').forEach(y => y.removeAttribute('class')); if (im && yaziEl.contains(im[0])) g.collapse(im[0], im[1]); degisti(); durumCiz();
}
/* tarayıcı liste, tablo ya da çizgiyi paragrafın içine koyabilir (<p><ul>…); imleci koruyarak dışarı al */
function duzenle() { const s = getSelection(), r = s.rangeCount ? [s.anchorNode, s.anchorOffset, s.focusNode, s.focusOffset] : null; let d = false; for (let p; (p = yaziEl.querySelector('p>ul,p>ol,p>table,p>hr,p>p,p>blockquote,p>pre'));) { p = p.parentNode; p.replaceWith(...p.childNodes); d = true; } if (d && r && yaziEl.contains(r[0]) && yaziEl.contains(r[2])) try { s.setBaseAndExtent(...r); } catch (e) { } secSakla(); }
const VURGU = [['rgba(250,204,21,.45)', 'Sarı'], ['rgba(74,222,128,.4)', 'Yeşil'], ['rgba(96,165,250,.4)', 'Mavi'], ['rgba(244,114,182,.4)', 'Pembe'], ['rgba(251,146,60,.42)', 'Turuncu'], ['', '']];
const tarihYaz = () => htmlEkle(esc(new Date().toLocaleString(dil(), { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })) + '&nbsp;');
async function baglanti() {
  secSakla(); const s = sonSec && sonSec.cloneRange(), metinVar = s && !s.collapsed, a = ust('a'); let sec = null;
  await new Promise(ok => pencere('<h2>' + T('Bağlantı', 'Link') + '</h2><form method="dialog"><input type="text" inputmode="url" aria-label="' + T('Adres ya da sayfa adı', 'Address or page name') + '" placeholder="' + T('Adres yapıştır ya da sayfa ara', 'Paste an address or search pages') + '"><div class="sec"></div><div class="btns"><button class="btn">' + T('Ekle', 'Add') + '</button></div></form>', (d, $1) => {
    const g = $1('input'), L = $1('.sec'), cz = () => { const q = kucuk(g.value.trim()); L.innerHTML = /^(https?:|www\.|mailto:)/.test(q) ? '' : ND.hepsi('s').filter(x => !x.cop && x.id !== W.acik && kucuk(adi(x)).includes(q)).sort((x, y) => y.t - x.t).slice(0, 6).map(x => '<button type="button" data-s="' + x.id + '">' + esc(adi(x)) + '<small>' + esc(yolu(x)) + '</small></button>').join(''); };
    if (a) g.value = a.getAttribute('href'); g.oninput = cz; cz(); L.onclick = e => { const b = e.target.closest('[data-s]'); if (b) { sec = ['#s=' + b.dataset.s, adi(al(b.dataset.s))]; d.close(); } };
    $1('form').onsubmit = () => { let u = g.value.trim(); if (!u) return; if (/^[^\s@/:]+@[^\s@]+\.\w+$/.test(u)) u = 'mailto:' + u; else if (!/^([a-z]+:|#)/i.test(u)) u = 'https://' + u; if (adresTemiz(u)) sec = [adresTemiz(u), g.value.trim()]; else toast(T('Bu adres eklenemez.', 'This address cannot be added.')); }; d.addEventListener('close', ok);
  }));
  if (!sec) return; const g = getSelection(); yaziEl.focus({ preventScroll: true }); if (s) { g.removeAllRanges(); g.addRange(s); } if (a) { a.setAttribute('href', sec[0]); return degisti(); }
  if (metinVar) kmt('createLink', sec[0]); else htmlEkle('<a href="' + esc(sec[0]) + '">' + esc(sec[1]) + '</a>&nbsp;'); yaziEl.querySelectorAll('a[href]:not([href^="#"])').forEach(x => { x.target = '_blank'; x.rel = 'noopener noreferrer'; });
}
const tabloEkle = async () => { secSakla(); const v = await secim(T('Tablo boyutu', 'Table size'), [[2, 2], [3, 3], [5, 3], [5, 5], [8, 4]].map(x => [x, x[0] + T(' satır × ', ' rows × ') + x[1] + T(' sütun', ' columns')])); if (v) htmlEkle('<table><tbody>' + ('<tr>' + '<td><br></td>'.repeat(v[1]) + '</tr>').repeat(v[0]) + '</tbody></table><p><br></p>'); };
function imlec(e) { const r = document.createRange(); r.selectNodeContents(e); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
function tabloIs(k) {
  const td = ust('td,th'); if (!td) return; const tr = td.parentNode, tb = tr.closest('table'), i = [...tr.children].indexOf(td), R = [...tb.rows], yeni = () => { const c = document.createElement('td'); c.innerHTML = '<br>'; return c; };
  if (k === 'st+') { const y = document.createElement('tr'); for (let j = 0; j < tr.children.length; j++) y.appendChild(yeni()); tr.after(y); imlec(y.children[i]); } else if (k === 'sn+') { R.forEach(r => (r.children[i] || r.lastChild).after(yeni())); imlec(td.nextSibling); }
  else if (k === 'st-' && R.length > 1) { const j = tr.nextElementSibling || tr.previousElementSibling; tr.remove(); imlec(j.children[i] || j.lastChild); } else if (k === 'sn-' && tr.children.length > 1) { const j = td.nextElementSibling || td.previousElementSibling; R.forEach(r => r.children[i] && r.children[i].remove()); imlec(j); } else { const p = document.createElement('p'); p.innerHTML = '<br>'; tb.replaceWith(p); imlec(p); }
  degisti(); durumCiz();
}

const DUG = [['bic'], ['bold', '<b>B</b>', ['Kalın (Ctrl+B)', 'Bold (Ctrl+B)']], ['italic', '<i>I</i>', ['Eğik (Ctrl+I)', 'Italic (Ctrl+I)']], ['underline', '<u>U</u>', ['Altı çizili (Ctrl+U)', 'Underline (Ctrl+U)']], ['strikeThrough', '<s>S</s>', ['Üstü çizili', 'Strikethrough']], ['yrenk', '<b style="border-bottom:3px solid #ef4444;line-height:1">A</b>', ['Yazı rengi', 'Text colour']], ['vurgu', IK.vurgu, ['Vurgula', 'Highlight']], 0,
  ['yap', IK.is, ['Onay kutulu liste', 'Checklist']], ['ul', IK.liste, ['Madde işaretli liste', 'Bulleted list']], ['ol', IK.sirali, ['Numaralı liste', 'Numbered list']], ['outdent', IK.iccik, ['Girintiyi azalt', 'Decrease indent']], ['indent', IK.icgir, ['Girintiyi artır', 'Increase indent']], 0,
  ['resim', IK.resim, ['Resim ekle', 'Insert image']], ['ciz', IK.ciz, ['Çizim ekle', 'Insert drawing']], ['tablo', IK.tablo, ['Tablo ekle', 'Insert table']], ['bag', IK.bag, ['Bağlantı ekle (Ctrl+K)', 'Insert link (Ctrl+K)']], ['tarih', IK.takvim, ['Tarih ve saat ekle', 'Insert date and time']], ['cizgi', IK.cizgi, ['Ayırıcı çizgi', 'Divider']], 0, ['undo', IK.gerial, ['Geri al (Ctrl+Z)', 'Undo (Ctrl+Z)']], ['redo', IK.ileri, ['Yinele (Ctrl+Y)', 'Redo (Ctrl+Y)']], ['temiz', IK.temiz, ['Biçimi temizle', 'Clear formatting']]];
const BIC = () => ({ p: T('Düz yazı', 'Body text'), h1: T('Başlık 1', 'Heading 1'), h2: T('Başlık 2', 'Heading 2'), h3: T('Başlık 3', 'Heading 3'), blockquote: T('Alıntı', 'Quote'), pre: T('Kod', 'Code') });
function aracCiz() { byId('nd-arac').innerHTML = DUG.map(d => !d ? '<span class="ayr"></span>' : d[0] === 'bic' ? '<button type="button" class="nd-ib bic" data-k="bic" aria-haspopup="menu" title="' + T('Yazı biçimi', 'Text style') + '"><span></span>' + IK.ok + '</button>' : '<button type="button" class="nd-ib" data-k="' + d[0] + '" title="' + T(...d[2]) + '" aria-label="' + T(...d[2]) + '">' + d[1] + '</button>').join(''); durumCiz(); }
function durumCiz() {
  if (byId('nd-ed').hidden) return; const ic = getSelection().rangeCount && yaziEl.contains(getSelection().anchorNode), B = BIC(), bl = ic && ust('h1,h2,h3,blockquote,pre'), l = ic && ust('ul,ol');
  byId('nd-arac').querySelector('.bic span').textContent = B[bl ? bl.tagName.toLowerCase() : 'p'];
  const lt = l ? (l.classList.contains('yap') ? 'yap' : l.tagName.toLowerCase()) : '';
  $$('#nd-arac [data-k]').forEach(b => { const k = b.dataset.k; if (/^(bold|italic|underline|strikeThrough)$/.test(k)) b.setAttribute('aria-pressed', !!ic && document.queryCommandState(k)); else if (/^(yap|ul|ol)$/.test(k)) b.setAttribute('aria-pressed', lt === k); });
  const ek = byId('nd-ek'), img = yaziEl.querySelector('img.sec'), a = ic && ust('a'), td = ic && ust('td,th'); let h = '', an = '';
  if (img) { an = 'r' + img.dataset.r + img.dataset.cz; h = (img.dataset.cz ? '<button type="button" data-e="cizd">' + T('Çizimi düzenle', 'Edit drawing') + '</button>' : '') + [25, 50, 75, 100].map(n => '<button type="button" data-e="w' + n + '">%' + n + '</button>').join('') + '<button type="button" data-e="rind">' + T('İndir', 'Download') + '</button><button type="button" data-e="rsil">' + T('Resmi sil', 'Delete image') + '</button>'; }
  else if (a) { const u = a.getAttribute('href'); an = 'a' + u; h = '<a data-ac href="' + esc(u) + '"' + (u[0] === '#' ? '' : ' target="_blank" rel="noopener noreferrer"') + '>' + T('Aç ↗', 'Open ↗') + '</a><button type="button" data-e="bagd">' + T('Düzenle', 'Edit') + '</button><button type="button" data-e="bagk">' + T('Bağlantıyı kaldır', 'Remove link') + '</button>'; }
  else if (td) { an = 't'; h = [['st+', T('+ Satır', '+ Row')], ['sn+', T('+ Sütun', '+ Column')], ['st-', T('Satırı sil', 'Delete row')], ['sn-', T('Sütunu sil', 'Delete column')], ['tb-', T('Tabloyu sil', 'Delete table')]].map(x => '<button type="button" data-e="' + x[0] + '">' + x[1] + '</button>').join(''); }
  if (ek.dataset.an !== an) { ek.dataset.an = an; ek.innerHTML = h; ek.hidden = !h; }
}
byId('nd-arac').addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
byId('nd-ek').addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
const RENKLER = ['', '#ef4444', '#ea7317', '#16a34a', '#0d9488', '#3b82f6', '#8b5cf6', '#db2777', '#7a859c'].map(r => [r]);
byId('nd-arac').addEventListener('click', e => {
  const b = e.target.closest('[data-k]'); if (!b || !W.acik) return; const k = b.dataset.k;
  if (k === 'bic') return menu(b, Object.entries(BIC()).map(([t, ad]) => ['', ad, () => blokYap(t)]));
  if (k === 'yrenk') return menu(b, [T('Yazı rengi', 'Text colour'), { renk: RENKLER, is: r => { if (r) kmt('foreColor', r, true); else { kmt('foreColor', '#010203', true); yaziEl.querySelectorAll('[style*="color"]').forEach(x => { if (x.style.color === 'rgb(1, 2, 3)') x.style.color = ''; }); degisti(); } } }]);
  if (k === 'vurgu') return menu(b, [T('Vurgu', 'Highlight'), { renk: VURGU, is: r => kmt('hiliteColor', r || 'transparent', true) }]);
  if (k === 'yap' || k === 'ul' || k === 'ol') return listeYap(k); if (k === 'resim') { secSakla(); return byId('nd-dosya').click(); } if (k === 'ciz') { secSakla(); return cizimAc(); } if (k === 'tablo') return tabloEkle(); if (k === 'bag') return baglanti(); if (k === 'tarih') return tarihYaz(); if (k === 'cizgi') return htmlEkle('<hr><p><br></p>');
  if (k === 'temiz') { kmt('removeFormat'); return; } kmt(k);
});
byId('nd-ek').addEventListener('click', async e => {
  const l = e.target.closest('[data-ac]'); if (l) { const u = l.getAttribute('href'); if (u[0] === '#') { e.preventDefault(); baglantiAc(u); } return; }
  const b = e.target.closest('[data-e]'); if (!b) return; const k = b.dataset.e, img = yaziEl.querySelector('img.sec');
  if (img) { if (k[0] === 'w') { img.style.width = k.slice(1) + '%'; degisti(); } else if (k === 'rsil') { img.remove(); resimSec(null); degisti(); } else if (k === 'rind') { const r = await ND.resim(img.dataset.r); if (r) download('resim.' + r.d.slice(11, r.d.indexOf(';')), await (await fetch(r.d)).blob()); } else if (k === 'cizd') cizimAc(img); return; }
  if (k === 'bagd') return baglanti(); if (k === 'bagk') { const a = ust('a'); if (a) { a.replaceWith(...a.childNodes); degisti(); durumCiz(); } return; } tabloIs(k);
});
function resimSec(i) { yaziEl.querySelectorAll('img.sec').forEach(x => x.classList.remove('sec')); if (i) i.classList.add('sec'); durumCiz(); }
function baglantiAc(u) { const id = u.replace('#s=', ''), s = al(id); if (!s) return toast(T('Bu sayfa bulunamadı; silinmiş olabilir.', 'This page was not found; it may have been deleted.')); if (s.cop) W.sec = 'cop'; else if (al(s.b)) W.sec = s.b; sayfaAc(id); ciz(); }
document.addEventListener('selectionchange', () => { if (yaziEl.contains(getSelection().anchorNode)) { secSakla(); durumCiz(); } });
yaziEl.addEventListener('click', async e => {
  const li = e.target.closest('ul.yap>li'); if (li && yaziEl.isContentEditable && e.clientX - li.getBoundingClientRect().left < 27) { li.toggleAttribute('data-ok'); if (li.hasAttribute('data-ok')) li.setAttribute('data-ok', '1'); degisti(); return; }
  if (e.target.tagName === 'IMG') { const i = e.target, r = await ND.resim(i.dataset.r); i.dataset.cz = r && r.cz ? '1' : ''; resimSec(i); return; } if (yaziEl.querySelector('img.sec')) resimSec(null);
  const a = e.target.closest('a'); if (a) { const u = a.getAttribute('href'); if (u[0] === '#') { e.preventDefault(); if (e.ctrlKey || e.metaKey || !yaziEl.isContentEditable) baglantiAc(u); } else if (e.ctrlKey || e.metaKey) { e.preventDefault(); open(u, '_blank', 'noopener'); } }
});
byId('nd-kay').addEventListener('click', e => { if (e.target.id === 'nd-kay' || e.target.classList.contains('nd-ic')) { const r = document.createRange(); r.selectNodeContents(yaziEl); r.collapse(false); yaziEl.focus(); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } });
/* satır başı kısayolları: "# " başlık, "- " madde, "1. " numara, "[] " onay kutusu, "> " alıntı */
const KIS = { '#': () => blokYap('h1'), '##': () => blokYap('h2'), '###': () => blokYap('h3'), '-': () => listeYap('ul'), '*': () => listeYap('ul'), '1.': () => listeYap('ol'), '[]': () => listeYap('yap'), '[ ]': () => listeYap('yap'), '>': () => blokYap('blockquote') };
yaziEl.addEventListener('beforeinput', e => {
  if (e.inputType !== 'insertText' || e.data !== ' ' || ust('li,pre,td,th,h1,h2,h3')) return; const s = getSelection(); if (!s.isCollapsed) return; const n = s.anchorNode; if (n.nodeType !== 3 || n.previousSibling) return; const m = n.data.slice(0, s.anchorOffset); if (!KIS[m] || !e.cancelable) return;
  e.preventDefault(); const r = document.createRange(); r.setStart(n, 0); r.setEnd(n, s.anchorOffset); s.removeAllRanges(); s.addRange(r); document.execCommand('delete'); KIS[m]();
});
yaziEl.addEventListener('keydown', e => {
  if (e.isComposing) return; const td = ust('td,th');
  if (e.key === 'Tab') { if (td) { e.preventDefault(); const L = [...td.closest('table').querySelectorAll('td,th')], j = L[L.indexOf(td) + (e.shiftKey ? -1 : 1)]; if (j) imlec(j); else if (!e.shiftKey) { tabloIs('st+'); imlec(ust('tr').firstChild); } } else if (ust('li')) { e.preventDefault(); kmt(e.shiftKey ? 'outdent' : 'indent'); yaziEl.querySelectorAll('ul.yap ul:not(.yap)').forEach(u => { u.className = 'yap'; }); } else if (!e.shiftKey) { e.preventDefault(); kmt('insertText', '\u2003'); } }
  else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { const li = ust('ul.yap>li'); if (li) { e.preventDefault(); li.hasAttribute('data-ok') ? li.removeAttribute('data-ok') : li.setAttribute('data-ok', '1'); degisti(); } }
  else if (e.key === 'Enter' && !e.shiftKey) { const p = ust('pre'), q = ust('blockquote'); if (p) { e.preventDefault(); kmt('insertText', '\n'); } else if (q && !(ust('p,div') || q).textContent.trim()) { e.preventDefault(); const y = document.createElement('p'); y.innerHTML = '<br>'; const b = ust('p,div'); q.after(y); if (b && q.contains(b)) b.remove(); if (!q.textContent.trim()) q.remove(); imlec(y); degisti(); } }
  else if (e.key === 'ArrowDown') { const p = ust('pre,blockquote,table'); if (p && p === yaziEl.lastElementChild) { const y = document.createElement('p'); y.innerHTML = '<br>'; p.after(y); } }
});
yaziEl.addEventListener('input', e => { if (e.inputType === 'insertParagraph') { const li = ust('li[data-ok]'); if (li && !li.textContent.trim()) li.removeAttribute('data-ok'); } degisti(); });
adEl.addEventListener('input', degisti); adEl.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); yaziEl.focus(); if (yaziEl.firstElementChild) imlec(yaziEl.firstElementChild); } });
addEventListener('keydown', e => { if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return; const k = e.key.toLowerCase(); if (k === 's' && W.acik) { e.preventDefault(); kaydet(); } else if (k === 'k' && document.activeElement === yaziEl) { e.preventDefault(); e.stopImmediatePropagation(); baglanti(); } }, true);

/* ---- resimler ---- */
async function resimKucult(blob) {
  const bm = await createImageBitmap(blob); let en = 1600, q = .84;
  for (; ;) { const o = Math.min(1, en / Math.max(bm.width, bm.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(bm.width * o)); c.height = Math.max(1, Math.round(bm.height * o)); const x = c.getContext('2d'); x.drawImage(bm, 0, 0, c.width, c.height); let d = c.toDataURL('image/webp', q); if (!d.startsWith('data:image/webp')) { x.globalCompositeOperation = 'destination-over'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); d = c.toDataURL('image/jpeg', q); } if (d.length < ND_RMAX * .6 || en < 500) { bm.close(); return d; } en *= .8; q = Math.max(.6, q - .06); }
}
const resimKaydet = async (d, cz) => { const id = yid(); await ekle({ id, k: 'r', d, ...(cz && { cz }) }); return id; };
async function resimEkle(F) { const id = W.acik; for (const f of F) { if (!/^image\//.test(f.type)) continue; try { const d = await resimKucult(f), r = await resimKaydet(d); if (W.acik !== id) return; htmlEkle('<img data-r="' + r + '" src="' + d + '"><p><br></p>'); } catch (e) { toast(T('Bu resim açılamadı.', 'This image could not be opened.')); } } }
byId('nd-dosya').onchange = e => { const F = [...e.target.files]; e.target.value = ''; resimEkle(F); };
yaziEl.addEventListener('paste', async e => {
  const c = e.clipboardData; if (!c) return; const h = c.getData('text/html'), F = [...c.files].filter(f => /^image\//.test(f.type));
  if (F.length && !/<(p|div|table|li|h\d)\b/i.test(h)) { e.preventDefault(); return resimEkle(F); }
  e.preventDefault(); const m = c.getData('text/plain');
  if (!h || ust('pre')) { if (/^https?:\/\/\S+$/.test(m.trim())) { const u = m.trim(), i = u.startsWith(location.origin + location.pathname + '#s=') ? u.split('#s=')[1] : '', s = al(i); if (!getSelection().isCollapsed) return kmt('createLink', s ? '#s=' + i : u); return htmlEkle('<a href="' + esc(s ? '#s=' + i : u) + '">' + esc(s ? adi(s) : u) + '</a>&nbsp;'); } if (ust('pre') || !m.includes('\n')) return kmt('insertText', m); return htmlEkle(m.replace(/\r/g, '').split('\n').map(x => '<p>' + (esc(x) || '<br>') + '</p>').join('')); }
  const b = htmlOku(h), id = W.acik; secSakla();
  for (const i of b.querySelectorAll('img')) { const s = i.getAttribute('src') || ''; i.removeAttribute('data-r'); if (/^data:image\/(png|jpeg|webp|gif);base64,/.test(s)) try { i.setAttribute('data-r', await resimKaydet(await resimKucult(await (await fetch(s)).blob()))); } catch (x) { } }
  if (W.acik !== id) return; htmlEkle(htmlYaz(temizle(b, true))); resimDoldur();
});
yaziEl.addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files')) e.preventDefault(); });
yaziEl.addEventListener('drop', e => { const F = [...e.dataTransfer.files]; if (F.length) { e.preventDefault(); const r = document.caretRangeFromPoint && document.caretRangeFromPoint(e.clientX, e.clientY); if (r && yaziEl.contains(r.startContainer)) { const s = getSelection(); s.removeAllRanges(); s.addRange(r); } resimEkle(F); } });

/* ---- çizim penceresi: kalem, vurgulayıcı, silgi (çizgi siler) ---- */
async function cizimAc(img) {
  const KW = 1400, KH = 900, eski = img && await ND.resim(img.dataset.r), sayfaId = W.acik; let C = [], kal = { a: 'k', c: '#0c1533', w: 4 }, cur = null, geri = [];
  if (eski && eski.cz) try { C = JSON.parse(eski.cz).filter(s => Array.isArray(s.p) && s.p.every(Number.isFinite)); } catch (e) { }
  const D = pencere('<div class="ust"><button type="button" class="nd-ib" data-a="k" aria-label="' + T('Kalem', 'Pen') + '">' + IK.kalem + '</button><button type="button" class="nd-ib" data-a="v" aria-label="' + T('Vurgulayıcı', 'Highlighter') + '">' + IK.vurgu + '</button><button type="button" class="nd-ib" data-a="s" aria-label="' + T('Silgi', 'Eraser') + '">' + SV('<path d="M4 15l9-10 7 6-8 9H8zM9 10l7 6"/>') + '</button><div class="nd-renk">' + ['#0c1533', '#ef4444', '#2563eb', '#16a34a', '#f59e0b', '#8b5cf6'].map(r => '<button type="button" data-c="' + r + '" style="background:' + r + '" aria-label="' + r + '"></button>').join('') + '</div><input type="range" min="2" max="24" value="4" style="width:90px" aria-label="' + T('Kalınlık', 'Thickness') + '"><button type="button" class="nd-ib" data-g aria-label="' + T('Geri al', 'Undo') + '">' + IK.gerial + '</button><button type="button" class="btn ghost" style="margin-left:auto" data-x>' + T('Vazgeç', 'Cancel') + '</button><button type="button" class="btn" data-t>' + T('Ekle', 'Add') + '</button></div><div class="al"><canvas width="' + KW + '" height="' + KH + '"></canvas></div>', null, 'nd-ciz');
  const cv = D.querySelector('canvas'), x = cv.getContext('2d');
  const cizgi = s => { const p = s.p; x.save(); x.globalAlpha = s.v ? .35 : 1; x.strokeStyle = x.fillStyle = /^#[0-9a-f]{6}$/i.test(s.c) ? s.c : '#0c1533'; x.lineWidth = s.v ? s.w * 5 : s.w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); if (p.length < 4) { x.arc(p[0], p[1], x.lineWidth / 2, 0, 7); x.fill(); } else { x.moveTo(p[0], p[1]); for (let i = 2; i < p.length - 2; i += 2) x.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2); x.lineTo(p[p.length - 2], p[p.length - 1]); x.stroke(); } x.restore(); };
  const boya = () => { x.fillStyle = '#fff'; x.fillRect(0, 0, KW, KH); C.forEach(cizgi); if (cur) cizgi(cur); };
  const dugme = () => { D.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === kal.a)); D.querySelectorAll('[data-c]').forEach(b => b.classList.toggle('on', b.dataset.c === kal.c)); };
  const nk = e => { const r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * KW / r.width), Math.round((e.clientY - r.top) * KH / r.height)]; };
  const silgi = ([a, b]) => { const n = C.filter(s => { const r = 14 + s.w * (s.v ? 2.5 : .5); for (let i = 0; i < s.p.length; i += 2) { const px = s.p[i], py = s.p[i + 1], qx = i + 2 < s.p.length ? s.p[i + 2] : px, qy = i + 2 < s.p.length ? s.p[i + 3] : py, L = (qx - px) ** 2 + (qy - py) ** 2, t = L ? Math.max(0, Math.min(1, ((a - px) * (qx - px) + (b - py) * (qy - py)) / L)) : 0; if (Math.hypot(a - px - t * (qx - px), b - py - t * (qy - py)) < r) return false; } return true; }); if (n.length !== C.length) { C = n; boya(); } };
  let bas = false; cv.onpointerdown = e => { if (bas) return; bas = e.pointerId; cv.setPointerCapture(e.pointerId); geri.push(C.slice()); if (kal.a === 's') return silgi(nk(e)); cur = { c: kal.c, w: kal.w, p: nk(e), ...(kal.a === 'v' && { v: 1 }) }; boya(); };
  cv.onpointermove = e => { if (bas !== e.pointerId) return; for (const y of (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).concat(e)) { const n = nk(y); if (!cur) { silgi(n); continue; } const p = cur.p; if (Math.hypot(n[0] - p[p.length - 2], n[1] - p[p.length - 1]) > 3) p.push(...n); } if (cur) boya(); };
  cv.onpointerup = cv.onpointercancel = e => { if (bas !== e.pointerId) return; bas = false; if (cur) { C = C.concat(cur); cur = null; boya(); } };
  D.addEventListener('cancel', e => { if (geri.length) { e.preventDefault(); onay(T('Çizim kaydedilmeden kapatılsın mı?', 'Close without saving the drawing?'), T('Kapat', 'Close')).then(v => v && D.close()); } });
  D.querySelector('input').oninput = e => { kal.w = +e.target.value; };
  D.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const s = b.dataset; if (s.a) { kal.a = s.a; return dugme(); } if (s.c) { kal.c = s.c; if (kal.a === 's') kal.a = 'k'; return dugme(); } if ('g' in s) { if (geri.length) { C = geri.pop(); boya(); } return; } if ('x' in s) return D.close(); if (!('t' in s)) return;
    if (!C.length) return D.close(); b.disabled = true;
    /* yalnızca çizilen alan kadar kırp */
    let x0 = KW, y0 = KH, x1 = 0, y1 = 0; for (const s of C) { const r = s.w * (s.v ? 2.5 : .5) + 12; for (let i = 0; i < s.p.length; i += 2) { x0 = Math.min(x0, s.p[i] - r); x1 = Math.max(x1, s.p[i] + r); y0 = Math.min(y0, s.p[i + 1] - r); y1 = Math.max(y1, s.p[i + 1] + r); } }
    x0 = Math.max(0, x0 | 0); y0 = Math.max(0, y0 | 0); const k = document.createElement('canvas'); k.width = Math.max(8, Math.min(KW, x1) - x0); k.height = Math.max(8, Math.min(KH, y1) - y0); k.getContext('2d').drawImage(cv, -x0, -y0);
    let d = k.toDataURL('image/webp', .9); if (d.length > ND_RMAX / 2) d = k.toDataURL('image/jpeg', .8); let cz = JSON.stringify(C); if (cz.length + d.length > ND_RMAX) { cz = ''; toast(T('Çizim çok ayrıntılı: resim olarak eklendi, sonradan düzenlenemez.', 'Very detailed drawing: added as an image and cannot be edited later.'), 5000); }
    const r = await resimKaydet(d, cz); D.close(); if (W.acik !== sayfaId) return;
    if (img && img.isConnected) { img.dataset.r = r; img.src = d; degisti(); resimSec(null); } else htmlEkle('<img data-r="' + r + '" src="' + d + '" style="width:' + Math.max(25, Math.round(k.width / KW * 100)) + '%"><p><br></p>');
  });
  boya(); dugme();
}

/* ---- yapılacaklar: '' kendi işlerin · kimlik = özel liste · 'o:…' = başkalarıyla ortak liste ---- */
let suz = 'acik'; const bgn = () => { const d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
const ortMu = ls => ls.startsWith('o:') ? ls.slice(2) : '';
const listeler = () => [{ id: '', ad: T('İşlerim', 'My tasks') }].concat(sirala(ND.hepsi('l')).map(l => ({ id: l.id, ad: adi(l, T('Adsız liste', 'Untitled list')), r: l.r })), [...ORT.L.values()].sort((a, b) => a.t - b.t).map(l => ({ id: 'o:' + l.id, ad: l.ad, r: l.r, ort: l })));
const isler = ls => { const o = ortMu(ls); if (o) return [...(ORT.I.get(o) || new Map()).values()]; return ND.hepsi('i').filter(x => (x.l && al(x.l) ? x.l : '') === ls); };
const buListe = () => listeler().find(l => l.id === W.ls) || listeler()[0];
function listeAc(ls, git) { W.ls = ls; if (suz === 'bitti') suzSec('acik'); secYer('is', git); }
/* ortak listeye yazma: olmazsa nedenini söyle */
const ortHata = e => { const m = String(e && (e.code || e.message)); console.warn('[ortak]', m); toast(m === 'giris' ? T('Önce hesabınla giriş yap.', 'Sign in first.') : /izin|permission/.test(m) ? (ORT.hata === 'izin' ? T('Ortak listeler sunucuda henüz açılmadı.', 'Shared lists are not enabled on the server yet.') : T('Bu işleme izin verilmedi.', 'This was not allowed.')) : T('Ortak listeyi değiştirmek için internet bağlantısı gerekiyor.', 'You need an internet connection to change a shared list.'), 4500); };
const ortYap = async f => { try { return await f() || true; } catch (e) { ortHata(e); if (W.sec === 'is') isCiz(); return null; } };
const uyeAv = (l, u) => '<i class="nd-av" style="background:' + ND_RENK[Math.max(0, l.uyeler.indexOf(u)) % 8] + ';color:#fff" title="' + esc(l.adlar[u] || '') + '">' + esc(([...(l.adlar[u] || '?')][0] || '?').toLocaleUpperCase('tr')) + '</i>';
const kimAdi = (l, u) => u === ORT.ben() ? T('Sen', 'You') : l.adlar[u] || T('Eski üye', 'Former member');
function isCiz() {
  const li = buListe(), l = li.ort; W.ls = li.id; byId('i-lad').textContent = li.ad; byId('i-lmen').hidden = !li.id;
  byId('i-uye').innerHTML = (l ? l.uyeler.map(u => uyeAv(l, u)).join('') + '<span>' + esc(l.uyeler.map(u => kimAdi(l, u)).join(', ')) + '</span>' : '') + '<button type="button" class="btn sm' + (l && l.uyeler.length > 1 ? ' ghost' : '') + '" data-dav>' + IK.kisiler + (li.id ? T('Davet et', 'Invite') : T('Ortak liste aç', 'New shared list')) + '</button>';
  const b = bgn(), H = isler(li.id), L = H.filter(x => suz === 'hepsi' || (suz === 'acik' && !x.ok) || (suz === 'bitti' && x.ok) || (suz === 'bugun' && !x.ok && x.g && x.g <= b)).sort((x, y) => x.ok - y.ok || ((x.g || '9') < (y.g || '9') ? -1 : (x.g || '9') > (y.g || '9') ? 1 : 0) || (x.c || 0) - (y.c || 0) || (x.id < y.id ? -1 : 1));
  const alt = x => { const p = []; if (x.g) p.push('<small class="' + (!x.ok && x.g < b ? 'gec' : '') + '">' + (x.g === b ? T('bugün', 'today') : new Date(x.g + 'T12:00').toLocaleDateString(dil(), { day: 'numeric', month: 'short', weekday: 'short' })) + (!x.ok && x.g < b ? T(' · gecikti', ' · overdue') : '') + '</small>'); if (l) p.push('<small>' + esc(x.ok ? kimAdi(l, x.okk) + T(' bitirdi', ' finished it') : kimAdi(l, x.ekle) + T(' ekledi', ' added it')) + '</small>'); return p.length ? '<br>' + p.join(' <small>·</small> ') : ''; };
  byId('i-liste').innerHTML = L.map(x => '<li class="' + (x.ok ? 'bitti' : '') + '"><input type="checkbox" data-id="' + esc(x.id) + '"' + (x.ok ? ' checked' : '') + ' aria-label="' + T('Bitti', 'Done') + ': ' + esc(x.ad) + '"><button type="button" class="duz" data-duz="' + esc(x.id) + '" title="' + T('Düzenle', 'Edit') + '"><span class="nm">' + esc(x.ad) + '</span>' + alt(x) + '</button>' + (l && x.kim && l.uyeler.includes(x.kim) ? uyeAv(l, x.kim) : '') + '<button type="button" class="ib" data-sil="' + esc(x.id) + '" aria-label="' + T('Sil', 'Delete') + '">✕</button></li>').join('') || '<li><span class="nm" style="color:var(--muted)">' + (suz === 'acik' ? (H.length ? T('Açık iş yok 🎉', 'Nothing open 🎉') : T('Liste boş. Yukarıdan ilk işi ekle.', 'The list is empty. Add the first task above.')) : T('Bu görünümde iş yok.', 'Nothing in this view.')) + '</span></li>';
  const ac = H.filter(x => !x.ok).length; byId('i-ozet').textContent = H.length ? ac + T(' açık · ', ' open · ') + (H.length - ac) + T(' biten', ' done') : '';
  const S = li.id ? [] : ND.hepsi('s').filter(s => !s.cop && s.h.includes('class="yap"')).sort((x, y) => y.t - x.t).flatMap(s => [...htmlOku(s.h).querySelectorAll('ul.yap>li:not([data-ok])')].map(l => { const k = l.cloneNode(true); k.querySelectorAll('ul,ol').forEach(u => u.remove()); return [s, k.textContent.trim()]; }).filter(x => x[1])).slice(0, 100);
  byId('s-isbas').hidden = !S.length; byId('s-isler').innerHTML = S.map(([s, m]) => '<li><button type="button" data-s="' + s.id + '"><span class="nm">☐ ' + esc(m) + '</span><br><small>' + esc(adi(s)) + '</small></button></li>').join('');
}
const isTazele = () => { isCiz(); agacCiz(); };
/* tek yerden: iş değiştir / sil, liste özel de ortak da olsa */
const isDegis = async (ls, id, o) => ortMu(ls) ? ortYap(() => ORT.isYaz(ortMu(ls), id, o)) : degistir(id, o);
async function isSil(ls, L) { if (ortMu(ls)) return ortYap(() => ORT.isSil(ortMu(ls), L.map(x => x.id))); for (const x of L) { const y = al(x.id); if (y) await ND.sil(y).catch(() => { }); } BU.planla(); return true; }
byId('i-ekle').onclick = async () => {
  const el = byId('i-ad'), a = el.value.replace(/\s+/g, ' ').trim(), g = byId('i-tarih').value || '', ls = W.ls; if (!a) { el.focus(); return; } kaliciIste(); el.value = ''; byId('i-tarih').value = ''; if (suz === 'bitti') suzSec('acik'); el.focus();
  if (ortMu(ls)) { if (isler(ls).length >= 500) { el.value = a; return toast(T('Bir ortak listede en çok 500 iş olabilir.', 'A shared list can hold up to 500 tasks.')); } if (!await ortYap(() => ORT.isEkle(ortMu(ls), a, g))) { el.value = a; byId('i-tarih').value = g; } } else await ekle({ id: yid(), k: 'i', ad: a, g, ok: 0, l: ls });
  isTazele();
};
byId('i-ad').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) byId('i-ekle').click(); });
function suzSec(f) { suz = f; $$('#i-suz button').forEach(x => x.classList.toggle('on', x.dataset.f === f)); }
byId('i-suz').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; suzSec(b.dataset.f); isCiz(); });
byId('i-liste').addEventListener('change', async e => { if (!e.target.dataset.id) return; await isDegis(W.ls, e.target.dataset.id, { ok: e.target.checked ? 1 : 0 }); agacCiz(); setTimeout(isCiz, 250); });
byId('i-liste').addEventListener('click', async e => {
  const d = e.target.closest('[data-duz]'); if (d) return isDuzenle(d.dataset.duz); const b = e.target.closest('[data-sil]'), ls = W.ls, x = b && isler(ls).find(y => y.id === b.dataset.sil); if (!x || !await isSil(ls, [x])) return; isTazele();
  geriAl(T('İş silindi.', 'Task deleted.'), async () => { if (ortMu(ls)) await ortYap(() => ORT.isEkle(ortMu(ls), x.ad, x.g, x.kim)); else await ekle({ ...x, t: Date.now() }); isTazele(); });
});
function isDuzenle(id) {
  const ls = W.ls, li = buListe(), l = li.ort, x = isler(ls).find(y => y.id === id); if (!x) return;
  pencere('<h2>' + T('İşi düzenle', 'Edit task') + '</h2><form method="dialog"><label>' + T('İş', 'Task') + '<input data-a maxlength="140" required></label><label>' + T('Tarih (isteğe bağlı)', 'Date (optional)') + '<input data-g type="date"></label>' + (l ? '<label>' + T('Kim yapacak?', 'Who will do it?') + '<select data-k><option value="">' + T('Fark etmez', 'Anyone') + '</option>' + l.uyeler.map(u => '<option value="' + esc(u) + '">' + esc(kimAdi(l, u)) + '</option>').join('') + '</select></label>' : '') + '<div class="btns"><button type="button" class="btn ghost">' + T('Vazgeç', 'Cancel') + '</button><button class="btn">' + T('Kaydet', 'Save') + '</button></div></form>', (d, $1) => {
    $1('[data-a]').value = x.ad; $1('[data-g]').value = x.g; if (l) $1('[data-k]').value = l.uyeler.includes(x.kim) ? x.kim : ''; $1('.ghost').onclick = () => d.close();
    $1('form').onsubmit = async () => { const ad = $1('[data-a]').value.replace(/\s+/g, ' ').trim(); if (ad) await isDegis(ls, id, { ad, g: $1('[data-g]').value || '', ...(l && { kim: $1('[data-k]').value }) }); isTazele(); };
  });
}
byId('i-temizle').onclick = async () => { const ls = W.ls, L = isler(ls).filter(x => x.ok); if (!L.length || !await onay(T(L.length + ' biten iş silinsin mi?', 'Delete ' + L.length + ' done tasks?') + (ortMu(ls) ? T(' Listedeki herkesten silinir.', ' They are deleted for everyone on the list.') : ''), T('Sil', 'Delete'))) return; await isSil(ls, L); isTazele(); };
byId('i-kopya').onclick = e => copy(isler(W.ls).map(x => (x.ok ? '[x] ' : '[ ] ') + x.ad + (x.g ? ' (' + x.g + ')' : '')).join('\n'), e.currentTarget);
byId('s-isler').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) baglantiAc('#s=' + b.dataset.s); });
byId('nd-tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t === 'is') { if (W.sec !== 'is') listeAc(W.ls, true); } else if (W.sec === 'is') { secYer(ilkYer()); gor(dar.matches ? 1 : 0); } });

async function yeniListe() { const ad = await sor(T('Yeni liste', 'New list'), '', T('Örn. Market, Ev işleri', 'E.g. Groceries, Chores')); if (!ad) return; const L = ND.hepsi('l'), id = yid(); await ekle({ id, k: 'l', ad: ad.slice(0, 60), r: ND_RENK[(listeler().length) % 8], o: L.reduce((a, x) => Math.max(a, x.o), 0) + 1 }); listeAc(id, true); }
/* giriş gerektiren işler: dönünce kaldığı yerden sürsün */
function girisIste(metin, anahtar, deger) { pencere('<h2>' + T('Giriş gerekiyor', 'Sign-in needed') + '</h2><p>' + esc(metin) + '</p><div class="btns"><a class="btn" href="/hesap.html?geri=/araclar/notlar.html">' + T('Giriş yap ya da hesap aç', 'Sign in or create an account') + '</a></div>', d => { d.querySelector('a').onclick = () => { try { sessionStorage.setItem(anahtar, deger); } catch (e) { } kaydet(); }; }); }
async function davetEt() {
  const li = buListe();
  if (!await BU.oturum()) return girisIste(T('Ortak liste için sen de davet ettiğin kişi de kendi erdevelop hesabınızla giriş yapmalısınız.', 'For a shared list, both you and the person you invite need to sign in with your own erdevelop accounts.'), 'nd-liste', li.id);
  let id = ortMu(li.id);
  if (!id) {
    let ad = li.ad, L = [];
    if (li.id) { L = isler(li.id); if (L.length > 500) return toast(T('Bir ortak listede en çok 500 iş olabilir.', 'A shared list can hold up to 500 tasks.')); if (!await onay(T('“' + li.ad + '” ortak listeye dönüşsün mü? Davet ettiğin kişiler listedeki ' + L.length + ' işi görür ve değiştirebilir. Notların ve öbür listelerin sana özel kalır.', 'Turn “' + li.ad + '” into a shared list? People you invite can see and change its ' + L.length + ' tasks. Your notes and other lists stay private.'), T('Ortak yap', 'Share'))) return; }
    else { ad = await sor(T('Yeni ortak liste', 'New shared list'), '', T('Örn. Ev, Tatil hazırlığı', 'E.g. Home, Holiday plans')); if (!ad) return; }
    id = await ortYap(() => ORT.yeni(ad, li.r || ND_RENK[listeler().length % 8], L)); if (!id) return;
    if (li.id) { await isSil(li.id, L); await ND.sil(al(li.id)).catch(() => { }); BU.planla(); }
    for (let i = 0; i < 40 && !ORT.L.has(id); i++) await new Promise(r => setTimeout(r, 100)); listeAc('o:' + id, true);
  }
  davetPencere(id);
}
function davetPencere(id) {
  const l = ORT.L.get(id); if (!l) return; const u = ORT.bag(id), m = T('“' + l.ad + '” listesini birlikte tutalım. Katılmak için: ', 'Let’s keep the list “' + l.ad + '” together. Join here: ') + u;
  pencere('<h2>' + T('Listeye davet et', 'Invite to the list') + '</h2><p>' + T('Bu bağlantıyı davet etmek istediğin kişiye gönder. Açınca kendi hesabıyla girip listeye katılır. Bağlantıyı alan herkes katılabilir, yalnız güvendiğin kişilere gönder.', 'Send this link to the person you want to invite. They open it, sign in with their own account and join. Anyone with the link can join, so send it only to people you trust.') + '</p><div class="nd-bag"><input readonly aria-label="' + T('Davet bağlantısı', 'Invite link') + '" value="' + esc(u) + '"><button type="button" class="btn sm" data-c>' + T('Kopyala', 'Copy') + '</button></div><div class="btns">' + (navigator.share ? '<button type="button" class="btn" data-p>' + T('Paylaş', 'Share') + '</button>' : '') + '<a class="btn ghost" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=' + esc(encodeURIComponent(m)) + '">WhatsApp</a></div>', (d, $1) => {
    $1('input').onclick = e => e.target.select(); $1('[data-c]').onclick = e => copy(u, e.currentTarget); if (navigator.share) $1('[data-p]').onclick = () => navigator.share({ text: m }).catch(() => { });
  });
}
byId('i-uye').addEventListener('click', e => { if (e.target.closest('[data-dav]')) davetEt(); });
function uyelerPencere(id) {
  const l = ORT.L.get(id); if (!l) return; const ben = ORT.ben(), sahip = l.sahip === ben;
  pencere('<h2>' + T('Listedeki kişiler', 'People on the list') + '</h2>' + l.uyeler.map(u => '<div class="kv" style="align-items:center"><span style="display:flex;gap:10px;align-items:center">' + uyeAv(l, u).replace('class="nd-av"', 'class="nd-av" data-n') + esc(kimAdi(l, u)) + (u === l.sahip ? ' <small>(' + T('kuran', 'owner') + ')</small>' : '') + '</span>' + (sahip && u !== ben ? '<button type="button" class="ib" data-cik="' + esc(u) + '">' + T('Çıkar', 'Remove') + '</button>' : '') + '</div>').join('') + '<div class="btns"><button type="button" class="btn" data-dav>' + T('Davet et', 'Invite') + '</button></div>', d => d.addEventListener('click', async e => {
    if (e.target.closest('[data-dav]')) { d.close(); return davetPencere(id); } const b = e.target.closest('[data-cik]'); if (!b) return; d.close(); const u = b.dataset.cik; if (await onay(T('“' + kimAdi(l, u) + '” listeden çıkarılsın mı? Eski davet bağlantısı da geçersiz olur.', 'Remove “' + kimAdi(l, u) + '” from the list? The old invite link stops working too.'), T('Çıkar', 'Remove'))) ortYap(() => ORT.cikar(id, u));
  }));
}
byId('i-lmen').onclick = e => {
  const li = buListe(), l = li.ort, yer = e.currentTarget; if (!li.id) return; const id = l && l.id, sahip = l && l.sahip === ORT.ben(), yaz = o => l ? ortYap(() => ORT.yaz(id, o)) : degistir(li.id, o).then(isTazele);
  menu(yer, [[IK.kisiler, T('Davet et', 'Invite'), davetEt], l && [IK.kisiler, T('Listedeki kişiler', 'People on the list'), () => uyelerPencere(id)], (!l || sahip) && [IK.kalem, T('Yeniden adlandır', 'Rename'), async () => { const ad = await sor(T('Listenin adı', 'List name'), li.ad); if (ad) yaz({ ad: ad.slice(0, 60) }); }], sahip && [IK.bag, T('Davet bağlantısını yenile', 'Reset invite link'), async () => { if (await onay(T('Eski bağlantıyla artık katılınamaz. Listedekiler etkilenmez.', 'The old link will stop working. People already on the list are not affected.'), T('Yenile', 'Reset')) && await yaz({ kod: ORT.kod() })) toast(T('Bağlantı yenilendi.', 'Link reset.')); }], (!l || sahip) && '-', (!l || sahip) && renkler(li, r => yaz({ r })), '-',
    l && !sahip ? [IK.cop, T('Listeden ayrıl', 'Leave the list'), async () => { if (await onay(T('“' + li.ad + '” listesinden ayrılmak istiyor musun? Eklediğin işler listede kalır.', 'Leave “' + li.ad + '”? Tasks you added stay on the list.'), T('Ayrıl', 'Leave')) && await ortYap(() => ORT.cikar(id, ORT.ben()))) listeAc(''); }, 1]
      : [IK.cop, T('Listeyi sil', 'Delete list'), async () => { const L = isler(li.id); if (!await onay(T('“' + li.ad + '” ve içindeki ' + L.length + ' iş silinsin mi? Geri alınamaz.', 'Delete “' + li.ad + '” and its ' + L.length + ' tasks? This cannot be undone.') + (l && l.uyeler.length > 1 ? T(' Listedeki herkesten silinir.', ' It is deleted for everyone on the list.') : ''), T('Sil', 'Delete'))) return; if (l) { if (!await ortYap(() => ORT.sil(id))) return; } else { await isSil(li.id, L); await ND.sil(al(li.id)).catch(() => { }); BU.planla(); } listeAc(''); }, 1]]);
};
ORT.degis = () => { agacCiz(); if (W.sec === 'is') isCiz(); };
/* davet bağlantısı: #davet=liste.kod.ad */
async function davetIsle(h) {
  const m = /^#davet=([\w-]{10,40})\.([a-z0-9]{10,40})\.(.*)$/.exec(h); if (!m) return; history.replaceState(history.state, '', location.pathname); let ad = ''; try { ad = decodeURIComponent(m[3]).slice(0, 60); } catch (e) { }
  if (!await BU.oturum()) return girisIste(T('“' + ad + '” yapılacaklar listesine davet edildin. Katılmak için kendi erdevelop hesabınla giriş yap; hesabın yoksa aynı sayfadan ücretsiz açabilirsin.', 'You are invited to the to-do list “' + ad + '”. Sign in with your own erdevelop account to join; you can create one for free on the same page.'), 'nd-davet', h);
  if (!await ortYap(() => ORT.bagli())) return; if (ORT.L.has(m[1])) return listeAc('o:' + m[1], true);
  pencere('<h2>' + T('Listeye davet', 'List invitation') + '</h2><p>' + esc(T('“' + ad + '” yapılacaklar listesine davet edildin. Katılırsan listedekiler adını (' + ORT.adim() + ') görür ve işleri birlikte takip edersiniz. Notların onlara görünmez.', 'You are invited to the to-do list “' + ad + '”. If you join, people on the list see your name (' + ORT.adim() + ') and you track tasks together. Your notes are not visible to them.')) + '</p><div class="btns"><button type="button" class="btn ghost">' + T('Vazgeç', 'Cancel') + '</button><button type="button" class="btn" data-k>' + T('Katıl', 'Join') + '</button></div>', (d, $1) => { $1('.ghost').onclick = () => d.close(); $1('[data-k]').onclick = async () => {
    d.close(); try { await ORT.katil(m[1], m[2]); } catch (e) { if (/permission|not-found/.test(e.code || '')) return toast(T('Bu davet artık geçerli değil. Yeni bağlantı iste.', 'This invitation is no longer valid. Ask for a new link.'), 5000); return ortHata(e); }
    for (let i = 0; i < 50 && !ORT.L.has(m[1]); i++) await new Promise(r => setTimeout(r, 100)); listeAc('o:' + m[1], true); toast(T('Listeye katıldın.', 'You joined the list.')); }; });
}
addEventListener('hashchange', () => davetIsle(location.hash));

/* ---- yedek ---- */
function yedekMenu(yer) {
  kaydet(); menu(yer, [[IK.indir, T('Yedek al (.json)', 'Save backup (.json)'), async () => download('defter-yedek-' + stamp() + '.json', new Blob([JSON.stringify(await ND.yedek())], { type: 'application/json' }))], [IK.yukle, T('Yedek yükle', 'Load backup'), () => byId('nd-yedek').click()], [IK.indir, T('Tüm sayfaları metin olarak indir (.zip)', 'Download all pages as text (.zip)'), async () => { const E = new TextEncoder(), tm = s => s.replace(/[\\/:*?"<>|]+/g, ' ').trim() || '-'; const F = ND.hepsi('s').filter(s => !s.cop).map(s => ({ name: yolu(s).split(' › ').map(tm).join('/') + '/' + tm(dosyaAdi(s)) + '.txt', data: E.encode(adi(s) + '\n\n' + metin(s)) })); if (F.length) download('defter-' + stamp() + '.zip', await makeZip(F)); else toast(T('Henüz sayfa yok.', 'No pages yet.')); }]]);
}
byId('nd-yedek').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; let n = -1; try { n = await ND.yedekYukle(JSON.parse(await f.text())); } catch (x) { console.warn(x); } if (n < 0) return toast(T('Bu dosya bir not yedeği değil.', 'This file is not a notes backup.')); BU.planla(); toast(n ? T(n + ' kayıt eklendi ya da güncellendi. Şimdiki notların yerinde duruyor.', n + ' records added or updated. Your current notes were kept.') : T('Yedekteki her şey zaten burada.', 'Everything in the backup is already here.'), 4500); if (!al(W.sec)) W.sec = ilkYer(); secYer(W.sec); };

/* ---- eşitleme düğmesi ve penceresi ---- */
function bulutCiz() {
  const b = byId('nd-bulut'), d = BU.durum, M = { kapali: [T('Yalnız bu cihazda', 'Only on this device'), T('Eşitlemeyi aç', 'Turn on sync')], esit: [T('Eşitleniyor…', 'Syncing…'), ''], tamam: [T('Eşitlendi', 'Synced'), T('Hesabında, tüm cihazlarında', 'In your account, on all devices')], giris: [T('Giriş gerekiyor', 'Sign-in needed'), T('Notların bu cihazda duruyor', 'Your notes are on this device')], cevrimdisi: [T('Çevrimdışı', 'Offline'), T('Bağlanınca eşitlenecek', 'Will sync when connected')], hata: [T('Eşitlenemedi', 'Could not sync'), T('Ayrıntı için dokun', 'Tap for details')] }[d];
  b.className = 'nd-bulut ' + (d === 'tamam' ? 'tamam' : d === 'hata' || d === 'giris' ? 'hata' : ''); b.innerHTML = IK.bulut + '<span>' + M[0] + (M[1] ? '<small>' + M[1] + '</small>' : '') + '</span>';
}
/* hesap satırı ve penceresi */
const hesapAdi = u => u.displayName || (u.email || '').split('@')[0] || T('Hesabım', 'My account'), avatar = u => '<i class="nd-av' + (u ? '' : ' yok') + '" aria-hidden="true">' + (u ? esc([...hesapAdi(u)][0].toLocaleUpperCase('tr')) : '?') + '</i>';
let hesapSira = 0;
async function hesapCiz() { const n = ++hesapSira, u = await BU.oturum(); if (n !== hesapSira) return; byId('nd-hesap').innerHTML = avatar(u) + '<span>' + (u ? esc(hesapAdi(u)) + '<small>' + esc(u.email || '') + '</small>' : T('Giriş yapılmadı', 'Not signed in') + '<small>' + T('Giriş yap ya da hesap aç', 'Sign in or create an account') + '</small>') + '</span>'; }
async function hesapPencere() {
  const u = await BU.oturum(), don = '<a class="btn" data-giris href="/hesap.html?geri=/araclar/notlar.html">' + T('Giriş yap ya da hesap aç', 'Sign in or create an account') + '</a>';
  if (!u) return pencere('<h2>' + T('Hesap', 'Account') + '</h2><p>' + T('Notların şu an yalnızca bu cihazda. Giriş yapıp buraya dönünce eşitleme açılır; notların hesabına da kaydedilir ve öbür cihazlarında görünür.', 'Your notes are only on this device now. When you sign in and come back, sync turns on: your notes are also saved to your account and appear on your other devices.') + '</p><div class="btns">' + don + '</div>', d => { d.querySelector('[data-giris]').onclick = () => { try { sessionStorage.setItem('nd-esitle', '1'); } catch (e) { } kaydet(); }; });
  const M = { kapali: T('kapalı, notlar yalnız bu cihazda', 'off, notes only on this device'), esit: T('eşitleniyor…', 'syncing…'), tamam: T('açık', 'on'), giris: T('giriş gerekiyor', 'sign-in needed'), cevrimdisi: T('çevrimdışı, bağlanınca sürecek', 'offline, continues when connected'), hata: T('sorun var', 'problem') }, S = ND.hepsi('s').filter(s => !s.cop).length, D = defterler().length;
  const kv = (a, b) => '<div class="kv"><span>' + a + '</span><b>' + esc(b) + '</b></div>';
  pencere('<h2>' + T('Hesap', 'Account') + '</h2><div class="nd-kim">' + avatar(u) + '<div><b>' + esc(hesapAdi(u)) + '</b><small>' + esc(u.email || '') + '</small></div></div>' + kv(T('Eşitleme', 'Sync'), M[BU.durum]) + (ND.meta.zaman ? kv(T('Son eşitleme', 'Last sync'), tarih(ND.meta.zaman)) : '') + kv(T('Bu cihazda', 'On this device'), D + T(' defter, ', ' notebooks, ') + S + T(' sayfa', ' pages'))
    + '<div class="btns"><button type="button" class="btn" data-h="esit">' + T('Eşitleme ayarı', 'Sync settings') + '</button><a class="btn ghost" href="/hesap.html?geri=/araclar/notlar.html">' + T('Hesabım', 'My account') + '</a><button type="button" class="btn ghost" data-h="cik">' + T('Çıkış yap', 'Sign out') + '</button></div>', d => d.addEventListener('click', async e => {
      const b = e.target.closest('[data-h]'); if (!b) return; d.close(); if (b.dataset.h === 'esit') return bulutPencere();
      if (!await onay(T('Hesabından çıkılsın mı? Sitenin öbür sayfalarında da çıkış yapılır. Notların bu cihazda kalır, eşitleme durur.', 'Sign out? You will be signed out on the rest of the site too. Your notes stay on this device and sync stops.'), T('Çıkış yap', 'Sign out'))) return;
      try { await kaydet(); await BU.baglan(); await firebase.auth().signOut(); toast(T('Çıkış yapıldı.', 'Signed out.')); } catch (x) { toast(T('Çıkış yapılamadı; bağlantını kontrol et.', 'Could not sign out; check your connection.')); }
    }));
}
byId('nd-hesap').onclick = hesapPencere;
BU.degis = () => { bulutCiz(); hesapCiz(); }; BU.once = async id => { if (id === W.acik && W.kirli) await kaydet(); };
function bulutPencere() {
  const d = BU.durum, acik = d === 'tamam' || d === 'esit' || d === 'cevrimdisi', izin = BU.hata === 'izin';
  pencere('<h2>' + T('Hesapla eşitleme', 'Account sync') + '</h2><p>' + (acik ? T('Defterlerin hesabında saklanıyor. Aynı hesapla girip eşitlemeyi açtığın her cihazda aynı sayfaları görürsün.', 'Your notebooks are stored in your account. You see the same pages on every device where you sign in and turn sync on.') : izin ? T('Eşitleme sunucuda henüz açılmadı. Notların bu cihazda güvende; biraz sonra yeniden dene.', 'Sync is not enabled on the server yet. Your notes are safe on this device; try again later.') : BU.hata === 'buyuk' ? T('Bir sayfa ya da resim eşitlenemeyecek kadar büyük; öbürleri eşitlendi. Uzun sayfayı ikiye bölmeyi dene.', 'One page or image is too large to sync; the rest are synced. Try splitting the long page.') : d === 'hata' ? T('Bir sorun oldu: ', 'Something went wrong: ') + esc(BU.hata) : d === 'giris' ? T('Eşitlemek için erdevelop hesabınla giriş yap. Hesabın yoksa aynı sayfadan ücretsiz açabilirsin.', 'Sign in with your erdevelop account to sync. You can create one for free on the same page.') : T('Açarsan defterlerin, sayfaların ve işlerin erdevelop hesabına da kaydedilir; telefonda ve bilgisayarda aynı notları görürsün. Açmazsan her şey yalnızca bu cihazda kalır.', 'If you turn this on, your notebooks, pages and tasks are also saved to your erdevelop account, so you see the same notes on your phone and computer. Otherwise everything stays on this device.')) + '</p><div class="btns">'
    + (d === 'giris' ? '<a class="btn" href="/hesap.html?geri=/araclar/notlar.html">' + T('Giriş yap', 'Sign in') + '</a>' : acik ? '<button type="button" class="btn" data-b="simdi">' + T('Şimdi eşitle', 'Sync now') + '</button><button type="button" class="btn ghost" data-b="kapat">' + T('Bu cihazda kapat', 'Turn off here') + '</button>' : '<button type="button" class="btn" data-b="ac">' + (d === 'hata' ? T('Yeniden dene', 'Try again') : T('Eşitlemeyi aç', 'Turn on sync')) + '</button>') + '</div>' + (acik && BU.user ? '<p class="hint">' + T('Hesap: ', 'Account: ') + esc(BU.user.email || BU.user.displayName || '') + (ND.meta.zaman ? T(' · son eşitleme ', ' · last sync ') + tarih(ND.meta.zaman) : '') + '</p><button type="button" class="btn sm ghost" data-b="sil">' + T('Hesaptaki kopyayı sil', 'Delete the copy in my account') + '</button>' : ''), D => D.addEventListener('click', async e => {
      const a = e.target.closest('a'); if (a) { try { sessionStorage.setItem('nd-esitle', '1'); } catch (x) { } await kaydet(); return; }
      const b = e.target.closest('[data-b]'); if (!b) return; const k = b.dataset.b; D.close(); if (k === 'ac') bulutAc(); else if (k === 'simdi') { await kaydet(); BU.birak ? BU.gonder() : BU.basla(); } else if (k === 'kapat') BU.kapat(); else if (await onay(T('Hesabındaki not kopyası silinsin mi? Bu cihazdaki notların kalır. Eşitleme açık başka cihazların varsa orada da kapat, yoksa kopya yeniden oluşur.', 'Delete the copy of your notes in your account? Notes on this device stay. If sync is on for other devices, turn it off there too, or the copy will be created again.'), T('Sil', 'Delete'))) try { await BU.bulutuSil(); toast(T('Hesaptaki kopya silindi.', 'The copy in your account was deleted.')); } catch (x) { BU.hataMi(x); }
    }));
}
async function bulutAc() {
  await kaydet(); await BU.basla();
  if (BU.durum === 'giris' || BU.durum === 'hata') bulutPencere();
}
byId('nd-bulut').onclick = bulutPencere;
/* bu cihazdaki defter başka bir hesaba bağlıysa, giriş yapan hesabın kendi deposu açılır; notlar karışmaz */
const bulutBasla = BU.basla; BU.basla = async function () {
  try { await this.baglan(); } catch (e) { return this.hataMi(e); }
  if (this.user && ND.meta.uid && ND.meta.uid !== this.user.uid) { const uid = this.user.uid; this.dur(); await kaydet(); await ND.ac('er-defter'); if (ND.meta.uid !== uid) await ND.ac('er-defter-' + uid); LS.set('notlar-cache-depo', ND.ad); await ilkDefter(); W.sec = ilkYer(); bosSayfa(); secYer(W.sec); }
  return bulutBasla.call(this);
};
let duyZ = 0; ND.dinle.push((x, kim) => {
  if (x.k === 'r') { yaziEl.querySelectorAll('img[data-r="' + x.id + '"]').forEach(i => i.removeAttribute('src')); resimDoldur(); return; }
  if (x.id === W.acik && !W.kirli) { const s = al(x.id); if (!s) bosSayfa(); else if (s.h !== editorHtml() || s.ad !== adEl.value) { const y = byId('nd-kay').scrollTop; sayfaAc(x.id, false); byId('nd-kay').scrollTop = y; } }
  clearTimeout(duyZ); duyZ = setTimeout(() => { if (!OZEL.includes(W.sec) && !al(W.sec)) W.sec = ilkYer(); ciz(); if (W.sec === 'is') isCiz(); else if (!W.acik && !dar.matches) { const L = listem(); if (L.length) sayfaAc(L[0].id, false); } }, 150);
});

/* ---- açılış ---- */
async function ilkDefter() { if (![...ND.K.values()].some(x => x.k === 'd')) { await ND.koy({ id: 'd0', k: 'd', t: 1, ad: T('Defterim', 'My notebook'), r: ND_RENK[0], o: 0 }, true).catch(() => { }); await ND.koy({ id: 'b0', k: 'b', t: 1, ad: T('Notlar', 'Notes'), r: ND_RENK[0], d: 'd0', o: 0 }, true).catch(() => { }); } }
function sabitler() { aracCiz(); bulutCiz(); hesapCiz(); $$('[data-ik]').forEach(b => { if (!b.querySelector('svg')) b.insertAdjacentHTML('afterbegin', IK[b.dataset.ik]); }); yaziEl.dataset.ipucu = T('Yazmaya başla… “# ” başlık, “[] ” onay kutusu, “- ” liste açar', 'Start writing… “# ” makes a heading, “[] ” a checkbox, “- ” a list'); }
byId('nd-geri1').onclick = byId('nd-geri2').onclick = byId('nd-geri3').onclick = geriGit; byId('nd-smen').onclick = e => sayfaMenu(e.currentTarget, W.acik);
byId('nd-tam').onclick = e => { const t = kok.classList.toggle('tam'); e.currentTarget.setAttribute('aria-pressed', t); document.documentElement.style.overflow = t ? 'hidden' : ''; };
dar.addEventListener('change', () => { gor(W.sec === 'is' || W.acik ? 2 : 1); if (!dar.matches && !W.acik && W.sec !== 'is') secYer(W.sec); });
(async () => {
  document.execCommand('defaultParagraphSeparator', false, 'p'); sabitler();
  const olc = () => document.documentElement.style.setProperty('--hh', document.querySelector('header').offsetHeight - 1 + 'px'), boy = () => { olc(); if (!kok.classList.contains('tam')) kok.style.setProperty('--ndh', innerHeight - Math.round(kok.getBoundingClientRect().top + scrollY) - 34 + 'px'); };
  boy(); addEventListener('resize', boy); addEventListener('load', () => setTimeout(boy, 300)); setTimeout(boy, 1500);   /* yol çubuğu sonradan eklenir */
  const oku = k => { try { return JSON.parse(LS.get(k) || 'null'); } catch (e) { return null; } }, depo = LS.get('notlar-cache-depo');
  const var_ = await ND.ac(/^er-defter-\w+$/.test(depo || '') ? depo : 'er-defter'); if (!var_) toast(T('Bu tarayıcı kalıcı saklamaya izin vermiyor: yazdıkların sayfa kapanınca silinir.', 'This browser does not allow permanent storage: your notes disappear when the page closes.'), 8000);
  let n = 0; if (ND.ad === 'er-defter') n = await ND.eskiTasi(oku('notlar')).catch(e => { console.warn(e); return 0; });
  await ilkDefter();
  const ts = oku('notlar-cache-taslak'); if (ts && ts.db === ND.ad && al(ts.id) && ts.t > al(ts.id).t) await degistir(ts.id, { ad: yazi(ts.ad, 160), h: temizHtml(ts.h) }); LS.set('notlar-cache-taslak', '');
  { const u = await BU.oturum(); if (u) ORT.onbellek(u); }
  W.kapaliD = new Set((LS.get('notlar-cache-kapali') || '').split(',')); if (history.state && history.state.nd) history.replaceState(null, '');
  const h = /^#s=([\w-]+)$/.exec(location.hash), y = oku('notlar-cache-yer') || [], hs = h && al(h[1]);
  W.sec = hs ? (al(hs.b) ? hs.b : 'son') : OZEL.includes(y[0]) || al(y[0]) ? y[0] : ilkYer(); W.ls = typeof y[2] === 'string' ? y[2] : ''; const ac = hs ? hs.id : al(y[1]) ? y[1] : null;
  bosSayfa(); gor(0); if (ac && W.sec !== 'is') W.acik = ac; secYer(W.sec); if (ac && W.sec !== 'is') sayfaAc(ac, !!hs || dar.matches && !!ac);
  if (n) toast(T('Notların yeni deftere taşındı.', 'Your notes were moved into the new notebook.'), 4500);
  kok.removeAttribute('aria-busy'); ND.supur().catch(e => console.warn(e));
  let iste = false; try { iste = sessionStorage.getItem('nd-esitle') === '1'; sessionStorage.removeItem('nd-esitle'); } catch (e) { }
  if (iste) await bulutAc(); else if (ND.meta.acik) BU.basla();
  if (LS.get('notlar-cache-ortak') === '1' && !ORT.birak) BU.oturum().then(u => u && ORT.basla());
  let dv = '', lv = null; try { dv = sessionStorage.getItem('nd-davet') || ''; lv = sessionStorage.getItem('nd-liste'); sessionStorage.removeItem('nd-davet'); sessionStorage.removeItem('nd-liste'); } catch (e) { }
  if (/^#davet=/.test(location.hash)) davetIsle(location.hash); else if (dv) davetIsle(dv); else if (lv !== null && await BU.oturum()) { listeAc(lv, true); davetEt(); }
})();
if (window.erDil && erDil.on) erDil.on(() => { sabitler(); ciz(); if (W.sec === 'is') isCiz(); });
