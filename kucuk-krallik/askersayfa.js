/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Ordu › Askerler sayfası (17.374)
   Eski altı uzun kartın yerine tek kışla sahnesi:
   · Üstte asker şeridi: her türün portresi, sayısı, kışla doluluğu; dokununca sahneye o tür gelir.
   · Sahne: o askerin kışlasının iç mekân resmi önünde seçili kademenin askeri; saldırı, can, kime üstün / kime zayıf.
   · Kademe kutuları K1–K4: dokununca eğitilecek kademe seçilir (S.kdE, kademe.js); kilitliler kaç seviyede açılacağını yazar.
   · Adet: kaydırıcı, hazır adetler (#am-a, Q3.a) ve elle giriş (#am-n). Bedel, süre, Terfi ve tek Eğit düğmesi.
   Eğit düğmesi data-u, hızlandırma data-us taşır: tıklamayı oyunun #army dinleyicisi karşılar.
   Ana oyun betiğinden ÖNCE yüklenir; asCiz() renderMil'den (ordu.js) her çizimde çağrılır. */

const AS_YER = { inf: 'kisla', spear: 'mizrakci', arch: 'okcu', cav: 'ahir', cat: 'kusatma', mage: 'buyucu' };
let _asK = null;
function asAcik() { return Object.keys(U).filter(function (k) { return (S.lv[k] || 0) >= 1; }); }
function asSec(k) { const L = asAcik(); if (k && L.indexOf(k) >= 0) _asK = k; if (L.indexOf(_asK) < 0) _asK = L[0] || null; return _asK; }
function asYaz(id, h) { const e = $(id); if (e && e._h !== h) { e.innerHTML = h; e._h = h; } }
function asPor(k) { return 'kucuk-krallik/birim/' + k + '-k.webp'; }
function asTur(ad) { return Object.keys(U).find(function (k) { return U[k].n === ad; }); }
// sahnedeki asker tek başına kaç vurur / dayanır: bütün bonuslar, kademe ortalaması yerine seçili kademe
function asGuc(k, t) { const o = kdmCarpan(k) || 1, g = KDM_GUC[t]; return { s: AT[k] * buCarp(buSaldiri(k)) / o * g, c: HP[k] * buCarp(buCan(k)) / o * g }; }
function asEsles(k) {
  const im = function (ad) { const x = asTur(ad); return x ? '<img loading="lazy" src="' + asPor(x) + '" alt="' + kkEsc(kkT(ad)) + '" title="' + kkEsc(kkT(ad)) + '" decoding="async">' : ''; };
  const g = (U[k].g || []).map(im).join(''), z = (U[k].z || []).map(im).join('');
  if (k === 'cat') return '<span class="asE ar">🏰 ' + kkL('Sur yıkar', 'Breaks walls') + '</span>';
  return (g ? '<span class="asE ar">▲ <span>' + kkL('Üstün', 'Beats') + '</span> ' + g + '</span>' : '') + (z ? '<span class="asE ek">▼ <span>' + kkL('Zayıf', 'Weak to') + '</span> ' + z + '</span>' : '');
}
function asKur() {
  const a = $('army'); if (!a || $('asS')) return;
  a.innerHTML = '<div id="asOz"></div><div id="asSer" role="tablist"></div><article class="card" id="asS"><div id="asSah"><img loading="lazy" id="asBg" alt="" decoding="async"><div id="asUst"></div><img loading="lazy" id="asIm" alt="" decoding="async"><div id="asGu"></div><div id="asEs"></div></div>' +
    '<div id="asKd" role="radiogroup"></div><div id="asAd"><input type="range" id="asKay" min="1" max="1" value="1"></div><div id="asBe"></div><div class="btns" id="asBt"><button type="button" class="sm g" id="asTer"></button><button type="button" id="asEgt"></button></div><div id="asEg"></div></article>';
  const am = $('am-a'), og = $('ogBtn');
  if (am) $('asAd').appendChild(am);
  $('asKay').setAttribute('aria-label', kkL('Kaç asker', 'How many soldiers'));
  $('asKay').addEventListener('input', function (e) { Q3.a = Math.max(1, +e.target.value || 1); const n = $('am-n'); if (n) n.value = ''; asCiz(); });
  a.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('[data-asx],[data-ask],[data-asi],[data-asg]'); if (!b) return;
    e.stopImmediatePropagation();
    if (b.dataset.asx) { asSec(b.dataset.asx); try { sfx('tap'); } catch (x) { } }
    else if (b.dataset.ask != null) {
      const t = +b.dataset.ask, ok = kdmSecYaz(_asK, t); try { sfx('tap'); } catch (x) { }
      if (!ok) return toast('🔒 K' + (t + 1) + kkL(' için ' + D[_asK].n + ' Sv ' + KDM_ESIK[t] + ' gerekir', ' needs ' + kkT(D[_asK].n) + ' Lv ' + KDM_ESIK[t]));
    }
    else if (b.dataset.asi) return birimDetayAc(b.dataset.asi);
    else if (b.dataset.asg) return orduGenelAc();
    asCiz();
  }, true);
}
function asCiz() {
  asKur(); if (!$('asS')) return;
  const k = asSec(), var_ = !!k; $('asS').classList.toggle('hide', !var_); $('asSer').classList.toggle('hide', !var_); $('asOz').classList.toggle('hide', !var_); if (!var_) return;
  const u = U[k], now = Date.now(), h = need(), en = kdmAcikEn(k), t = kdmSecT(k), q = S.tr[k];
  // özet
  let top = 0; for (const x in U) top += S.ar[x] || 0; const tk = upk();
  asYaz('asOz', bilgiDugme('ordu') + '<span>🛡️ <b>' + fmt(top) + '</b></span><span><i class="ic f"></i>' + fmtR(tk.f) + '/' + kkL('sn', 's') + '</span><span><i class="ic a"></i>' + fmtR(tk.a) + '/' + kkL('sn', 's') + '</span><button type="button" class="mini" data-asg="1">' + kkL('Tüm ordu', 'Whole army') + ' ›</button>');
  // şerit
  asYaz('asSer', Object.keys(U).map(function (x) {
    if (!((S.lv[x] || 0) >= 1)) return '<span class="asT kil"><img loading="lazy" src="' + asPor(x) + '" alt="" decoding="async"><b>🔒</b><small>' + kkEsc(kkT(U[x].n)) + '</small></span>';
    const c = kyAskCap(x), n = kyAskSay(x), y = Math.min(100, Math.round(n / Math.max(1, c) * 100));
    return '<button type="button" role="tab" aria-selected="' + (x === k) + '" class="asT' + (x === k ? ' on' : '') + '" data-asx="' + x + '"><img loading="lazy" src="' + asPor(x) + '" alt="" decoding="async">' + (S.tr[x] ? '<em>🏋️</em>' : '') + '<b>' + fmt(S.ar[x] || 0) + '</b><small>' + kkEsc(kkT(U[x].n)) + '</small><i><u style="width:' + y + '%"' + (y >= 100 ? ' class="dolu"' : '') + '></u></i></button>';
  }).join(''));
  // sahne
  const bg = 'kucuk-krallik/ic/' + AS_YER[k] + '.webp?v=1'; if ($('asBg').getAttribute('src') !== bg) $('asBg').src = bg;
  const im = 'kucuk-krallik/birim/' + k + '-k' + (t + 1) + '.webp', ie = $('asIm'); if (ie.getAttribute('src') !== im) { ie.src = im; ie.classList.remove('gel'); void ie.offsetWidth; ie.classList.add('gel'); }
  const cap = kyAskCap(k), say = kyAskSay(k), G = asGuc(k, t);
  asYaz('asUst', '<h3>' + kkEsc(kkT(u.n)) + ' <button type="button" class="asI" data-asi="' + k + '" aria-label="' + kkL('Ayrıntı', 'Details') + '">i</button></h3><div class="asC"><u style="width:' + Math.min(100, say / Math.max(1, cap) * 100) + '%"></u><span>' + fmt(say) + ' / ' + fmt(cap) + '</span></div>');
  asYaz('asGu', '<span>⚔️ <b>' + fmtR(G.s) + '</b><small>' + kkL('Saldırı', 'Attack') + '</small></span><span>🛡️ <b>' + fmtR(G.c) + '</b><small>' + kkL('Can', 'Health') + '</small></span>');
  asYaz('asEs', asEsles(k));
  // kademeler
  const dag = kdmDag(k);
  asYaz('asKd', KDM_AD.map(function (ad, i) {
    const kil = i > en;
    return '<button type="button" role="radio" aria-checked="' + (i === t) + '" class="asK' + (i === t ? ' on' : '') + (kil ? ' kil' : '') + '" style="--kr:' + KDM_RENK[i] + '" data-ask="' + i + '"><em>' + ad + '</em>' + kdmResim(k, i) + '<b>' + (kil ? '🔒 ' + kkL('Sv ', 'Lv ') + KDM_ESIK[i] : fmt(dag[i])) + '</b><small>' + (i ? kkL('güç +%' + kdmYuz(KDM_GUC[i]), 'pow. +' + kdmYuz(KDM_GUC[i]) + '%') : kkL('temel', 'basic')) + '</small></button>';
  }).join(''));
  // eğitimdekiler
  let eg = '';
  if (q) {
    const si = kdmSira(k), kal = (q.e - now) / 1000 + (q.n - 1) * utime(k);
    eg = '<div class="asEs1"><span>🏋️ <b>' + fmt(q.n) + '</b> ' + si.map(function (n, i) { return n > 0 && en > 0 ? '<i style="background:' + KDM_RENK[i] + '">' + KDM_AD[i] + (n < q.n ? ' ' + fmt(n) : '') + '</i>' : ''; }).join('') + '</span><span>⏱ ' + bdSureYaz(kal) + '</span></div><div class="btns">' + (egSay() ? '<button type="button" class="sm g" data-us="' + k + '">' + egDugmeYaz(k) + '</button>' : '') + (typeof hzcBtnHtml === 'function' ? hzcBtnHtml('t:' + k) : '') + '</div>';
  }
  asYaz('asEg', eg); $('asEg').classList.toggle('hide', !q);
  // adet, bedel
  const bos = egitYer(k), mx = egitMaks(k, t), n = egitAdet(k, t), x = kdmEgitX(t), dolu = bos < 1, kay = $('asKay');
  $('asAd').classList.toggle('hide', dolu);
  kay.max = Math.max(1, mx); kay.disabled = mx < 2; if (document.activeElement !== kay || +kay.value !== n) kay.value = Math.min(n, Math.max(1, mx));
  kay.style.setProperty('--d', (mx > 1 ? (Math.min(n, mx) - 1) / (mx - 1) * 100 : 0) + '%');
  asYaz('asBe', dolu ? '<p class="eff">' + kkL('Kışla dolu. ', 'Barracks full. ') + (en > 0 ? kkL('Terfi ile askerlerini güçlendir ya da ', 'Promote your soldiers or upgrade ') : '') + kkL(kkEsc(D[k].n) + ' yapısını yükselt.', kkEsc(kkT(D[k].n)) + '.') + '</p>'
    : ['w', 's', 'f', 'i'].filter(function (r) { return u.c[r]; }).map(function (r) { const b = u.c[r] * n * x; return '<span class="' + ((S[r] || 0) >= b ? '' : 'lack') + '"><i class="ic ' + r + '"></i>' + fmt(b) + '</span>'; }).join('') + '<span class="asSu">⏱ ' + bdSureYaz(utime(k) * n) + '</span>');
  const tb = $('asTer'); tb.classList.toggle('hide', !(en > 0)); tb.dataset.kdmp = k; asYaz('asTer', '⬆️ ' + kkL('Terfi', 'Promote'));
  const eb = $('asEgt'); eb.dataset.u = k; eb.disabled = dolu || !!h.f || !!h.a || mx < n;
  asYaz('asEgt', dolu ? kkL('Kışla dolu', 'Barracks full') : kkL('Eğit', 'Train') + ' ×' + fmt(n) + (en > 0 ? ' <i class="asR" style="background:' + KDM_RENK[t] + '">' + KDM_AD[t] + '</i>' : ''));
}
function asInit() {
  const st = document.createElement('style'), G = 'html body #army ';
  st.textContent = '#ogBtn,#p-o>h2[data-bk="ordu"]{display:none!important}#asOz .bi{margin:0}#ast:empty{display:none}#army{display:block}' +
    '#asOz{display:flex;align-items:center;white-space:nowrap;gap:4px 10px;font-size:13px;color:var(--mute);margin:0 2px 10px}#asOz b{color:var(--ink)}#asOz .mini{margin-left:auto;font-size:12.5px;padding:7px 10px}' +
    '#asSer{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;margin-bottom:10px}' +
    G + '.asT{position:relative;display:flex;flex-direction:column;align-items:center;min-width:0;padding:0 0 5px;border-radius:11px;background:linear-gradient(180deg,#4b3a28,#2a2017)!important;border:1.5px solid #6b5235!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 2px 4px rgba(0,0,0,.3);color:#f1e6cf;text-shadow:0 1px 1px #000;font-family:inherit;line-height:1.15}' +
    G + '.asT.on{background:linear-gradient(180deg,#8a6a2e,#3f2d14)!important;border-color:#f0c75a!important;box-shadow:0 0 0 1px #f0c75a,0 0 12px rgba(240,199,90,.45)}' +
    '.asT img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:9px 9px 5px 5px;margin-bottom:2px}.asT b{font-size:12px;font-variant-numeric:tabular-nums}.asT small{font-size:10px;opacity:.85;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.asT>i{display:block;width:84%;height:4px;border-radius:3px;background:rgba(0,0,0,.5);margin-top:3px;overflow:hidden}.asT u{display:block;height:100%;background:#7fb04f}.asT u.dolu{background:#e0a83a}.asT em{position:absolute;top:2px;right:3px;font-size:11px;font-style:normal}.asT.kil{opacity:.5}.asT.kil img{filter:grayscale(1) brightness(.6)}' +
    'html body #asS{padding:0;overflow:hidden;border:1.5px solid var(--frame,#8B6A44)}' +
    '#asSah{position:relative;height:222px;overflow:hidden;background:#1b140d;color:#fff;isolation:isolate}#asBg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 60%;filter:brightness(.62) saturate(.9) blur(1px);transform:scale(1.03);z-index:-2}#asSah::after{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at 50% 55%,rgba(255,214,140,.22),transparent 55%),linear-gradient(180deg,rgba(0,0,0,.55),transparent 32%,transparent 62%,rgba(0,0,0,.7))}' +
    '#asIm{position:absolute;left:50%;bottom:26px;height:166px;width:166px;object-fit:contain;transform:translateX(-50%);filter:drop-shadow(0 8px 8px rgba(0,0,0,.6))}#asIm.gel{animation:asGel .28s ease-out}@keyframes asGel{from{opacity:0;transform:translateX(-50%) scale(.93)}}@media (prefers-reduced-motion:reduce){#asIm.gel{animation:none}}' +
    '#asUst{position:absolute;left:12px;right:12px;top:9px;display:flex;align-items:center;justify-content:space-between;gap:10px;z-index:1}html body #asUst h3{margin:0;font-family:Cinzel,Georgia,serif;font-size:19px;color:#ffedc4;text-shadow:0 2px 3px #000}' +
    G + '.asI{width:24px;height:24px;min-width:0;min-height:0;padding:0;border-radius:50%;background:rgba(0,0,0,.45)!important;border:1px solid rgba(255,230,170,.6)!important;color:#ffe9b8;font:italic 700 14px Georgia,serif;box-shadow:none;vertical-align:3px;position:relative}.asI::after{content:"";position:absolute;inset:-10px}' +
    '.asC{position:relative;width:46%;max-width:210px;height:20px;border-radius:10px;overflow:hidden;background:rgba(0,0,0,.6);border:1px solid rgba(255,230,170,.35)}.asC u{position:absolute;inset:0 auto 0 0;background:linear-gradient(180deg,#8fbf5a,#547d2f)}.asC span{position:relative;display:block;text-align:center;font-size:12px;font-weight:800;line-height:18px;text-shadow:0 1px 2px #000;font-variant-numeric:tabular-nums}' +
    '#asGu{position:absolute;left:10px;top:52px;display:grid;gap:6px}#asGu span{display:grid;grid-template-columns:auto auto;align-items:center;column-gap:5px;padding:4px 8px;border-radius:9px;background:rgba(0,0,0,.5);font-size:14px;text-shadow:0 1px 2px #000}#asGu small{grid-column:1/-1;font-size:10.5px;opacity:.8}' +
    '#asEs{position:absolute;right:10px;top:52px;display:grid;gap:6px;justify-items:end}.asE{display:flex;align-items:center;gap:3px;padding:3px 7px;border-radius:9px;background:rgba(0,0,0,.5);font-size:11.5px;font-weight:700}.asE.ar{color:#b5e07c}.asE.ek{color:#ffab91}.asE img{width:27px;height:27px;object-fit:contain}' +
    '#asKd{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;padding:0 10px;margin-top:-22px;position:relative;z-index:2}' +
    G + '.asK{position:relative;display:flex;flex-direction:column;align-items:center;min-width:0;padding:5px 2px 6px;border-radius:11px;background:linear-gradient(180deg,#46372a,#241b13)!important;border:1.5px solid color-mix(in srgb,var(--kr) 65%,#2a2017)!important;color:#f3e8d2;box-shadow:0 3px 6px rgba(0,0,0,.4);text-shadow:0 1px 1px #000;font-family:inherit;line-height:1.2}' +
    G + '.asK.on{background:linear-gradient(180deg,color-mix(in srgb,var(--kr) 60%,#46372a),#2a2017)!important;border-color:#ffd970!important;box-shadow:0 0 0 1.5px #ffd970,0 0 14px rgba(255,217,112,.45)}' +
    '.asK em{position:absolute;left:4px;top:4px;font-style:normal;font-weight:800;font-size:11px;color:#fff;background:var(--kr);border-radius:6px;padding:1px 5px}.asK .kdmIm{width:56px;height:56px;object-fit:contain}.asK b{font-size:13px;font-variant-numeric:tabular-nums}.asK small{font-size:10.5px;white-space:nowrap;opacity:.85}.asK.kil .kdmIm{filter:grayscale(1) brightness(.5)}.asK.kil b{font-size:11.5px}' +
    '#asEg{margin:0 12px 12px;padding:8px 10px;border-radius:10px;background:color-mix(in srgb,var(--acc) 16%,transparent);border:1px solid color-mix(in srgb,var(--acc) 45%,transparent);font-size:13px}.asEs1{display:flex;justify-content:space-between;gap:8px}.asEs1 i,.asR{font-style:normal;color:#fff;font-weight:800;font-size:11.5px;border-radius:6px;padding:1px 6px;margin-left:3px}#asEg .btns{margin-top:6px;gap:6px}#asEg .btns:empty{display:none}#asEg .btns button{flex:1}' +
    '#asAd{padding:12px 12px 0}#asKay{width:100%;height:30px;margin:0;display:block;-webkit-appearance:none;appearance:none;background:none}#asKay::-webkit-slider-runnable-track{height:10px;border-radius:6px;background:linear-gradient(90deg,#e0b04a var(--d,0%),color-mix(in srgb,var(--ink) 20%,transparent) var(--d,0%));box-shadow:inset 0 1px 2px rgba(0,0,0,.4)}#asKay::-moz-range-track{height:10px;border-radius:6px;background:linear-gradient(90deg,#e0b04a var(--d,0%),color-mix(in srgb,var(--ink) 20%,transparent) var(--d,0%))}#asKay::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;margin-top:-8px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3c4,#d29a2c 65%,#8a5f14);border:1.5px solid #5e3f0c;box-shadow:0 2px 4px rgba(0,0,0,.45)}#asKay::-moz-range-thumb{width:24px;height:24px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3c4,#d29a2c 65%,#8a5f14);border:1.5px solid #5e3f0c}' +
    'html body #asAd{display:flex;flex-wrap:wrap;align-items:center;gap:8px 6px}#asAd.hide{display:none}#asKay{flex:1 1 calc(100% - 116px);max-width:calc(100% - 104px);min-width:0;width:auto!important;order:1;margin-right:6px!important}html body #p-o #am-a{display:contents}html body #p-o #am-a>button{order:3;flex:1 1 20%;min-width:0;padding:8px 4px;font-size:13px}html body #p-o #am-a>#am-n{order:2;flex:0 0 92px;width:92px;background:var(--paper2,#efe3c8);color:var(--ink);border:1px solid var(--frame,#8B6A44);border-radius:8px;text-align:center;font-size:16px;padding:6px 4px}' +
    '#asBe{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;padding:10px 12px 0;font-weight:700;font-size:14px;font-variant-numeric:tabular-nums}#asBe .lack{color:var(--lack)}#asBe .asSu{margin-left:auto;color:var(--mute)}#asBe p{margin:0;font-weight:400}' +
    '#asBt{display:flex;gap:8px;padding:10px 12px 12px}html body #asBt button{min-height:48px;font-size:16px}html body #asTer{flex:0 0 34%;white-space:nowrap}html body #asEgt{flex:1;min-width:0;white-space:nowrap}' +
    '@media (max-width:350px){.asK .kdmIm{width:46px;height:46px}#asIm{height:160px;width:160px}.asE span{display:none}html body #asUst h3{font-size:16px}html body #asBt button{font-size:14px;padding:8px 6px}html body #asTer{flex-basis:30%}.asT b{font-size:10.5px}.asT small{font-size:9px}#asOz{font-size:11px;gap:4px 5px}#asOz .bi{display:none!important}#asOz .mini{padding:7px 6px;font-size:11.5px}}' +
    '@media (min-width:700px){#asSah{height:320px}#asIm{height:250px;width:250px}}';
  document.head.appendChild(st);
  asKur();
}
