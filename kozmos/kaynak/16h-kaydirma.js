/* ================= çekmeceler: her panelin kenarında bir ok; basınca panel kenara girer, tekrar basınca çıkar ================= */
/* ilk açılış: yeni oyuncuda (kayıt yok, ilk adımlar turu görülmemiş) gösterge ve keşif haritası kapalı başlar; ilk adımlar turu bunları sırayla açtırır */
/* baştan başlayınca kayıt boş nesne olur ({}): o da yeni oyuncu sayılır */
const TUR_YENI = (k => k == null || (typeof k === 'object' && !Object.keys(k).length))(ls.get(KAYIT, null)) && ls.get('kozmos-tur', null) == null;
const CEK_ILK = TUR_YENI ? ['gosterge', 'mini'] : [];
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
  const kay = ls.get('kozmos-cek-' + id, null);
  if (kay === 1 || (kay == null && CEK_ILK.includes(id))) cekDurum(id, true, false);
}
setInterval(cekYerles, 600); addEventListener('resize', cekYerles);
/* duyuruları yana kaydırıp kapat */
$('duyuru').addEventListener('pointerdown', e => {
  const d = e.target.closest('.dy'); if (!d) return; const x0 = e.clientX, y0 = e.clientY; let s = false;
  const mv = ev => { const dx = ev.clientX - x0; if (!s && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(ev.clientY - y0)) s = true; if (s) { d.style.translate = dx + 'px 0'; d.style.opacity = Math.max(0.15, 1 - Math.abs(dx) / 220); } };
  const up = ev => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); const dx = ev.clientX - x0;
    // kaydırma değilse dokunuş alttaki düğmeye geçer (ör. görev panelindeki “Git”)
    if (!s) { const alt = dyAlttaki(ev.clientX, ev.clientY); if (alt) { alt.click(); return; } }
    if (s && Math.abs(dx) > 70) { clearTimeout(d._t); d.style.transition = 'translate .2s, opacity .2s'; d.style.translate = (dx > 0 ? 400 : -400) + 'px 0'; d.style.opacity = 0; setTimeout(() => d.remove(), 200); } else { d.style.transition = 'translate .2s, opacity .2s'; d.style.translate = ''; d.style.opacity = ''; } };
  addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});

function dyAlttaki(x, y) {
  const k = $('duyuru'); for (const el of document.elementsFromPoint(x, y)) { if (k.contains(el) || el === document.body || el === document.documentElement || el.id === 'c') continue; const b = el.closest('button,a,[data-rh],[data-cek],[onclick]') || el; return b; } return null;
}
/* bildirimler panellerin üstüne binmesin: üst kısımda yatayda çakışan panel varsa bildirimler onun altından başlar */
function dyYerles() {
  const k = $('duyuru'); if (!k.children.length) return; k.style.top = ''; const kr = k.getBoundingClientRect(); let alt = 0;
  for (const id of ['gorevPanel', 'rehber', 'yakin']) {
    const el = $(id); if (!el || el.hidden || el.classList.contains('cekKapali')) continue; const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect(); if (r.height < 4 || r.right <= kr.left || r.left >= kr.right || r.top > innerHeight * 0.45) continue; alt = Math.max(alt, r.bottom);
  }
  if (alt && alt + 8 > kr.top && alt < innerHeight * 0.6) k.style.top = Math.round(alt + 8) + 'px';
}
setInterval(dyYerles, 300); new MutationObserver(dyYerles).observe($('duyuru'), { childList: true });

