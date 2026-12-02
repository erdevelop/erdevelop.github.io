/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Çoklu — 2–4 kişilik (istenirse tek kişilik) sıra tabanlı oyunlar için ortak kabuk. İkili'nin çok oyunculu karşılığı:
   menü (rakip sayısı, zorluk), bilgisayara karşı, çevrimiçi (Masa; boş koltuklara bilgisayar oturur), izleyici, kayıt, bitiş penceresi,
   maç sayacı, rövanş ve yeniden izleme. Oyun yalnızca motor + çizim verir:
   motor = { yeni({n, ilk}), sira(S) -> p, bitti(S) -> null | { k: kazanan|-1, neden, sira?: [p...] }, uygula(S, p, h) -> bool, bot(S, p, sev) -> h }
   Rastgelelik (zar, deste) motorun içinde S'de tutulan tohumla yapılmalı: yeniden izleme ve çevrimiçi aynı sonucu verir.
   o = { id, baslik, emoji, renk, motor, nasil, kural, giris, tek (tek kişilik oynanabilir mi), botBekle(S,h), ciz(alan, S, c), css, oyRenk(p,S), ek(S,p), sende(S), paylas(S,c) }
   Çevrimiçinde bilgisayar koltuklarını ve ayrılan oyuncuları masayı yöneten cihaz oynatır. */
