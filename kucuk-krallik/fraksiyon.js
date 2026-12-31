/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Fraksiyonlar (17.395)
   Crownmarch'taki dört halk (İnsanlar, Elfler, Orklar, Büyücüler) burada krallığın halkıdır; aynı ad, renk, arma ve önder resmi.
   · Yeni oyuncu giriş hikâyesinde, krallığına ad verdikten sonra seçer (hikaye.js). Süren oyunda bir kez sorulur; "Sonra" denirse Lord › Güç kartından seçilir.
   · Her halkın üç kalıcı gücü vardır: bir birlik gücü (kkYetW / kkYetA sarmalı) ve iki krallık gücü (kkBufSar, yolda kkSeferMul). Güçler her çağda %10 büyür.
   · İlk seçimden sonra 3 gün değiştirmek bedava; sonra FRK_BEDEL mücevher ve değişiklikler arası FRK_ARA gün.
   · Savaş sahnesinde halkın kendi askerleri ve ordunun arkasında önderi görünür (savasfigur.js, sahne.js).
   Durum: S.frk = { k: halk, t: ilk seçim, d: son değişiklik }, S.frkS = 1: süren oyunda soruldu. Seçilmemişse hiçbir şey değişmez. */

const FRK = {
  insan: { r: '#2f5fae', n: ['İnsanlar', 'Humans'], m: ['Taş kaleler, düzenli saflar, şövalyelik.', 'Stone castles, ordered ranks, chivalry.'],
    a: { inf: .08, spear: .08 }, b: { insa: -.04, uretim: .03 } },
  elf: { r: '#2c8a5a', n: ['Elfler', 'Elves'], m: ['Kadim orman, keskin gözler, sessiz adımlar.', 'Ancient woods, keen eyes, silent steps.'],
    w: { arch: .1 }, b: { yol: -.06, w: .05, f: .05 } },
  ork: { r: '#a8322a', n: ['Orklar', 'Orcs'], m: ['Bozkır kabileleri, savaş davulu, sert yumruk.', 'Steppe tribes, war drums, heavy blows.'],
    w: { inf: .07, cav: .07 }, b: { egit: -.06, loot: .04 } },
  buyucu: { r: '#7346b0', n: ['Büyücüler', 'Mages'], m: ['Yıldız kuleleri, kristaller, yasak bilgi.', 'Star towers, crystals, forbidden lore.'],
    w: { mage: .1, cat: .1 }, b: { aras: -.05, i: .05 } }
};
const FRK_BEDEL = 300, FRK_ARA = 7, FRK_DENE = 3, FRK_GUN = 864e5;
const FRK_AD = { insa: ['yapım süresi', 'building time'], aras: ['araştırma süresi', 'research time'], egit: ['eğitim süresi', 'training time'], yol: ['ordu yolculuğu', 'march time'], uretim: ['bütün üretim', 'all output'], loot: ['ganimet', 'loot'], w: ['odun üretimi', 'wood output'], f: ['yemek üretimi', 'food output'], i: ['demir üretimi', 'iron output'] };
/* savaş sahnesinde kendi ordunun figürleri: birlik → savasfigur.js anahtarı */
const FRK_FIG = { insan: { inf: 'sovalye' }, elf: { arch: 'avci', cav: 'geyik', cat: 'ent' }, ork: { inf: 'akinci' }, buyucu: { inf: 'ruh', spear: 'buzcu', cat: 'golem' } };

function frkK() { const x = typeof S !== 'undefined' && S && S.frk; return x && FRK[x.k] ? x.k : null; }
function frkAd(k) { return kkL(FRK[k].n[0], FRK[k].n[1]); }
function frkRes(k, t) { return 'kucuk-krallik/fraksiyon/' + (t || 'arma') + '-' + k + '.webp'; }
/* çağ çarpanı: Köy ×1, her çağda +0,1 */
function frkCag() { try { return 1 + .1 * Math.max(0, stg(S.lv) - 1); } catch (e) { return 1; } }
function frkBirlik(u, t) { const k = frkK(), o = k && FRK[k][t]; return o && o[u] ? 1 + o[u] * frkCag() : 1; }
function frkBuf(t) {
  const k = frkK(); if (!k || !t) return 1; const b = FRK[k].b; let x = 1;
  if (b[t]) x *= 1 + b[t] * frkCag();
  if (b.uretim && t.length === 1 && 'wsfai'.indexOf(t) >= 0) x *= 1 + b.uretim * frkCag();
  return x;
}
function frkFig(u) { const k = frkK(); return (k && FRK_FIG[k][u]) || u; }
function frkOnder() { const k = frkK(); return k ? 'onder-' + k : null; }