/* ================= ilk adımlar turu: yeni oyuncuya parmakla nereye basacağını gösterir ================= */
var TUR_I = TUR_YENI ? 0 : ls.get('kozmos-tur', 99);
if (typeof TUR_I !== 'number' || !(TUR_I >= 0)) TUR_I = 99;
function turAktif() { return typeof TUR_I === 'number' && TUR_I < TUR_ADIM.length; }
let turY0 = null, turZ0 = null, turSay = 0;
const cekAcik = id => { const el = $(id); return !!el && !el.classList.contains('cekKapali'); };
const gemiEkran = () => [(SH.x - cam.x) * cam.z + W / 2, (SH.y - cam.y) * cam.z + H / 2];
const TUR_ADIM = [
  { b: ['Gemini uçur', 'Fly your ship'], m: () => DOKUN ? T('Ekrana dokun, parmağını gitmek istediğin yöne sürükle.', 'Touch the screen and drag towards where you want to go.') : T('<kbd>W</kbd> ileri · <kbd>A</kbd> <kbd>D</kbd> dön · <kbd>S</kbd> fren', '<kbd>W</kbd> forward · <kbd>A</kbd> <kbd>D</kbd> turn · <kbd>S</kbd> brake'),
    el: () => gemiEkran(), p: DOKUN ? '👆' : '⌨️', an: 'surukle', bitti: () => { if (turY0 == null) turY0 = yol; return yol - turY0 > 450; } },
  { b: ['Yakınlaş, uzaklaş', 'Zoom in and out'], m: () => DOKUN ? T('İki parmağınla sıkıştır ya da aç: kamera yaklaşır, uzaklaşır.', 'Pinch with two fingers: the camera zooms in and out.') : T('Fare tekerleğini çevir ya da <kbd>+</kbd> <kbd>−</kbd> tuşlarına bas.', 'Turn the mouse wheel or press <kbd>+</kbd> <kbd>−</kbd>.'),
    el: () => gemiEkran(), p: DOKUN ? '🤏' : '🖱️', an: 'nabiz', bitti: () => { if (turZ0 == null) turZ0 = zKul; return zKul / turZ0 > 1.2 || turZ0 / zKul > 1.2; } },
  { b: ['Göstergeni aç', 'Open your gauges'], m: () => T('Hızın, konumun ve paran burada. Soldaki oka dokun.', 'Your speed, position and credits live here. Tap the arrow on the left.'),
    el: () => CEK_B.gosterge, p: '👆', an: 'nabiz', bitti: () => cekAcik('gosterge') },
  { b: ['Keşif haritanı aç', 'Open your exploration map'], m: () => T('Gezdikçe dolar; büyük harita için üstüne dokun. Sağdaki oka dokun.', 'It fills in as you explore; tap it for the big map. Tap the arrow on the right.'),
    el: () => CEK_B.mini, p: '👆', an: 'nabiz', bitti: () => cekAcik('mini') },
];
const turEl = document.createElement('div'); turEl.id = 'tur'; turEl.hidden = true; turEl.setAttribute('data-ipyok', '');
turEl.innerHTML = '<div class="turP"></div><div class="turK"><div class="turB"></div><div class="turM"></div><div class="turA"><span class="turS"></span><button type="button" class="turAtla"></button></div></div>';
document.body.appendChild(turEl);
const turSt = document.createElement('style');
turSt.textContent = `#tur{position:fixed;inset:0;z-index:13;pointer-events:none}#tur[hidden]{display:none}
#tur .turP{position:fixed;font-size:38px;line-height:1;filter:drop-shadow(0 3px 8px rgba(0,0,0,.6));transform:translate(-50%,0)}
#tur .turP.nabiz{animation:turNab 1.1s ease-in-out infinite}#tur .turP.surukle{animation:turSur 1.6s ease-in-out infinite}
@keyframes turNab{50%{transform:translate(-50%,-8px) scale(1.12)}}@keyframes turSur{0%{transform:translate(-50%,0);opacity:0}15%{opacity:1}80%{transform:translate(calc(-50% + 70px),-50px);opacity:1}100%{transform:translate(calc(-50% + 70px),-50px);opacity:0}}
#tur .turK{position:fixed;width:min(280px,calc(100vw - 24px));padding:10px 13px;border-radius:14px;background:rgba(8,14,34,.95);border:1px solid rgba(255,200,87,.7);box-shadow:0 8px 28px rgba(0,0,0,.5),0 0 18px rgba(255,200,87,.25);font-weight:700;font-size:14px;color:#E8F4FF}
#tur .turB{font-weight:900;color:#FFC857;margin-bottom:3px}#tur .turM kbd{display:inline-block;min-width:20px;padding:1px 6px;border-radius:6px;border:1px solid rgba(127,227,255,.5);background:rgba(127,227,255,.12);font:800 12px/1.5 Nunito,system-ui,sans-serif;text-align:center}
#tur .turA{display:flex;justify-content:space-between;align-items:center;margin-top:7px;font-size:12px;color:var(--mute,#9fb3c8)}
#tur .turAtla{pointer-events:auto;border:0;background:none;color:inherit;font:800 12px Nunito,system-ui,sans-serif;text-decoration:underline;cursor:pointer;padding:4px}
.turHalka{outline:3px solid #FFC857!important;outline-offset:3px;box-shadow:0 0 22px rgba(255,200,87,.8)!important}`;
document.head.appendChild(turSt);
turEl.querySelector('.turAtla').addEventListener('click', e => { e.stopPropagation(); turBitir(true); SES.tik(); });
turEl.querySelector('.turAtla').addEventListener('pointerdown', e => e.stopPropagation());
let turHalka = null;
function turBitir(atla) {
  TUR_I = TUR_ADIM.length; ls.set('kozmos-tur', TUR_I); turEl.hidden = true; if (turHalka) { turHalka.classList.remove('turHalka'); turHalka = null; }
  for (const id of CEK_ILK) if (!cekAcik(id)) cekDurum(id, false, true);
  if (!atla) duyur('🧭 ' + T('Hazırsın kaptan! Rehber seni adım adım yönlendirecek.', 'You are ready, captain! The guide will lead you step by step.'), 'koloni');
  if (typeof rehYaz === 'function') rehYaz();
}
function turAdim() {
  if (!turAktif()) { turEl.hidden = true; return; }
  const dur = !oyunda || (HM && HM.acik) || fotoMod || document.querySelector('.perde:not([hidden])');
  if (dur) { turEl.hidden = true; return; }
  const A = TUR_ADIM[TUR_I];
  if (A.bitti()) {
    if (turHalka) { turHalka.classList.remove('turHalka'); turHalka = null; }
    SES.tik(); TUR_I++; ls.set('kozmos-tur', TUR_I); turSay = 0; if (!turAktif()) { turBitir(false); return; } return turAdim();
  }
  if (!$('rehber').hidden) $('rehber').hidden = true;
  let x, y, hedef = A.el(), r = null;
  if (Array.isArray(hedef)) { [x, y] = hedef; y += 26; }
  else { if (!hedef || hedef.hidden) { turEl.hidden = true; return; } r = hedef.getBoundingClientRect(); x = r.left + r.width / 2; y = r.bottom + 2; if (turHalka !== hedef) { if (turHalka) turHalka.classList.remove('turHalka'); turHalka = hedef; hedef.classList.add('turHalka'); } }
  turEl.hidden = false;
  const P = turEl.querySelector('.turP'), K = turEl.querySelector('.turK');
  // hedef ekranın altına yakınsa parmak üstten aşağıyı gösterir
  const alttan = r && r.bottom > innerHeight - 120, pe = alttan && A.p === '👆' ? '👇' : A.p; if (alttan) y = r.top - 46;
  if (P.textContent !== pe) P.textContent = pe; P.className = 'turP ' + A.an; P.style.left = Math.max(22, Math.min(innerWidth - 22, x)) + 'px'; P.style.top = Math.max(4, Math.min(innerHeight - 48, y)) + 'px';
  turEl.querySelector('.turB').textContent = (TUR_I + 1) + '/' + TUR_ADIM.length + ' · ' + L(A.b);
  const m = A.m(); if (turEl.querySelector('.turM').innerHTML !== m) turEl.querySelector('.turM').innerHTML = m;
  turEl.querySelector('.turS').textContent = T('İlk adımlar', 'First steps'); turEl.querySelector('.turAtla').textContent = T('Turu geç', 'Skip tour');
  // kutu: hedefin karşı yanına, ekranın içinde
  const kw = K.offsetWidth || 280, kh = K.offsetHeight || 90;
  let kx = r ? (x < innerWidth / 2 ? r.right + 16 : r.left - 16 - kw) : x - kw / 2, ky = r ? r.top + r.height / 2 - kh / 2 : y + 64;
  if (!r && ky + kh > innerHeight - 90) ky = y - 90 - kh;
  // dar ekranda yana sığmıyorsa kutu hedefin (ve parmağın) üstüne çıkar; alttaki düğmeleri örtmez
  if (alttan) ky = r.top - kh - 56;
  if (r && (x < innerWidth / 2 ? innerWidth - r.right - 28 : r.left - 28) < kw) { kx = x - kw / 2; ky = Math.min(y, r.top) - kh - 14; }
  K.style.left = Math.max(12, Math.min(innerWidth - kw - 12, kx)) + 'px'; K.style.top = Math.max(60, Math.min(innerHeight - kh - 12, ky)) + 'px';
}
setInterval(turAdim, 150);
/* eski oyunculara bir kez: yakınlaştırma yapılabildiğini hatırlat */
if (!TUR_YENI && !ls.get('kozmos-zoom-ip', 0)) setTimeout(function zIp() { if (!oyunda) { setTimeout(zIp, 3000); return; } ls.set('kozmos-zoom-ip', 1); duyur('🔍 ' + T('Kamerayı yakınlaştırabilirsin', 'You can zoom the camera'), 'kesif', DOKUN ? T('İki parmakla sıkıştır', 'Pinch with two fingers') : T('Fare tekerleği ya da + / −', 'Mouse wheel or + / −')); }, 9000);