(function () {
'use strict';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CSS = `
.ck-mount{padding:8px!important;align-items:stretch!important;justify-content:flex-start!important;overflow:visible!important}
.ck{width:min(560px,100%);margin:0 auto;display:flex;flex-direction:column;gap:8px;-webkit-user-select:none;user-select:none;position:relative}
.ck h3{margin:0;font-size:20px;font-weight:800}.ck p{margin:0;font-size:13.5px;font-weight:700;color:var(--ink-soft);line-height:1.45}
.ck-b{padding:12px 8px;border-radius:13px;background:var(--accent-soft);color:var(--accent-ink);font-weight:800;font-size:14.5px;text-align:center;text-decoration:none;display:block}.ck-b.ana{background:var(--accent);color:#fff}.ck-b:disabled{opacity:.35}
.ck-menu{display:flex;flex-direction:column;gap:10px;width:min(460px,100%);margin:0 auto}
.ck-sec{display:flex;gap:6px;align-items:center}.ck-sec>span{flex:none;width:86px;font-weight:800;font-size:13px;color:var(--ink-soft)}.ck-sec button{flex:1;padding:10px 0;border-radius:11px;background:var(--bg2);font-weight:800;color:var(--ink)}.ck-sec button.ak{background:var(--accent-soft);color:var(--accent-ink);box-shadow:inset 0 0 0 2px var(--accent)}
.ck-oyl{display:flex;gap:5px}.ck-oy{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:1px;padding:5px 4px;border-radius:12px;background:var(--bg2);font-weight:800;font-size:12px;line-height:1.2;border:2px solid transparent}
.ck-oy .nm{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ck-oy .nm i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:4px;vertical-align:-1px}.ck-oy small{color:var(--ink-soft);font-weight:800;font-size:11px;white-space:nowrap}
.ck-oy.sira{border-color:var(--c);background:color-mix(in srgb,var(--c) 14%,var(--bg2))}.ck-oy.yok{opacity:.5}.ck-oy.ben .nm{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px}
.ck-msg{min-height:19px;text-align:center;font-weight:800;font-size:13.5px;color:var(--ink-soft)}.ck-msg b{color:var(--ink)}
.ck-alt{display:flex;gap:6px}.ck-alt button{flex:1;padding:9px 4px;border-radius:11px;background:var(--bg2);font-weight:800;font-size:13px;color:var(--ink)}
.ck-son{position:absolute;inset:0;z-index:40;display:grid;place-items:center;background:color-mix(in srgb,var(--card) 78%,transparent);border-radius:14px;animation:ckS .3s .4s both}@keyframes ckS{from{opacity:0}}
.ck-son>div{display:flex;flex-direction:column;gap:9px;text-align:center;padding:16px;background:var(--card);border-radius:18px;box-shadow:0 12px 40px rgba(0,0,0,.3);width:min(350px,92%);box-sizing:border-box}.ck-son h3{font-size:22px}
.ck-son ol{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:4px}.ck-son li{display:flex;justify-content:space-between;gap:8px;padding:6px 10px;border-radius:10px;background:var(--bg2);font-weight:800;font-size:14px}
.ck-tekrar{display:flex;gap:6px;align-items:center}.ck-tekrar button{flex:1;padding:9px 0;border-radius:11px;background:var(--accent-soft);color:var(--accent-ink);font-weight:900;font-size:15px}.ck-tekrar span{font-weight:800;font-size:13px;min-width:64px;text-align:center}
`;
const RENK = ['#e4728f', '#5c9fe0', '#e0b02c', '#4fb37a'];
function kur(root, api, o) {
  const M = o.motor, enAz = o.tek ? 0 : 1;
  if (!document.getElementById('ck-css')) { const s = document.createElement('style'); s.id = 'ck-css'; s.textContent = CSS; document.head.appendChild(s); }
  if (o.css && !document.getElementById(o.id + '-css')) { const s = document.createElement('style'); s.id = o.id + '-css'; s.textContent = o.css; document.head.appendChild(s); }
  root.innerHTML = ''; root.classList.add('ck-mount');
  const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
  let D = Object.assign({ v: 1, mac: 0, kaz: 0, ag: 0, o: '', sev: 1, rakip: o.tek ? 0 : 2 }, (api.loadState && api.loadState()) || {});
  if (D.rakip < enAz) D.rakip = enAz;
  const kaydet = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
  const kok = E('div', { class: 'ck' }); kok.style.setProperty('--ck-renk', o.renk || ''); root.append(kok);
  let S = null, ben = 0, mod = 'yz', oda = null, odaBirak = null, lobi = null, sohbetK = null, izle = false, canli = true, surT = 0, mesajT = 0, sayilan = '', yerelSur = 0, sonMetin = '', bekleyen = 0, yazSira = Promise.resolve(), tekrar = null, kilit = false, paylasMetin = '';
  const q = s => kok.querySelector(s), kopya = s => JSON.parse(JSON.stringify(s));
  const koltuklar = () => oda ? oda.koltuklar() : null;
  const n = () => S ? S.m.bot.length : 0;
  const kopuk = p => { const K = koltuklar(); return !!(K && (!K[p] || !K[p].var)); };
  const botMu = p => !!(S && S.m.bot[p]);
  const ADB = ['Bilgisayar', 'Mavi', 'Sarı', 'Yeşil'];
  const ad = p => { if (mod === 'yz') return p === ben ? 'Sen' : (n() === 2 ? 'Bilgisayar' : ADB[p] || 'Bilgisayar'); if (botMu(p)) return 'Bilgisayar'; const K = koltuklar(); return K && K[p] ? K[p].n : 'Oyuncu ' + (p + 1); };
  const renk = p => o.oyRenk ? o.oyRenk(p, S) : RENK[p % 4];
  function mesaj(m, sure) { const x = q('#ck-msg'); if (!x) return; x.innerHTML = m; clearTimeout(mesajT); if (sure !== 0) mesajT = setTimeout(() => { mesajT = 0; const y = q('#ck-msg'); if (y) y.innerHTML = durumYazi(); }, sure || 2600); }
  function durumYazi() { if (!S || o.durumGizle) return ''; if (M.bitti(S)) return ''; const p = M.sira(S); if (izle) return `Sıra: <b>${esc(ad(p))}</b>`; return p === ben ? (o.sende ? o.sende(S) : 'Sıra sende.') : `<b>${esc(ad(p))}</b> oynuyor…`; }
  const meta = (Y, bot, ilk) => { Y.m = Object.assign({ tur: 1, mac: bot.map(() => 0), i: 0, hl: [], ilk: ilk || 0, bot }, Y.m || {}); if (!Y.m.s0) { const z = kopya(Y); delete z.m; Y.m.s0 = z; } return Y; };
  /* ---------- menü ---------- */
  function menu() {
    temizle(); let eski = null; try { eski = D.o ? JSON.parse(D.o) : null; } catch (e) { } const var_ = eski && eski.S && !M.bitti(eski.S);
    const sec = (k, A) => A.map(([v, t]) => `<button data-s="${k}" data-v="${v}" class="${D[k] === v ? 'ak' : ''}">${t}</button>`).join('');
    const rk = [[0, 'Yalnız'], [1, '1'], [2, '2'], [3, '3']].slice(enAz);
    kok.innerHTML = `<div class="ck-menu"><h3>${o.emoji} ${esc(o.baslik)}</h3><p>${o.giris || ''}</p>
      ${var_ ? '<button class="ck-b ana" data-a="devam">▶ Yarım kalan oyuna devam</button>' : ''}
      <div class="ck-sec"><span>Rakip</span>${sec('rakip', rk)}</div>
      <div class="ck-sec"><span>Zorluk</span>${sec('sev', [[0, 'Kolay'], [1, 'Orta'], [2, 'Zor']])}</div>
      <button class="ck-b ${var_ ? '' : 'ana'}" data-a="yz">${D.rakip ? '🤖 Bilgisayara karşı' : '▶ Oyna'}</button><button class="ck-b" data-a="ag">🌐 Çevrimiçi (2–4 kişi)</button><button class="ck-b" data-a="nasil">❓ Nasıl oynanır</button>
      ${D.mac ? `<p style="text-align:center">${D.mac} oyun · ${D.kaz} galibiyet${D.ag ? ' · çevrimiçi ' + D.ag + ' galibiyet' : ''}</p>` : ''}</div>`;
    if (new URLSearchParams(location.search).get('masa') && new RegExp('#o/' + o.id + '\\b').test(location.hash) && !menu._bir) { menu._bir = true; agLobi(); }
  }
  function nasil() { kok.innerHTML = `<div class="ck-menu"><h3>Nasıl oynanır</h3>${o.nasil}${o.kural ? `<a class="ck-b" href="${o.kural}">📖 Ayrıntılı kurallar</a>` : ''}<button class="ck-b ana" data-a="menu">Tamam</button></div>`; }
  function agLobi() {
    temizle(); if (!window.Masa) { kok.innerHTML = '<div class="ck-menu"><p>Çevrimiçi bölüm yüklenemedi.</p><button class="ck-b" data-a="menu">‹ Geri</button></div>'; return; }
    lobi = Masa.lobi(kok, { oyun: o.id, koltuk: Math.max(2, Math.min(4, D.ak || 4)), koltukSec: [2, 4], enAz: 2, botlu: true, baslik: o.baslik, onGeri: menu, onIzle: x => { lobi = null; agBasla(x); },
      baslat: x => { const K = x.koltuklar(); return x.baslat(meta(M.yeni({ n: K.length, ilk: 0 }), K.map(k => !k), 0)); }, onOda: x => { lobi = null; agBasla(x); } });
  }
  /* ---------- ekran ---------- */
  function ekran() {
    kok.innerHTML = `<div class="ck-oyl" id="ck-oyl"></div><div id="ck-alan"></div><div class="ck-msg" id="ck-msg"></div>
      <div class="ck-alt"><button data-a="cik" style="flex:none;width:44px">‹</button>${o.butonlar || ''}</div>`;
  }
  function barCiz() {
    if (!S || !q('#ck-oyl')) return; const p = M.sira(S), b = M.bitti(S), sk = S.m.mac, top = sk.reduce((a, x) => a + x, 0);
    q('#ck-oyl').innerHTML = S.m.bot.map((_, x) => `<div class="ck-oy${!b && p === x ? ' sira' : ''}${mod === 'ag' && !botMu(x) && kopuk(x) ? ' yok' : ''}${x === ben && !izle ? ' ben' : ''}" style="--c:${renk(x)}" data-p="${x}">
      <span class="nm"><i style="background:${renk(x)}"></i>${(mod === 'yz' && x !== ben) || botMu(x) ? '🤖' : ''}${esc(ad(x))}</span>${o.ek ? `<small>${o.ek(S, x)}</small>` : ''}${top ? `<small>🏆 ${sk[x]}</small>` : ''}</div>`).join('');
  }
  function ciz(onceki) {
    if (!S || !q('#ck-alan')) return; barCiz(); const p = M.sira(S), b = M.bitti(S);
    const c = { ben, sira: p, n: n(), oynayabilir: !b && !izle && !tekrar && p === ben && !kilit, hamle, ad, renk, onceki, izle: izle || !!tekrar, mod, mesaj, S };
    const m = q('#ck-msg'); if (m && !mesajT) m.innerHTML = durumYazi();
    o.ciz(q('#ck-alan'), S, c);
  }
  function hamle(h) {
    if (!S || M.bitti(S) || izle || tekrar || M.sira(S) !== ben || kilit) return false;
    const Y = kopya(S); if (!M.uygula(Y, ben, h)) return false; Y.m.hl.push([ben, h]); Y.m.i++; uygula(Y); return true;
  }
  function uygula(Y) { const onceki = S; S = Y; clearTimeout(mesajT); mesajT = 0; if (mod === 'ag') gonder(); else yerelKaydet(); ciz(onceki); if (M.bitti(S)) bitis(); else surucu(); }
  function yonetici() { return mod === 'yz' || (oda && !izle && oda.yonetici()); }
  function surucu() {
    clearTimeout(surT); if (izle || tekrar || !S || M.bitti(S) || !canli) return; const p = M.sira(S); let sure;
    if (p === ben && !(mod === 'yz' && botMu(p))) return;
    if (!yonetici()) return;
    const son = S.m.hl[S.m.hl.length - 1];
    if (mod === 'yz' || botMu(p)) sure = o.botBekle ? o.botBekle(S, son) : 750;
    else { const K = koltuklar(); sure = !K[p] || !K[p].var ? 15000 : 90000; }
    const i0 = S.m.i; surT = setTimeout(() => { if (!S || M.bitti(S) || S.m.i !== i0 || M.sira(S) !== p) return; const Y = kopya(S), h = M.bot(Y, p, mod === 'yz' ? D.sev : 1); if (h == null || !M.uygula(Y, p, h)) return; Y.m.hl.push([p, h]); Y.m.i++; uygula(Y); }, sure);
  }
  function bitis() {
    clearTimeout(surT); const b = M.bitti(S), kaz = b.k === ben, anahtar = mod + ':' + S.m.tur + ':' + (oda ? oda.kod : '');
    if (sayilan !== anahtar) { sayilan = anahtar;
      if (!izle) { if (mod === 'yz') { D.mac++; if (kaz && n() > 1) { D.kaz++; api.submitScore(D.kaz); } kaydet(); yerelKaydet(); } else if (kaz) { D.ag++; kaydet(); } }
      if (mod === 'ag' && oda && !izle) { if (window.Masa && Masa.sonuc) Masa.sonuc(oda, kaz ? 1 : 0, 'g' + S.m.tur); if (yonetici()) oda.bitir(); }
      if (!izle) { ses(kaz ? 'win' : 'lose'); if (kaz) { try { window.FX && FX.confetti && FX.confetti(); } catch (e) { } } try { window.Progress && Progress.olay(o.id + '_bitti'); } catch (e) { } }
      if (o.bitince && !izle) try { o.bitince(S, ben, mod, b); } catch (e) { } }
    const mac = S.m.mac.slice(); if (b.k >= 0) mac[b.k]++;
    const bas = n() === 1 ? (o.tekBaslik ? o.tekBaslik(S, b) : 'Oyun bitti') : izle ? `${esc(ad(b.k))} kazandı` : kaz ? '🏆 Kazandın!' : b.k < 0 ? 'Berabere' : `${esc(ad(b.k))} kazandı`;
    paylasMetin = o.paylas ? o.paylas(S, { ben, ad, b }) : `${o.baslik}: ${kaz ? 'kazandım! 🏆' : 'bu sefer olmadı, rövanş lazım.'}\nerdevelop.com/oyunlar/#o/${o.id}`;
    const sira = b.sira || S.m.bot.map((_, x) => x).sort((a, c) => (c === b.k) - (a === b.k));
    const e = q('.ck-son'); if (e) e.remove(); const s = E('div', { class: 'ck-son' });
    s.innerHTML = `<div><h3>${bas}</h3>${b.neden ? `<p>${b.neden}</p>` : ''}<ol>${sira.map((x, i) => `<li><span><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${renk(x)}"></i> ${i + 1}. ${esc(ad(x))}</span><span>${b.puan ? b.puan[x] + ' puan · ' : ''}🏆 ${mac[x]}</span></li>`).join('')}</ol>
      ${izle ? '' : '<button class="ck-b ana" data-a="yine">🔁 Yeniden oyna</button>'}<button class="ck-b" data-a="tekrar">🎬 Oyunu yeniden izle</button><div style="display:flex;gap:8px"><button class="ck-b" style="flex:1" data-a="paylas">Paylaş</button><button class="ck-b" style="flex:1" data-a="menu">Menü</button></div></div>`;
    kok.append(s);
  }
  /* ---------- yeniden izleme ---------- */
  function tekrarBasla() {
    const e = q('.ck-son'); if (e) e.remove(); const son = S, A = son.m.hl, ilk = Object.assign(kopya(son.m.s0), { m: Object.assign(kopya(son.m), { hl: [], i: 0 }) });
    const kare = [ilk]; for (const [p, h] of A) { const Y = kopya(kare[kare.length - 1]); M.uygula(Y, p, h); kare.push(Y); }
    tekrar = { kare, k: 0, son, oynat: 0 }; q('.ck-alt').insertAdjacentHTML('beforebegin', `<div class="ck-tekrar" id="ck-tk"><button data-t="bas">⏮</button><button data-t="geri">◀</button><span id="ck-tks"></span><button data-t="ileri">▶</button><button data-t="oynat">⏯</button><button data-t="kapat">✕</button></div>`);
    tekrarGit(0);
  }
  function tekrarGit(k) { if (!tekrar) return; const nn = tekrar.kare.length - 1; k = Math.max(0, Math.min(nn, k)); const onceki = k === tekrar.k + 1 ? tekrar.kare[tekrar.k] : null; tekrar.k = k; S = tekrar.kare[k]; ciz(onceki); q('#ck-tks').textContent = `${k}/${nn}`; }
  function tekrarKapat() { if (!tekrar) return; clearInterval(tekrar.oynat); S = tekrar.son; tekrar = null; const t = q('#ck-tk'); if (t) t.remove(); ciz(); bitis(); }
  /* ---------- kayıt / ağ ---------- */
  function yerelKaydet() { if (mod !== 'yz' || !S || tekrar) return; D.o = M.bitti(S) ? '' : JSON.stringify({ S }); kaydet(); }
  function gonder() {
    if (!oda || !S) return; const m = S, b = yerelSur; yerelSur = b + 1; sonMetin = JSON.stringify(m); bekleyen++;
    yazSira = yazSira.then(() => oda.yaz(m, b).catch(() => false)).then(tamam => { bekleyen--; if (bekleyen) return; const d = oda.durum(); if (d && (!tamam || oda.surum() >= yerelSur)) al(d); });
  }
  function al(d) {
    const metin = (oda.veri && oda.veri.g && oda.veri.g.s) || ''; yerelSur = oda.surum(); if (metin === sonMetin && S) return; sonMetin = metin;
    const onceki = S; S = d; if (onceki && S.m.tur !== onceki.m.tur) { const e = q('.ck-son'); if (e) e.remove(); }
    if (onceki && S.m.i !== onceki.m.i && S.m.tur === onceki.m.tur && o.sesAl) o.sesAl(onceki, S, ses); else if (onceki && S.m.i !== onceki.m.i) ses('tap');
    clearTimeout(mesajT); mesajT = 0; ciz(onceki && S.m.tur === onceki.m.tur ? onceki : null); if (M.bitti(S)) { if (!q('.ck-son')) bitis(); } else surucu();
  }
  function yzBasla(eski) {
    temizle(); izle = false; mod = 'yz'; ben = 0; const nn = 1 + D.rakip;
    S = eski && eski.S ? eski.S : meta(M.yeni({ n: nn, ilk: 0 }), Array.from({ length: nn }, (_, p) => p > 0), 0);
    ekran(); ciz(); yerelKaydet(); if (M.bitti(S)) bitis(); else surucu();
  }
  function agBasla(x) {
    temizle(); izle = !!x.izleyici; mod = 'ag'; oda = x; ben = Math.max(0, x.ben); S = null; yerelSur = 0; sonMetin = ''; bekleyen = 0; ekran(); if (izle) kok.classList.add('ms-izliyor');
    sohbetK = window.Masa && Masa.sohbet ? Masa.sohbet(x, { yer: q('.ck-alt'), sonra: q('[data-a=cik]'), koltuk: p => q(`.ck-oy[data-p="${p}"]`) }) : null;
    odaBirak = oda.dinle(v => { if (!v) { mesaj('Oda kapandı.', 60000); return; } const d = oda.durum(); if (!d) return; ben = Math.max(0, oda.ben); if (!bekleyen) al(d); if (S && !M.bitti(S)) { barCiz(); surucu(); } });
  }
  function temizle() { if (tekrar) { clearInterval(tekrar.oynat); tekrar = null; } if (sohbetK) { sohbetK.kapat(); sohbetK = null; } clearTimeout(surT); clearTimeout(mesajT); mesajT = 0; kok.classList.remove('ms-izliyor'); if (lobi) { const x = lobi.kapat(); lobi = null; if (x) x.ayril(); } if (odaBirak) odaBirak(); odaBirak = null; if (oda) { oda.ayril(); oda = null; } }
  kok.addEventListener('click', e => {
    const sb = e.target.closest('[data-s]'); if (sb && !sb.closest('#ck-alan')) { D[sb.dataset.s] = +sb.dataset.v; kaydet(); ses('click'); return menu(); }
    const b = e.target.closest('button'); if (!b || b.closest('.ms') || b.closest('#ck-alan')) return; const a = b.dataset.a, t = b.dataset.t;
    if (t) { if (!tekrar) return; clearInterval(tekrar.oynat); if (t === 'bas') tekrarGit(0); else if (t === 'geri') tekrarGit(tekrar.k - 1); else if (t === 'ileri') tekrarGit(tekrar.k + 1); else if (t === 'kapat') tekrarKapat();
      else if (t === 'oynat') { if (tekrar.k >= tekrar.kare.length - 1) tekrarGit(0); tekrar.oynat = setInterval(() => { if (!tekrar || tekrar.k >= tekrar.kare.length - 1) return clearInterval(tekrar && tekrar.oynat); tekrarGit(tekrar.k + 1); }, 650); } return; }
    if (a === 'yz') yzBasla(null); else if (a === 'devam') { try { yzBasla(JSON.parse(D.o)); } catch (x) { menu(); } }
    else if (a === 'ag') agLobi(); else if (a === 'nasil') nasil(); else if (a === 'menu') { yerelKaydet(); S = null; menu(); }
    else if (a === 'tekrar') tekrarBasla();
    else if (a === 'paylas') { try { navigator.share ? navigator.share({ text: paylasMetin }) : navigator.clipboard.writeText(paylasMetin); api.toast && api.toast('Sonuç kopyalandı'); } catch (x) { } }
    else if (a === 'cik') { if (mod === 'ag' && S && !M.bitti(S) && !b.dataset.emin) { b.dataset.emin = 1; mesaj('Çıkarsan masadan kalkmış olursun. Çıkmak için ‹’ye yeniden bas.', 3000); setTimeout(() => { delete b.dataset.emin; }, 3000); return; } yerelKaydet(); S = null; menu(); }
    else if (a === 'yine') { const mac = S.m.mac.slice(), bt = M.bitti(S); if (bt.k >= 0) mac[bt.k]++; const nn = n(), ilk = ((S.m.ilk || 0) + 1) % nn, y = meta(M.yeni({ n: nn, ilk }), S.m.bot.slice(), ilk); y.m.mac = mac; y.m.tur = S.m.tur + 1; const e2 = q('.ck-son'); if (e2) e2.remove();
      if (mod === 'ag') { S = null; sonMetin = ''; oda.yeniden(y); } else { S = y; ciz(); yerelKaydet(); surucu(); } }
    else if (o.tikla) o.tikla(a, { S, ben, hamle, mesaj }); });
  api.onCleanup(() => { canli = false; yerelKaydet(); temizle(); root.classList.remove('ck-mount'); });
  menu();
  return { paylas: () => paylasMetin, S: () => S, ben: () => ben, hamle, set: Y => { S = Y; ciz(); surucu(); }, kilitle: v => { kilit = v; }, ciz: () => ciz() };
}
window.Coklu = { kur };
})();