/* çarpan kancaları; çevrimdışı hesaptan önce kurulur (GameKingdom10.html), tekrar çağrılınca bir şey yapmaz */
const _frkSarili = {};
function frkSar() {
  if (typeof kkBufSar === 'function') kkBufSar('frk', frkBuf);
  const sar = function (ad, f) {
    const o = window[ad]; if (typeof o !== 'function' || _frkSarili[ad]) return; _frkSarili[ad] = 1; // işaret burada: sonraki sarmalayıcılar işlev üstündeki işareti taşımıyor, güç iki kez uygulanırdı
    const w = function () { return o.apply(this, arguments) * f.apply(null, arguments); };
    for (const p in o) if (p.charAt(0) === '_') w[p] = o[p];
    window[ad] = w;
  };
  sar('kkYetW', function (u) { return frkBirlik(u, 'w'); });
  sar('kkYetA', function (u) { return frkBirlik(u, 'a'); });
  sar('kkSeferMul', function () { return frkBuf('yol'); });
}

function frkYuzde(x) { const v = Math.round(Math.abs(x) * frkCag() * 1000) / 10; return kkL((x < 0 ? '−' : '+') + '%' + String(v).replace('.', ','), (x < 0 ? '−' : '+') + v + '%'); }
function frkGucler(k) {
  const F = FRK[k], L = [];
  [['w', ['vuruşu', 'attack']], ['a', ['canı', 'health']]].forEach(function (t) {
    const o = F[t[0]]; if (!o) return; const u = Object.keys(o);
    L.push(['⚔️', kkL(u.map(function (x) { return U[x].n; }).join(' ve ') + ' ' + t[1][0], u.map(function (x) { return kkT(U[x].n); }).join(' and ') + ' ' + t[1][1]), frkYuzde(o[u[0]])]);
  });
  Object.keys(F.b).forEach(function (b) { L.push([{ insa: '🔨', aras: '📚', egit: '🏹', yol: '🐎', loot: '💰', w: '🪵', f: '🍞', i: '⛓️' }[b] || '📈', kkL(FRK_AD[b][0], FRK_AD[b][1]), frkYuzde(F.b[b])]); });
  return L;
}
function frkGucHtml(k) { return '<ul class="frkG">' + frkGucler(k).map(function (x) { return '<li><i>' + x[0] + '</i><span>' + kkEsc(x[1].charAt(0).toLocaleUpperCase(kkL('tr', 'en')) + x[1].slice(1)) + '</span><b>' + x[2] + '</b></li>'; }).join('') + '</ul>'; }

/* değiştirme: { b: bedel, bek: kalan bekleme (ms), dene: bedava süre sürüyor mu } */
function frkDegis() {
  const x = S.frk, now = Date.now(); if (!frkK()) return { b: 0, bek: 0, dene: true };
  if (now - (x.t || 0) < FRK_DENE * FRK_GUN) return { b: 0, bek: 0, dene: true };
  return { b: FRK_BEDEL, bek: Math.max(0, (x.d || 0) + FRK_ARA * FRK_GUN - now), dene: false };
}
function frkSec(k) {
  if (!FRK[k]) return false; const e = frkK(); if (e === k) return true;
  if (e) {
    const d = frkDegis(); if (d.bek) { toast(kkL('Yeniden değiştirmek için ', 'You can change again in ') + tm(d.bek / 1000)); return false; }
    if ((S.mc || 0) < d.b) { toast('💎 ' + kkL(d.b + ' mücevher gerekli', d.b + ' gems needed')); return false; }
    S.mc -= d.b; if (!d.dene) S.frk.d = Date.now(); S.frk.k = k;
  } else S.frk = { k: k, t: Date.now(), d: 0 };
  S.frkS = 1; try { _kkPG.t = 0; } catch (x) { }
  try { kkOlay('🚩 ' + kkL('Krallığının halkı: ', 'Your people: ') + frkAd(k)); } catch (x) { }
  try { sfx('win'); } catch (x) { } save(); render(); try { klUygula(); } catch (x) { } frkCiz(true); frkHud(); return true;
}

