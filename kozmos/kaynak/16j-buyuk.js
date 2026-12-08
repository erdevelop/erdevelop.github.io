/* ================= büyük görünüm: bir ikona ya da resme tıklanınca büyüğü ve bilgisi açılır ================= */
const BYK_AD = {   // ipucu sözlüğünde adı olmayan ikonlar
  '🚀': ['Gemi', 'Ship'], '🔧': ['Onarım', 'Repair'], '🔋': ['Yakıt hücresi / enerji', 'Fuel cell / energy'], '🏆': ['Başarım / sıralama', 'Achievement / ranking'], '🔒': ['Kilitli', 'Locked'], '🏙': ['Koloni', 'Colony'],
  '🛰': ['Uydu / yörünge istasyonu', 'Satellite / orbital station'], '🧭': ['Rota / otopilot', 'Route / autopilot'], '🌌': ['Galaksi', 'Galaxy'], '🪐': ['Gezegen', 'Planet'], '☄': ['Kuyruklu yıldız', 'Comet'], '🕳': ['Kara delik', 'Black hole'],
  '🏺': ['Kalıntı / eski eser', 'Relic / artefact'], '⛩': ['Warp geçidi', 'Warp gate'], '🏛': ['Kadim yapı', 'Ancient structure'], '🏦': ['Banka', 'Bank'], '🛒': ['Pazar', 'Market'], '🏭': ['Sanayi', 'Industry'], '💥': ['Çatışma / hasar', 'Combat / damage'],
  '👹': ['Dev düşman', 'Boss enemy'], '🤝': ['İtibar / anlaşma', 'Reputation / deal'], '🏁': ['Yarış', 'Race'], '📋': ['Görevler', 'Missions'], '📅': ['Takvim', 'Calendar'], '⛏': ['Madencilik', 'Mining'], '⚒': ['Üretim', 'Crafting'], '⚙': ['Ayarlar / parça', 'Settings / part'],
  '📖': ['Kodeks', 'Codex'], '💬': ['Sohbet', 'Chat'], '🔳': ['Modül yuvası', 'Module slot'],
};
const BYK_POR = {
  barmen: [['Barmen', 'Bartender'], ['Liman barlarının sahibi. Söylentileri, ipuçlarını ve gizli işleri ondan duyarsın.', 'Keeper of the port bars. Rumours, tips and quiet jobs come from them.']],
  sirket: [['Şirket temsilcisi', 'Company agent'], ['Uzun soluklu kontratları veren şirketlerin yüzü. Sözünü tutan pilotu iyi öder.', 'The face of the companies that hand out long contracts. Pays well for pilots who deliver.']],
  korsan: [['Korsan', 'Pirate'], ['Ticaret yollarında pusu kuran klanlardan biri. Bazen pazarlık eder, çoğu zaman ateş eder.', 'One of the clans that ambush the trade lanes. Sometimes bargains, mostly shoots.']],
  yanki: [['Yankı', 'Echo'], ['Gölgeleri yöneten yapay zekâ. Sakin ve kibar konuşur.', 'The machine mind that ran the Shades. Speaks calmly and politely.']],
  pilot: [['Pilot', 'Pilot'], ['Kaptan koltuğundaki kişi: sen.', 'The one in the captain’s seat: you.']],
};
function bykIkonBilgi(e) {
  const D = ipSozluk(), adlar = (D.get(e) || []).slice(); if (BYK_AD[e] && !adlar.length) adlar.push(L(BYK_AD[e])); const ek = [];
  for (const k in ISTM) if (ISTM[k].e === e) { try { const v = ISTM[k].ne(1); ek.push(T('1. seviye: ', 'Level 1: ') + (Array.isArray(v) ? v.join(' · ') : v)); } catch (er) { } ek.push(T('İstasyonunda 🔳 Modüller sekmesinden kurulur.', 'Built in the 🔳 Modules tab of your station.')); }
  for (const m in MAL) if (MAL[m].e === e) ek.push(T(`Ticaret malı: ${L(MAL[m].ad)} · taban fiyat ${SAYI(MAL[m].f)} 💰`, `Trade good: ${L(MAL[m].ad)} · base price ${SAYI(MAL[m].f)} 💰`));
  let n = 0; for (const k in KODX) { const E = KODX[k]; if (n < 2 && KOD.has(k) && String(E[1]).replace(/️/g, '') === e) { ek.push('<b>' + L(E[2]) + ':</b> ' + L(E[3])); n++; } }
  return [adlar.join(' · ') || e, ek];
}
function bykResimBilgi(img) {
  const src = img.getAttribute('src') || ''; let m;
  if (img.dataset.bb) { const [a, ...b] = img.dataset.bb.split('|'); return [a, b.filter(Boolean).map(esc), img.dataset.bs || src]; }
  if ((m = /kozmos\/portre\/([a-z]+)\.webp/.exec(src))) { const k = m[1]; if (IRK[k]) { const K = KODX['i:' + k]; return [L(IRK[k].ad), [K && KOD.has('i:' + k) ? L(K[3]) : L(IRK[k].ne)], src]; } const P = BYK_POR[k]; return P ? [L(P[0]), [L(P[1])], src] : ['', [], src]; }
  if ((m = /kozmos\/kart\/([eu])-([a-z]+)(-k)?\.webp/.exec(src))) { const k = m[1] + ':' + m[2], E = KODX[k]; if (!E || !KOD.has(k)) return null; return [L(E[2]), [L(E[3])], src.replace('-k.webp', '.webp')]; }
  if (src.startsWith('data:') && (img.naturalWidth || 0) < 100) return null;   // küçük çizim avatarlar
  const kap = img.closest('.satir,.kart'), bas = kap && kap.querySelector('h2,b'); return [bas ? bas.textContent.trim().slice(0, 60) : '', [], src];
}
function bykAc(gorsel, baslik, satirlar) {
  let el = $('bykP');
  if (!el) { el = document.createElement('div'); el.className = 'perde'; el.id = 'bykP'; el.style.zIndex = 130; el.innerHTML = '<div class="kart" style="max-width:400px;padding:14px;text-align:center"><div id="bykGor" style="display:flex;justify-content:center"></div><div id="bykMet" style="margin:10px 4px 6px;text-align:left"></div><button class="ana" id="bykKapat" type="button"></button></div>'; document.body.appendChild(el);
    el.addEventListener('click', e => { if (e.target === el || e.target.closest('#bykKapat')) { el.hidden = true; e.stopPropagation(); } }); }
  const G = $('bykGor'); G.textContent = '';
  if (gorsel.i != null) { const d = document.createElement('div'), px = `${(gorsel.i % 8) / 7 * 100}% ${Math.floor(gorsel.i / 8) / 7 * 100}%`; d.setAttribute('data-ikyok', ''); d.style.cssText = `width:min(190px,56vw);aspect-ratio:1;margin:8px 0 2px;background:url(kozmos/ikon/ikonlar-b.webp?v=1) ${px}/800% 800% no-repeat,url(kozmos/ikon/ikonlar.webp?v=2) ${px}/800% 800% no-repeat;filter:drop-shadow(0 8px 22px rgba(0,0,0,.55))`; G.appendChild(d); }
  else { const im = document.createElement('img'); im.id = 'bykImg'; im.alt = ''; im.style.cssText = 'max-width:100%;max-height:56vh;border-radius:16px;display:block;box-shadow:0 0 0 2px rgba(127,227,255,.4),0 10px 40px rgba(0,0,0,.5)'; im.onerror = () => { if (gorsel.yedek && im.src.indexOf(gorsel.yedek) < 0) im.src = gorsel.yedek; }; im.src = gorsel.src; G.appendChild(im); }
  $('bykMet').innerHTML = (baslik ? `<h2 style="margin:0 0 4px;font-size:20px;font-weight:900">${esc(baslik)}</h2>` : '') + satirlar.map(s => `<div class="alt" style="font-size:13.5px;line-height:1.45;margin-top:4px">${s}</div>`).join('');
  $('bykKapat').textContent = '✓ ' + T('Kapat', 'Close'); el.hidden = false; try { ipGizle(); SES.tik(); } catch (er) { }
}
function bykTiklanirMi(el) { if (el.closest('button,a,label,summary,select,input,[data-kart],#kont,#joy,#duyuru,#bykP')) return true; try { return getComputedStyle(el).cursor === 'pointer'; } catch (e) { return false; } }
document.addEventListener('click', e => {
  const t = e.target; if (!t || !t.closest) return;
  const ik = t.closest('.ik'); if (ik) { if (bykTiklanirMi(ik)) return; const i = IKON.map.get(ik.dataset.e); if (i == null) return; const [ad, ek] = bykIkonBilgi(ik.dataset.e); bykAc({ i }, ad, ek); return; }
  if (t.tagName === 'IMG' && !/^(bykImg|kartImg|prImg|karneImg)$/.test(t.id) && !bykTiklanirMi(t)) { const B = bykResimBilgi(t); if (B && B[2]) { bykAc({ src: B[2], yedek: t.getAttribute('src') }, B[0], B[1]); if (t.classList.contains('gzRes')) $('bykImg').style.borderRadius = '50%'; } }
});
addEventListener('keydown', e => { const el = $('bykP'); if (e.key === 'Escape' && el && !el.hidden) { el.hidden = true; e.stopPropagation(); } }, true);

