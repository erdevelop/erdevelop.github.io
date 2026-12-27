/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Ana ekranda iş sırası (17.104)
   Erdal iş sırasını ana ekrana istedi; seçtiği düzen "A + Başlat önerisi": sol sütundaki düğmeler sağa (Arena'nın altına) geçti,
   solda tek ⏳ düğmesi durur (rozet: boştaki iş sayısı). Dokununca 5 iş halkası açılır (İnşaat, Araştırma, Teçhizat, Eğitim, Sefer):
   halka ilerlemeyi, altındaki yazı kalan süreyi ya da "Boşta"yı gösterir. Bir halkaya dokununca yanında kart açılır: sıradaki işler,
   boş yer varsa önerilen iş ve tek dokunuşla "Başlat", bir de o bölüme "Git". Açık/kapalı kAyar.hudIs'te saklanır.
   Veri ek.js'teki iş sırasıyla aynı kaynaktan (S.up, S.tr, S.sefer, kkIsBos). Yalnızca tanımlar; hudIsInit icerikInit içinden çağrılır. */

const HIS_KAT = [
  ['insa', 't-b', 'İnşaat', 'Building', '🔨'],
  ['aras', 't-r', 'Araştırma', 'Research', '📜'],
  ['tecz', 't-e', 'Teçhizat', 'Equipment', '🛡️'],
  ['egit', 't-k', 'Eğitim', 'Training', '⚔️'],
  ['sefer', 't-s', 'Sefer', 'March', '🗺️']
];
var hisSec = null, hisToplam = {};

function hisAcik() { try { return !!(kAyar && kAyar.hudIs); } catch (e) { return false; } }
// bir binanın (araştırma/teçhizat dahil) bu seviyedeki tahmini süresi (upgrade ile aynı formül)
function hisSure(k) {
  try { const l = S.lv[k] || 0; return kkIsSn(k, l); } catch (e) { return 0; }
}
// işin toplam süresi: ilk görüldüğünde tahmin edilir, sonra sabit kalır (halkadaki ilerleme için)
function hisTop(an, kalan, tah) {
  if (!hisToplam[an]) hisToplam[an] = Math.max(kalan, tah || kalan);
  return hisToplam[an];
}
function hisVeri() {
  const now = Date.now(), G = { insa: [], aras: [], tecz: [], egit: [], sefer: [] };
  try {
    if (typeof ORDER !== 'undefined') for (const k of ORDER) {
      if (!S.up[k]) continue; const l = S.lv[k] || 0, q = (S.upq && S.upq[k]) || 0, kal = Math.max(0, (S.up[k] - now) / 1000);
      G[kkIsKat(k)].push({ t: S.up[k], kal: kal, p: 1 - kal / hisTop(k + ':' + S.up[k], kal, hisSure(k)), h: kkT(D[k].n) + kkL(' → Sv ', ' → Lv ') + (l + 1) + (q ? kkL(' (+' + q + ' sırada)', ' (+' + q + ' queued)') : '') });
    }
    // Gök Kalesi'ndeki inşaat (ikincisehir.js)
    if (typeof ise === 'function' && ise() && ise().is && !ise().dur) { const J = ise().is, kal = Math.max(0, J.T - J.p); G.insa.push({ t: now + kal * 1000, kal: kal, p: J.p / J.T, h: '☁️ ' + iseAd(J.k) + kkL(' → Sv ', ' → Lv ') + (iseLv(J.k) + 1) }); }
    for (const k in (S.tr || {})) {
      const t = S.tr[k]; if (!t || !t.n) continue; const u = U[k] || (typeof SC !== 'undefined' ? SC : { n: k });
      let ut = 0; try { ut = utime(k); } catch (e) { }
      const kal = Math.max(0, (t.e - now) / 1000);
      G.egit.push({ t: t.e, kal: kal + Math.max(0, t.n - 1) * ut, p: ut ? 1 - kal / ut : 0, h: fmt(t.n) + ' ' + kkT(u.n) });
    }
    (S.sefer || []).forEach(function (m) {
      if (!m || !m.t1) return; let ad = ''; try { ad = typeof seferAd === 'function' ? seferAd(m) : ''; } catch (e) { }
      const kal = Math.max(0, (m.t1 - now) / 1000), d = m.t0 ? Math.max(1, m.t1 - m.t0) / 1000 : kal;
      G.sefer.push({ id: m.id, t: m.t1, kal: kal, p: d ? 1 - kal / d : 0, h: (ad || kkL('Sefer', 'March')) + (m.ph === 'go' ? kkL(' · varış', ' · arrival') : kkL(' · dönüş', ' · return')) });
    });
  } catch (e) { }
  for (const c in G) G[c].sort(function (a, b) { return a.t - b.t; });
  let B = {}; try { B = kkIsBos(); } catch (e) { }
  return { G: G, B: B };
}
// boştaki sıra için önerilen iş: en kısa süren, parası yeten ve kilidi açık olan
function hisOneri(kat) {
  try {
    if (kat === 'insa' || kat === 'aras' || kat === 'tecz') {
      let L = [];
      for (const k of ORDER) {
        if (S.up[k]) continue;
        const ik = kkInsKat(k), uy = kat === 'insa' ? (ik === 'insa' || ik === 'ask') : ik === kat; if (!uy) continue;
        if (typeof kkSlotDolu === 'function' && kkSlotDolu(k)) continue;
        if (k === 'main' && typeof kkAnaKapi === 'function' && kkAnaKapi()) continue;
        const bt = $('bt-' + k), c = $('c-' + k); if (!bt || bt.disabled || bt.hidden || (c && c.classList.contains('hide'))) continue;
        if (typeof kkSinirda === 'function' && kkSinirda(k)) continue;
        if (D[k].lock && stg(S.lv) < D[k].lock) continue; if (D[k].req && !S.lv[D[k].req]) continue;
        const cs = cost(k, S.lv[k] || 0); if (S.w < cs.w || S.s < cs.s || S.g < cs.g || S.i < cs.i) continue;
        L.push({ k: k, s: hisSure(k) });
      }
      L.sort(function (a, b) { return a.s - b.s; });
      if (!L.length) return null;
      const k = L[0].k;
      return { tur: 'bina', k: k, ad: kkT(D[k].n) + kkL(' → Sv ', ' → Lv ') + ((S.lv[k] || 0) + 1), sure: L[0].s };
    }
    if (kat === 'egit') {
      for (const k in U) {
        if ((S.lv[k] || 0) < 1 || (S.tr[k] && S.tr[k].n > 0)) continue;
        if (typeof kyAskBos === 'function' && kyAskBos(k) < 1) continue;
        let t = typeof kdmSecT === 'function' ? kdmSecT(k) : 0, n = egitMaks(k, t); if (!(n > 0) && t > 0) { t = 0; n = egitMaks(k); } if (!(n > 0)) continue; // 17.120: Ordu'daki adet düğmesi (varsayılan 1) değil, kışladaki boş yer kadar
        let ut = 0; try { ut = utime(k); } catch (e) { }
        return { tur: 'egit', k: k, n: n, t: t, ad: kkT(U[k].n) + (t > 0 ? ' K' + (t + 1) : '') + ' ×' + fmt(n), sure: ut * n };
      }
    }
  } catch (e) { }
  return null;
}
function hisBaslat(kat) {
  const o = hisOneri(kat); if (!o) return;
  try { sfx('tap'); } catch (e) { }
  try {
    if (o.tur === 'bina') { const bt = $('bt-' + o.k); if (bt && !bt.disabled) bt.click(); }
    else if (o.tur === 'egit') train(o.k, o.n, o.t);
  } catch (e) { }
  setTimeout(function () {
    const ok = o.tur === 'bina' ? !!S.up[o.k] : !!(S.tr[o.k] && S.tr[o.k].n > 0);
    try { toast(ok ? '▶ ' + o.ad : kkL('Başlatılamadı', 'Could not start')); } catch (e) { }
    hisCiz(true);
  }, 60);
}
function hisSeferOdak(id) {
  hisSec = null;
  const m = (S.sefer || []).find(function (x) { return String(x.id) === String(id); });
  if (!m || typeof kkSeferOdak !== 'function') { try { mapAc(); } catch (e) { } return; }
  kkSeferOdak(m.id);
  window.selKind = 'sefer'; window.selSefer = m.id;
  try { render(); } catch (e) { }
}
function hisGit(kat) {
  try { sfx('tap'); } catch (e) { }
  hisSec = null;
  if (kat === 'sefer' && typeof mapAc === 'function') {
    // 17.327: Erdal "haritayı açıp giden askeri odaklasa iyi olur": yolda ordu varsa haritadaki seferler listesi gibi ona kayar, kartını açar
    let L = []; try { L = hisVeri().G.sefer; } catch (e) { }
    if (L.length) { hisSeferOdak(L[0].id); hisCiz(true); return; }
    mapAc(); hisCiz(true); return;
  }
  let bo = null; try { bo = kkIsBos()[kat]; } catch (e) { }
  const T0 = { insa: 'b', aras: 'r', tecz: 'e', egit: 'o', sefer: 's' };
  let t = T0[kat];
  const el = bo && document.querySelector(bo.git), pn = el && el.closest('.pane'); if (pn) t = pn.id.slice(2);
  try { hudSekme(t); } catch (e) { }
  if (bo) setTimeout(function () { try { kkIsGit(bo.git); } catch (e) { } }, 150);
  hisCiz(true);
}
function hisKart(kat, V) {
  const c = HIS_KAT.find(function (x) { return x[0] === kat; }), L = V.G[kat], bo = V.B[kat], bos = bo ? bo.n : 0;
  let h = '<div class="hisKb"><b>' + c[4] + ' ' + kkL(c[2], c[3]) + '</b><small>' + L.length + kkL(' iş', ' jobs') + (bos ? ' · <em>' + bos + kkL(' boş', ' idle') + '</em>' : '') + '</small></div>';
  if (L.length) {
    const sf = kat === 'sefer', ac = function (r, ek) { return sf && r.id != null ? '<button type="button" class="hisKs hisSf' + ek + '" data-hisod="' + kkEsc(String(r.id)) + '">' : '<div class="hisKs' + ek + '">'; }, kp = sf ? '</button>' : '</div>';
    h += ac(L[0], '') + '<span>' + kkEsc(L[0].h) + '</span><b>' + tm(L[0].kal) + '</b>' + kp + '<div class="hisBar"><i style="width:' + Math.round(Math.max(0, Math.min(1, L[0].p)) * 100) + '%"></i></div>';
    L.slice(1, 5).forEach(function (r) { h += ac(r, ' hisKn') + '<span>' + kkEsc(r.h) + '</span><b>' + tm(r.kal) + '</b>' + kp; });
    if (L.length > 5) h += '<div class="hisKs hisKn"><span>+' + (L.length - 5) + '</span></div>';
  }
  let dg = '';
  if (bos > 0) {
    const o = hisOneri(kat);
    if (o) { h += '<div class="hisOn">' + kkL('Önerilen', 'Suggested') + ': <b>' + kkEsc(o.ad) + '</b>' + (o.sure ? ' · ' + tm(o.sure) : '') + '</div>'; dg += '<button type="button" class="hisBt" data-hisb="' + kat + '">▶ ' + kkL('Başlat', 'Start') + '</button>'; }
    else if (kat === 'sefer') h += '<div class="hisOn">' + kkL('Haritadan bir hedef seç.', 'Pick a target on the map.') + '</div>';
    else h += '<div class="hisOn hisYok">' + kkL('Şu an başlatılabilecek iş yok (kaynak ya da yer yetmiyor).', 'Nothing can be started right now (not enough resources or room).') + '</div>';
  }
  dg += '<button type="button" class="hisBt k" data-hisg="' + kat + '">' + (kat === 'sefer' ? (L.length ? kkL('Orduya git', 'Go to army') : kkL('Harita', 'Map')) : kkL(c[2], c[3])) + ' ›</button>';
  return h + '<div class="hisBtr">' + dg + '</div>';
}
function hisCiz(zorla) {
  const w = document.getElementById('hudIs'); if (!w) return;
  if (!document.documentElement.classList.contains('hudOn')) { if (hisSec) { hisSec = null; } return; }
  const V = hisVeri(), K = HIS_KAT.filter(function (c) { return V.G[c[0]].length || V.B[c[0]]; });
  w.classList.toggle('hide', !K.length);
  if (!K.length) return;
  const ac = hisAcik(); let nb = 0, ni = 0; const dz = {};
  K.forEach(function (c) { if (V.B[c[0]] && V.B[c[0]].n > 0) nb++; ni += V.G[c[0]].length; });
  let h;
  if (!ac) {
    h = '<button type="button" class="hudD hisAna' + (nb ? ' hisBos' : '') + '" data-hisa="1"><span class="hudC"><b>⏳</b>' + (nb ? '<i class="hudN hisNy">' + nb + '</i>' : '') + '</span><span class="hudL">' + kkL('İş sırası', 'Work queue') + '</span><span class="hudL hisAlt">' + ni + kkL(' iş', ' jobs') + (nb ? ' · ' + nb + kkL(' boşta', ' idle') : '') + '</span></button>';
  } else {
    h = '<button type="button" class="hudD hisKapa" data-hisa="1" aria-label="' + kkL('İş sırasını kapat', 'Close work queue') + '"><span class="hudC"><b>⏳</b></span><span class="hudL">‹ ' + kkL('kapat', 'close') + '</span></button>';
    K.forEach(function (c) {
      const L = V.G[c[0]], bo = V.B[c[0]], bos = !!(bo && bo.n > 0), p = L.length ? Math.max(0, Math.min(1, L[0].p)) : 0;
      const yz = L.length ? tm(L[0].kal) : bos ? kkL('Boşta', 'Idle') : '—';
      dz[c[0]] = { yz: yz, p: p.toFixed(3), a: kkL(c[2], c[3]) + ': ' + yz };
      h += '<button type="button" class="hudD hisS' + (bos ? ' hisBos' : '') + (hisSec === c[0] ? ' hisSec' : '') + '" data-hiss="' + c[0] + '" aria-label="\u0001' + c[0] + '"><span class="hisR" style="--p:\u0002' + c[0] + '"><span class="hudC"><img src="kucuk-krallik/ikon/' + c[1] + '.webp" alt="">' + (L.length > 1 ? '<i class="hudN hisNy">' + L.length + '</i>' : '') + '</span></span><span class="hudL' + (bos && !L.length ? ' hisG' : '') + '">\u0003' + c[0] + '</span></button>';
    });
  }
  // 17.112: Erdal iPhone'da sol düğmelerin titrediğini söyledi: süre yazısı her saniye değişince bütün düğmeler (resimler, nabız animasyonu)
  // baştan çiziliyordu. Artık iskelet (h, süre/oran yer tutucuyla) değişmedikçe yalnız yazı, oran ve aria-label yerinde güncellenir.
  if (zorla || w._h !== h) {
    w._h = h;
    w.innerHTML = h.replace(/\u0001(\w+)/g, function (m, k) { return kkEsc(dz[k].a); }).replace(/\u0002(\w+)/g, function (m, k) { return dz[k].p; }).replace(/\u0003(\w+)/g, function (m, k) { return dz[k].yz; });
  } else {
    Object.keys(dz).forEach(function (k) {
      const b = w.querySelector('[data-hiss="' + k + '"]'); if (!b) return; const d = dz[k];
      if (b.getAttribute('aria-label') !== d.a) b.setAttribute('aria-label', d.a);
      const r = b.querySelector('.hisR'); if (r && r.style.getPropertyValue('--p') !== d.p) r.style.setProperty('--p', d.p);
      const l = b.querySelector(':scope>.hudL'); if (l && l.textContent !== d.yz) l.textContent = d.yz;
    });
  }
  // açık kart
  let k = document.getElementById('hudIsK');
  if (!ac || !hisSec || !K.some(function (c) { return c[0] === hisSec; })) { hisSec = null; if (k) k.classList.add('hide'); return; }
  if (!k) { k = document.createElement('div'); k.id = 'hudIsK'; k.className = 'hide'; document.getElementById('kkHud').appendChild(k); }
  const kh = hisKart(hisSec, V); if (zorla || k._h !== kh) { k._h = kh; k.innerHTML = kh; }
  k.classList.remove('hide');
  const s = w.querySelector('[data-hiss="' + hisSec + '"]'); if (s) {
    const r = s.getBoundingClientRect(), wr = w.getBoundingClientRect();
    const sol = Math.round(wr.right + 8), ust = Math.round(Math.max(8, Math.min(window.innerHeight - k.offsetHeight - 120, r.top - 4)));
    k.style.left = sol + 'px'; k.style.top = ust + 'px';
  }
}
function hudIsInit() {
  if (document.getElementById('hudIs') || !document.getElementById('kkHud')) return;
  const st = document.createElement('style'); st.id = 'kkHudIsCss';
  st.textContent =
    // 17.105: iş sırası ana ekranda; bölüm ekranlarındaki eski iş sırası kartı gizli
    'html.hudBol #kkIs{display:none!important}' +
    '#hudIs{left:max(10px,env(safe-area-inset-left,0px));top:calc(var(--hudPorAlt,128px) + 10px);bottom:calc(178px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;flex-wrap:wrap;align-content:flex-start;gap:7px 10px;--hs:46px}#hudIs.hide{display:none}' +
    '#hudIs .hisAna{--hs:54px}#hudIs .hisBos .hudC{border-color:#ffd666;box-shadow:0 0 0 2px #3b2a17,0 0 12px rgba(255,214,102,.8),inset 0 2px 4px rgba(255,255,255,.2)}' +
    '#hudIs .hudC>b{font-size:calc(var(--hs) * .5);line-height:1}#hudIs .hisAlt{font-size:9.5px;font-weight:700;opacity:.92;margin-top:-1px}' +
    '#hudIs .hisNy{background:#e0b23c;color:#2a1a06}#hudIs .hisKapa{--hs:34px}#hudIs .hisKapa .hudL{font-size:9.5px}' +
    '#hudIs .hisS{--hs:40px}#hudIs .hisR{--p:0;display:block;padding:3px;border-radius:50%;background:conic-gradient(#7fd36b calc(var(--p) * 1turn),rgba(255,255,255,.14) 0)}#hudIs .hisS .hudC{border-width:1.5px}' +
    '#hudIs .hisS .hudL{font-size:10.5px;font-variant-numeric:tabular-nums}#hudIs .hisG{color:#ffd666}#hudIs .hisBos.hisS .hudC{animation:hisNb 2.2s ease-out infinite}' +
    '#hudIs .hisSec .hisR{box-shadow:0 0 0 2.5px #fff}' +
    '@keyframes hisNb{0%{box-shadow:0 0 0 0 rgba(255,214,102,.75)}70%,100%{box-shadow:0 0 0 8px rgba(255,214,102,0)}}@media (prefers-reduced-motion:reduce){#hudIs .hisBos.hisS .hudC{animation:none}}' +
    '#hudIsK{position:fixed;z-index:62;width:min(250px,calc(100vw - 150px));box-sizing:border-box;padding:10px 12px;border-radius:14px;background:rgba(36,24,14,.95);border:1.5px solid #d9b25c;box-shadow:0 6px 20px rgba(0,0,0,.6);color:#f6ead0;font-size:12.5px;line-height:1.35}#hudIsK.hide{display:none}' +
    '#hudIsK .hisKb{display:flex;justify-content:space-between;align-items:baseline;gap:6px;margin-bottom:6px}#hudIsK .hisKb b{font:800 14px Cinzel,Georgia,serif;color:#f5d27a}#hudIsK .hisKb small{opacity:.85;white-space:nowrap}#hudIsK em{font-style:normal;color:#ffd666;font-weight:800}' +
    '#hudIsK .hisKs{display:flex;justify-content:space-between;gap:8px}#hudIsK button.hisSf{width:100%;font:inherit;color:inherit;background:none;border:0;padding:3px 0;margin:0;text-align:left;cursor:pointer;border-radius:6px}#hudIsK button.hisSf:active{background:rgba(255,215,120,.12)}#hudIsK button.hisSf span::before{content:"📍 "}#hudIsK .hisKs span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#hudIsK .hisKs b{font-variant-numeric:tabular-nums;white-space:nowrap}' +
    '#hudIsK .hisKn{padding:3px 0;border-top:1px solid rgba(217,178,92,.25);opacity:.88}#hudIsK .hisBar{height:6px;border-radius:3px;background:rgba(255,255,255,.15);overflow:hidden;margin:4px 0 6px}#hudIsK .hisBar i{display:block;height:100%;background:#7fd36b}' +
    '#hudIsK .hisOn{margin-top:6px;padding-top:6px;border-top:1px solid rgba(217,178,92,.35)}#hudIsK .hisYok{opacity:.8;font-size:12px}' +
    '#hudIsK .hisBtr{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}' +
    ':root #hudIsK .hisBt{all:unset;box-sizing:border-box;padding:6px 12px;min-height:32px;display:inline-flex;align-items:center;border-radius:10px;cursor:pointer;font:800 12.5px Nunito,system-ui,sans-serif;background:linear-gradient(#e3c46f,#b98a2a);color:#2a1a06}' +
    ':root #hudIsK .hisBt.k{background:#5a4330;color:#f6ead0;border:1px solid #d9b25c}:root #hudIsK .hisBt:active{transform:scale(.96)}' +
    '@media (max-height:560px){#hudIs{bottom:calc(84px + env(safe-area-inset-bottom,0px));--hs:40px;gap:5px 8px}#hudIs .hisAna{--hs:46px}#hudIs .hisS{--hs:34px}#hudIs .hisS .hudL{font-size:9.5px}}';
  document.head.appendChild(st);
  const w = document.createElement('div'); w.id = 'hudIs'; w.className = 'hudP hide';
  document.getElementById('kkHud').appendChild(w);
  w.addEventListener('click', function (e) {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
    try { sfx('tap'); } catch (x) { }
    if (b.dataset.hisa) { try { kAyar.hudIs = !hisAcik(); kSak(); } catch (x) { } hisSec = null; hisCiz(true); return; }
    if (b.dataset.hiss) { hisSec = hisSec === b.dataset.hiss ? null : b.dataset.hiss; hisCiz(true); }
  });
  document.getElementById('kkHud').addEventListener('click', function (e) {
    const b = e.target.closest('#hudIsK button'); if (!b) return; e.stopPropagation();
    if (b.dataset.hisod) { try { sfx('tap'); } catch (x) { } hisSeferOdak(b.dataset.hisod); hisCiz(true); } else if (b.dataset.hisb) hisBaslat(b.dataset.hisb); else if (b.dataset.hisg) hisGit(b.dataset.hisg);
  });
  // kartın dışına dokununca kart kapanır
  document.addEventListener('pointerdown', function (e) { if (!hisSec) return; if (e.target.closest && (e.target.closest('#hudIsK') || e.target.closest('#hudIs'))) return; hisSec = null; hisCiz(true); }, true);
  setInterval(hisCiz, 1000);
  hisCiz(true);
}