/* ---------- seçim ekranı ---------- */
let _frkSon = null, _frkSecili = null;
/* o: { ilk: hikâyenin içinde, kapatılamaz; bitti: seçilince ya da kapanınca çağrılır } */
function frkAc(o) {
  o = o || {}; let m = $('frkM');
  if (!m) {
    m = document.createElement('div'); m.id = 'frkM'; m.className = 'hide'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', kkL('Halkını seç', 'Choose your people')); m.tabIndex = -1; m.style.outline = 'none'; document.body.appendChild(m);
    m.addEventListener('click', function (e) {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.frk) { _frkSecili = b.dataset.frk; try { sfx('tap'); } catch (x) { } frkEkranCiz(); const D = m.querySelector('.frkD'); if (D) D.scrollIntoView({ block: 'nearest' }); }
      else if (b.dataset.fk === 'sonra') frkKapat();
      else if (b.dataset.fk === 'sec' && _frkSecili && frkSec(_frkSecili)) { const y = !_frkSon.ilk; const ad = frkAd(_frkSecili); frkKapat(); if (y) toast('🚩 ' + ad); }
    });
    m.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !_frkSon.ilk) frkKapat(); });
  }
  _frkSon = o; _frkSecili = frkK(); frkEkranCiz(); m.scrollTop = 0; m.classList.remove('hide');
  try { m.focus({ preventScroll: true }); } catch (e) { }
}
function frkKapat() {
  const m = $('frkM'); if (!m || m.classList.contains('hide')) return; const o = _frkSon || {};
  if (o.ilk && !frkK()) return;
  m.classList.add('hide'); if (!S.frkS) { S.frkS = 1; save(); } if (o.bitti) o.bitti();
}
function frkEkranCiz() {
  const m = $('frkM'), s = _frkSecili, e = frkK(), d = frkDegis(), odak = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.frk : null;
  let h = '<div class="frkI"><h2>' + kkL('Halkını seç', 'Choose your people') + '</h2><p class="frkA">' + (e ? kkL('Krallığının halkını buradan değiştirebilirsin.', 'You can change your people here.') : kkL('Hangi halkın hükümdarısın? Her birinin kendi gücü ve kendi askerleri var.', 'Whose ruler are you? Each people has its own strengths and its own soldiers.')) + '</p><div class="frkL">' +
    Object.keys(FRK).map(function (k) { return '<button type="button" data-frk="' + k + '" aria-pressed="' + (k === s) + '" class="' + (k === s ? 'on' : '') + '" style="--fr:' + FRK[k].r + '"><img class="frkO" src="' + frkRes(k, 'onder') + '" alt=""><img class="frkR" src="' + frkRes(k) + '" alt=""><span>' + frkAd(k) + '</span></button>'; }).join('') + '</div>';
  h += '<div class="frkD">' + (s ? '<h3 style="color:' + FRK[s].r + '">' + frkAd(s) + '</h3><p>' + kkL(FRK[s].m[0], FRK[s].m[1]) + '</p>' + frkGucHtml(s) + '<small>' + kkL('Bu güçler her çağda biraz büyür.', 'These strengths grow a little with every age.') + '</small>' : '<p class="frkB">' + kkL('Güçlerini görmek için bir halka dokun.', 'Tap a people to see their strengths.') + '</p>') + '</div>';
  let y = kkL('Bir halk seç', 'Pick a people'), kap = !s;
  if (s) {
    if (s === e) { y = kkL('Şu anki halkın', 'Your current people'); kap = true; }
    else if (e && d.bek) { y = kkL('Değiştirmeye ', 'Change in ') + tm(d.bek / 1000); kap = true; }
    else { y = kkL(frkAd(s) + ' ile devam et', 'Continue as ' + frkAd(s)) + (d.b ? ' · 💎 ' + d.b : ''); kap = (S.mc || 0) < d.b; }
  }
  h += '<div class="frkT"><div class="frkW"><button type="button" class="frkS" data-fk="sec"' + (kap ? ' disabled' : '') + '>' + y + '</button>' +
    (_frkSon.ilk ? '' : '<button type="button" class="frkX" data-fk="sonra">' + (e ? kkL('Kapat', 'Close') : kkL('Sonra seçerim', 'Choose later')) + '</button>') +
    '</div><small>' + (e && !d.dene ? kkL('Değişiklik 💎 ' + FRK_BEDEL + ', en çok ' + FRK_ARA + ' günde bir.', 'Changing costs 💎 ' + FRK_BEDEL + ', at most once every ' + FRK_ARA + ' days.') : kkL('Seçtikten sonraki ilk ' + FRK_DENE + ' gün bedava değiştirebilirsin.', 'You can change for free during the first ' + FRK_DENE + ' days.')) + '</small></div></div>';
  m.innerHTML = h; if (odak) { const b = m.querySelector('[data-frk="' + odak + '"]'); if (b) b.focus({ preventScroll: true }); }
}