/* panellerdeki gemi ve gezegen resimleri: tıklanınca aynı büyük görünüm açılır (resim yüklenmezse emoji kalır) */
const bbAttr = (bas, satir) => esc([bas, ...satir].map(x => String(x).replace(/\|/g, '/')).join('|'));
function gemiImg(k, b) {
  const G = GEMI[k]; if (!G) return '🚀';
  const bil = [L(G.ne), `${T('Hız', 'Speed')} %${Math.round(G.hiz * 100)} · ${T('Ambar', 'Hold')} ×${G.kargo} · ${T('Gövde', 'Hull')} ${G.can} · ${T('Silah', 'Weapons')} ×${G.silah}`, GEMILER.has(k) ? T('Senin gemin', 'You own this ship') : G.f > 0 ? T('Fiyat: ', 'Price: ') + SAYI(G.f) + ' 💰' : ''];
  return `<img class="gmRes" src="kozmos/gemi/${k}.webp?v=1" alt="" width="${b}" height="${Math.round(b * 0.7)}" data-bb="${bbAttr(L(G.ad), bil)}" style="width:${b}px;height:${Math.round(b * 0.7)}px;object-fit:contain;flex:none;cursor:zoom-in;vertical-align:middle;margin-right:6px;filter:drop-shadow(0 3px 6px rgba(0,0,0,.5))" onerror="this.replaceWith('🚀 ')">`;
}
const GZRES = new Map();
function gezResim(p) {   // gezegenin oyundaki küre görüntüsü, panel ve büyük görünüm için yeterince büyük
  if (GZRES.has(p.id)) return GZRES.get(p.id); const eski = DOKU.get(p.id);
  try { dokuUret(Object.assign(Object.create(p), { r: 160 })); } catch (e) { return ''; }
  const D = DOKU.get(p.id), u = D ? D.c.toDataURL('image/webp', 0.9) : '';
  if (eski) DOKU.set(p.id, eski); else DOKU.delete(p.id);
  if (PTEX[p.tip] && u) { GZRES.set(p.id, u); if (GZRES.size > 12) GZRES.delete(GZRES.keys().next().value); } return u;
}
function gezBilgi(p) {
  const P = PT[p.tip], s = [(P ? L(P.ad) : '') + T(' gezegen', ' planet') + (p.halka ? T(' · halkalı', ' · ringed') : '')];
  if (p.kol) s.push((p.kol.irk && IRK[p.kol.irk] ? IRK[p.kol.irk].e + ' ' + L(IRK[p.kol.irk].ad) + ' · ' : '') + L(p.kol.tip) + ' · 👥 ' + nufYaz(p.kol.nuf));
  if (KAYN[p.tip] && MAL[KAYN[p.tip]]) s.push(T('Kaynak: ', 'Resource: ') + MAL[KAYN[p.tip]].e + ' ' + L(MAL[KAYN[p.tip]].ad));
  try { if (KESIF.has('p:' + p.id)) for (const k of gezOzl(p)) s.push(OZL[k].e + ' ' + L(OZL[k].ad) + ': ' + L(OZL[k].ne)); } catch (e) { }
  return s;
}
function gezImg(p, b) {
  if (!p) return ''; const u = gezResim(p); if (!u) return '';
  return `<img class="gzRes" src="${u}" alt="" width="${b}" height="${b}" data-bb="${bbAttr(p.ad, gezBilgi(p))}" style="width:${b}px;height:${b}px;flex:none;border-radius:50%;cursor:zoom-in;filter:drop-shadow(0 0 8px rgba(127,227,255,.35))">`;
}