/* ---------- Lord › Güç kartı ve ana ekran rozeti ---------- */
function frkHtml() {
  const k = frkK(); let h = '<div class="top"><h3>' + (k ? '<img class="kbi" src="' + frkRes(k) + '" alt="" decoding="async"> ' + frkAd(k) : '🚩 ' + kkL('Halkını seç', 'Choose your people')) + '</h3></div>';
  if (!k) return h + '<p class="eff">' + kkL('İnsanlar, Elfler, Orklar ya da Büyücüler: her halk krallığına kalıcı güçler ve kendi askerlerini getirir.', 'Humans, Elves, Orcs or Mages: each people brings lasting strengths and its own soldiers.') + '</p><div class="btns"><button data-frkac="1">' + kkL('Seç', 'Choose') + '</button></div>';
  return h + '<p class="eff" style="margin:0 0 6px">' + kkL(FRK[k].m[0], FRK[k].m[1]) + '</p>' + frkGucHtml(k) + '<p class="eff"><small>' + kkL('Güçler her çağda biraz büyür.', 'Strengths grow a little with every age.') + '</small></p><div class="btns"><button class="sm g" data-frkac="1">' + kkL('Halkı değiştir', 'Change people') + '</button></div>';
}
function frkCiz(zorla) { if (typeof kkKartYaz === 'function') kkKartYaz('frkv', frkHtml(), zorla); }
function frkHud() {
  const p = document.querySelector('#hudGucS'), k = frkK(); if (!p) return; let i = p.querySelector('#hudFrk');
  if (!k) { if (i) i.remove(); return; }
  if (!i) { i = document.createElement('img'); i.id = 'hudFrk'; p.prepend(i); }
  const u = frkRes(k); if (i.getAttribute('src') !== u) { i.src = u; i.alt = frkAd(k); }
}
/* süren oyunda bir kez sorulur; başka pencere, tanıtım ya da dönüş özeti varken beklenir */
let _frkBos = 0;
function frkTik() {
  frkHud(); frkCiz(false);
  if (frkK() || S.frkS || !S.hikaye) return;
  const mesgul = (typeof dnsMesgul === 'function' && dnsMesgul()) || (typeof dnsBekler !== 'undefined' && dnsBekler) || document.querySelector('#hkM,#acilis,#kkSifM,#ynkM:not(.hide)');
  if (mesgul) { _frkBos = 0; return; }
  if (++_frkBos >= 3) { _frkBos = 0; frkAc(); }
}
function frkInit() {
  const st = document.createElement('style');
  st.textContent = '#frkM{position:fixed;inset:0;z-index:8995;overflow:auto;background:radial-gradient(circle at 50% 0,#33452f,#141a14 75%);color:#f3e8cf;font-family:Nunito,system-ui,sans-serif;animation:hkG .4s}#frkM.hide{display:none}' +
    '#frkM .frkI{box-sizing:border-box;min-height:100%;max-width:860px;margin:0 auto;display:flex;flex-direction:column;justify-content:center;gap:10px;padding:calc(14px + env(safe-area-inset-top,0px)) 16px 0}' +
    '#frkM h2{margin:0;display:block;text-align:center;font:700 26px/1.2 Cinzel,Georgia,serif;color:#f5d27a;border:0;padding:0}#frkM .frkA{margin:0;text-align:center;font-size:15px;line-height:1.4}' +
    '#frkM .frkL{display:grid;grid-template-columns:1fr 1fr;gap:10px}@media(min-width:700px),(orientation:landscape){#frkM .frkL{grid-template-columns:repeat(4,1fr)}}' +
    '#frkM .frkL button{all:unset;box-sizing:border-box;position:relative;cursor:pointer;border-radius:14px;overflow:hidden;border:2.5px solid #8b6a44;background:#efe3c8;-webkit-tap-highlight-color:transparent}#frkM .frkL button:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
    '#frkM .frkL button.on{border-color:#f5d27a;box-shadow:0 0 0 2px #f5d27a,0 0 22px rgba(245,210,122,.55)}#frkM .frkO{display:block;width:100%;aspect-ratio:1.6;object-fit:cover;object-position:50% 10%}' +
    '#frkM .frkR{position:absolute;top:6px;right:6px;width:44px;height:48px;object-fit:contain;filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))}#frkM .frkL span{display:block;padding:7px 4px;text-align:center;background:var(--fr);color:#fff;font:700 17px/1.2 Cinzel,Georgia,serif;text-shadow:0 1px 2px rgba(0,0,0,.6)}' +
    '#frkM .frkD{box-sizing:border-box;min-height:178px;background:#f6ecd6;color:#3a2a16;border:2px solid #c9a86a;border-radius:14px;padding:12px 14px}#frkM .frkD h3{margin:0 0 2px;font:700 19px/1.2 Cinzel,Georgia,serif}#frkM .frkD p{margin:0 0 8px;font-size:14.5px;line-height:1.4}#frkM .frkD .frkB{margin:56px 0;text-align:center}#frkM .frkD small{font-size:13px;color:#6a4a22}' +
    '.frkG{list-style:none;margin:0 0 8px;padding:0;display:grid;gap:5px}.frkG li{display:flex;align-items:center;gap:8px;font-size:15px}.frkG i{font-style:normal;width:22px;text-align:center}.frkG span{flex:1}.frkG b{font-variant-numeric:tabular-nums}#frkM .frkG b{color:#2f6b3f}' +
    '#frkM .frkT{position:sticky;bottom:0;z-index:2;margin:0 -16px;padding:10px 16px calc(12px + env(safe-area-inset-bottom,0px));background:linear-gradient(rgba(20,26,20,0),#141a14 14px);display:flex;flex-direction:column;gap:8px;text-align:center}#frkM .frkT small{font-size:13px;color:#d9caa5}#frkM .frkW{display:flex;gap:8px;align-items:stretch}#frkM .frkD{scroll-margin:12px 0 124px}@media(max-height:620px){#frkM .frkT{position:static!important}#frkM .frkD{scroll-margin-bottom:12px}}#frkM .frkS,#frkM .frkX{all:unset;box-sizing:border-box;cursor:pointer;text-align:center;min-height:48px;padding:12px;border-radius:12px;font-weight:800;font-size:16.5px}#frkM .frkS{order:2;flex:1;background:linear-gradient(180deg,#f0d78a,#c9a145);color:#2a2016;box-shadow:0 3px 0 #8a6a20}#frkM .frkS:disabled{filter:grayscale(.7);opacity:.6;cursor:default}#frkM .frkX{border:1.5px solid #8b6a44;color:#f3e8cf}#frkM .frkS:focus-visible,#frkM .frkX:focus-visible{outline:3px solid #fff}' +
    '#frkv .kbi{object-fit:contain}#hudFrk{width:24px;height:26px;flex:none;margin-right:-2px;object-fit:contain;filter:drop-shadow(0 1px 2px #000);pointer-events:none}#hudFrk~#hudGuc{font-size:0!important}#hudFrk~#hudGuc b{font-size:12.5px}';
  document.head.appendChild(st); frkSar();
  setTimeout(function () { kkKartKur('frkv', function () { return document.querySelector('#p-l h2[data-bk="hanedan"]'); }, function (y, a) { y.before(a); }, function (b) { if (b.dataset.frkac) frkAc(); }, frkCiz, 0); }, 900);
  setInterval(function () { try { frkTik(); } catch (e) { console.error('frkTik', e); } }, 1500);
}
