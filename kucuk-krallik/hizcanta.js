/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Çantadaki hızlandırmaları işe göre kullanma
   Süren her işin (inşaat, araştırma, asker ve keşifçi eğitimi, keşif seferi) altın ⚡ düğmesinin yanına
   "⏩ Çantadan" düğmesi gelir. Basınca çantadaki 5 dk / 1 sa / 8 sa hızlandırmalardan işi bitirmeye yetecek kadarı
   kullanılır; artan süre 5 dakikalık parçalara YUKARI yuvarlanıp çantaya "Hızlandırma 5 dk" olarak geri konur.
   Yani en çok, işin süresinin 5 dakikanın katına aşağı yuvarlanmışı kadar harcanır (en az bir 5 dk).
   Çantadakiler yetmezse hepsi kullanılır ve iş o kadar kısalır.
   Basınca önce onay penceresi çıkar (ne harcanacak, çantada ne kalacak); "Bugün tekrar sorma" işaretlenirse o gün sorulmaz.
   Binanın ücretsiz Bitir süresine girmiş işlerde düğme görünmez (çanta boşa harcanmasın).
   Çanta sekmesinde "Otomatik" açılırsa yeni başlayan her iş (5 dakikadan uzunsa) kendiliğinden hızlandırılır.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. hzcInit icerikInit içinden çağrılır. */

const HZC_IDS = ['hz5', 'hz60', 'hz480'];   // genel, küçükten büyüğe
const HZC_IK = '<img class="hzci" src="kucuk-krallik/esya/hz5.webp" alt="">';
const HZC_PARCA = 300;                       // 5 dakika (sn): en küçük birim
/* 17.186: türlü hızlandırmalar. İş önce kendi türündekilerle, yetmezse genelle hızlanır.
   Türlü bir eşya bozulunca artan süre aynı türün en küçüğü (15 dk) olarak döner; 15 dk'yı doldurmayan artık (en çok 10 dk) düşer. */
const HZC_AILE = { in: ['in15', 'in60', 'in480'], ar: ['ar15', 'ar60', 'ar480'], eg: ['eg15', 'eg30', 'eg60'] };
function hzcBirim(id) { return ESYA[id].hz / 5; } // 5 dk parça sayısı: 1, 3, 6, 12, 96
// işin türü: b: bina → in (araştırma, üstat yuvası ve teçhizat → ar) · t: eğitim → eg
function hzcTur(key) {
  const i = key.indexOf(':'), t = key.slice(0, i), k = key.slice(i + 1);
  if (t === 't') return 'eg';
  if (t !== 'b') return null;
  if ((typeof ARS !== 'undefined' && ARS[k]) || /^uy_/.test(k) || (D[k] && D[k].req === 'univ') || /^(kSiege|[waoe](Inf|Spear|Arch|Cav|Cat|Mage))$/.test(k)) return 'ar';
  return 'in';
}
// işte kullanılabilecek eşyalar: önce kendi türü, sonra genel (anahtarsız: hepsi)
function hzcIdler(key) { if (!key) return HZC_AILE.in.concat(HZC_AILE.ar, HZC_AILE.eg, HZC_IDS); const t = hzcTur(key); return (t ? HZC_AILE[t] : []).concat(HZC_IDS); }
function hzcToplam(key) { const C = canta(); let t = 0; hzcIdler(key).forEach(function (id) { t += (C[id] || 0) * hzcBirim(id); }); return t; }
// bozulan eşyadan artan parça: genelse 5 dk genel, türlüyse 15 dk'lık aynı tür
function hzcGeriHesap(id, parca) {
  const o = {}; if (!(parca > 0)) return o; const E = ESYA[id];
  if (E && E.tur && HZC_AILE[E.tur]) { const k = HZC_AILE[E.tur][0], b = hzcBirim(k), n = Math.floor(parca / b); if (n > 0 && k !== id) o[k] = n; }
  else o.hz5 = parca;
  return o;
}

/* İş anahtarı: b:<bina> · t:<birim> · x:<keşif rotası> */
function hzcIs(key) {
  const i = key.indexOf(':'), t = key.slice(0, i), k = key.slice(i + 1), now = Date.now();
  if (t === 'b') { if (!S.up || !S.up[k] || !D[k] || S.up[k] <= now) return null; return { R: (S.up[k] - now) / 1000, ad: kkT(D[k].n) + kkL(' Sv ', ' Lv ') + ((S.lv[k] || 0) + 1) }; }
  if (t === 't') { const q = S.tr && S.tr[k]; if (!q) return null; return { R: Math.max(0, (q.e - now) / 1000 + (q.n - 1) * utime(k)), ad: (U[k] ? kkT(U[k].n) : kkL('Keşifçi', 'Scout')) + ' ×' + fmt(q.n) }; }
  if (t === 'x') return null; // 15.29: keşif seferi hızlandırılmaz
  if (t === 'x') { const x = (S.ex || []).find(function (y) { return y.r === +k; }); if (!x || x.e <= now) return null; return { R: (x.e - now) / 1000, ad: kkL('Keşif seferi', 'Scouting trip') }; }
  return null;
}
/* Hangi eşyalar kullanılacak, ne kadarı geri dönecek (geri: {id: adet}) */
function hzcPlan(R, key) {
  const C = canta(), U5 = Math.ceil(R / HZC_PARCA); let ids = hzcIdler(key), T = hzcToplam(key); if (!T || !(R > 0)) return null;
  // kendi türü tek başına yetiyorsa genele dokunulmaz
  const tur = key && hzcTur(key), TL = tur ? HZC_AILE[tur] : null;
  if (TL) { let tt = 0; TL.forEach(function (id) { tt += (C[id] || 0) * hzcBirim(id); }); if (tt >= U5) { ids = TL; T = tt; } }
  if (T < U5) { const kul = {}; ids.forEach(function (id) { if (C[id] > 0) kul[id] = C[id]; }); return { kul: kul, geri: {}, net: T, kismi: true }; }
  const P = Math.max(1, Math.floor(R / HZC_PARCA)); // artan yukarı yuvarlanıp geri döner: net harcanan bu kadar parça
  const sira = ids.map(function (id, i) { return [id, i]; });
  const buyuk = sira.slice().sort(function (a, b) { return hzcBirim(b[0]) - hzcBirim(a[0]) || a[1] - b[1]; }).map(function (x) { return x[0]; }); // büyükten küçüğe, eşitte türlü önce
  const kucuk = sira.slice().sort(function (a, b) { return hzcBirim(a[0]) - hzcBirim(b[0]) || a[1] - b[1]; }).map(function (x) { return x[0]; });
  const kul = {}; let r = P;
  buyuk.forEach(function (id) { const b = hzcBirim(id), n = Math.min(C[id] || 0, Math.floor(r / b)); if (n > 0) { kul[id] = n; r -= n * b; } });
  let geri = {};
  if (r > 0) { // kalan parça için kullanılmamış en küçük eşya bozulur
    for (let j = 0; j < kucuk.length; j++) { const id = kucuk[j], b = hzcBirim(id); if ((C[id] || 0) > (kul[id] || 0) && b >= r) { kul[id] = (kul[id] || 0) + 1; geri = hzcGeriHesap(id, b - r); r = 0; break; } }
  }
  if (r > 0) return null;
  for (const g in geri) if (kul[g]) { const n = Math.min(kul[g], geri[g]); kul[g] -= n; geri[g] -= n; if (!kul[g]) delete kul[g]; if (!geri[g]) delete geri[g]; } // aynı eşya hem harcanıp hem geri dönmesin
  return { kul: kul, geri: geri, net: P, kismi: false };
}
function hzcSure(parca) { const m = parca * 5, s = Math.floor(m / 60), d = m % 60; return (s ? s + kkL(' sa', ' h') : '') + (s && d ? ' ' : '') + (d || !s ? d + kkL(' dk', ' min') : ''); }
function hzcKulYaz(kul) { return Object.keys(kul || {}).filter(function (id) { return kul[id] > 0 && ESYA[id]; }).sort(function (a, b) { return hzcBirim(b) - hzcBirim(a); }).map(function (id) { return kul[id] + '× ' + ESYA[id].i + ' ' + hzcSure(hzcBirim(id)); }).join(' + '); }
function hzcParca(o) { let t = 0; for (const id in (o || {})) t += (o[id] || 0) * hzcBirim(id); return t; }

/* İşi ms kadar kısalt; süre biterse işi tamamla */
function hzcKisalt(key, ms, bitir) {
  const i = key.indexOf(':'), t = key.slice(0, i), k = key.slice(i + 1), now = Date.now();
  if (t === 'b') {
    if (!S.up[k]) return;
    if (bitir || S.up[k] - ms <= now) { S.up[k] = now - 1; if (typeof advance === 'function') advance(now); } else S.up[k] -= ms;
  } else if (t === 't') {
    const q = S.tr[k]; if (!q) return; const u = utime(k) * 1000;
    let kal = q.e - now, bit = 0;
    if (bitir) bit = q.n;
    else if (ms >= kal) { ms -= kal; bit = 1 + Math.min(q.n - 1, Math.floor(ms / u)); ms -= (bit - 1) * u; }
    if (bit) { S.ar[k] = (S.ar[k] || 0) + bit; S.st.tn = (S.st.tn || 0) + bit; if (typeof kdmBitti === 'function') kdmBitti(k, bit); q.n -= bit; if (q.n <= 0) delete S.tr[k]; else q.e = now + Math.max(1000, u - ms); }
    else q.e -= ms;
  } else if (t === 'x') {
    const x = (S.ex || []).find(function (y) { return y.r === +k; }); if (!x) return;
    if (bitir || x.e - ms <= now) { x.e = now - 1; if (typeof resolveEx === 'function') resolveEx(); } else x.e -= ms;
  }
}
/* Çantadan hızlandır. sessiz: otomatik kullanımda kısa bildirim */
function hzcKullan(key, sessiz) {
  const is = hzcIs(key); if (!is) return false;
  const p = hzcPlan(is.R, key);
  if (!p) { if (!sessiz) toast(kkL('Çantada hızlandırma yok', 'No speed-ups in your bag')); return false; }
  const C = canta();
  for (const id in p.kul) { C[id] -= p.kul[id]; if (C[id] <= 0) delete C[id]; }
  hzcKisalt(key, p.net * HZC_PARCA * 1000, !p.kismi);
  for (const g in p.geri) cantaEkle(g, p.geri[g], false, true);
  S.st.hzc = (S.st.hzc || 0) + p.net;
  toast('⏩ ' + is.ad + (p.kismi ? kkL(' · ' + hzcSure(p.net) + ' kısaldı', ' · ' + hzcSure(p.net) + ' shorter') : kkL(' · bitti', ' · done')) +
    ' · ' + hzcKulYaz(p.kul) + (hzcParca(p.geri) ? kkL(' · ↩ ' + hzcKulYaz(p.geri) + ' çantaya', ' · ↩ ' + hzcKulYaz(p.geri) + ' back to bag') : '') + (sessiz ? kkL(' (otomatik)', ' (auto)') : ''));
  try { sfx('coin'); } catch (e) { }
  if (typeof _kkPG !== 'undefined') _kkPG.t = 0;
  save(); render(); try { cantaRozet(); } catch (e) { }
  try { if (typeof skCantaCiz === 'function') skCantaCiz(true); else cantaCiz(); } catch (e) { }
  return true;
}
/* Onay: ne harcanacak, çantada ne kalacak; "Bugün tekrar sorma" */
function hzcGun() { try { return dayNo(); } catch (e) { return Math.floor(Date.now() / 864e5); } }
function hzcOnayla(key, b) {
  if (S.hzcOnay === hzcGun() || typeof kkMAc !== 'function') return hzcKullan(key);
  const is = hzcIs(key), p = is && hzcPlan(is.R, key);
  if (!p) return hzcKullan(key);
  const harc = hzcParca(p.kul) - hzcParca(p.geri);
  const kalan = Math.max(0, hzcToplam(key) - harc);
  const h = '<p class="eff" style="margin:0 0 6px"><b>' + kkEsc(is.ad) + '</b> · ' + kkL('kalan ', 'left ') + tm(Math.round(is.R)) + '</p>' +
    '<p class="eff" style="margin:0 0 4px">⏩ ' + kkL('Kullanılacak: ', 'Will use: ') + '<b>' + kkEsc(hzcKulYaz(p.kul)) + '</b>' + (hzcParca(p.geri) ? kkL(' (' + hzcKulYaz(p.geri) + ' geri döner)', ' (' + hzcKulYaz(p.geri) + ' returned)') : '') + '</p>' +
    '<p class="eff" style="margin:0 0 4px">' + (p.kismi ? '⏳ ' + kkL('İş ' + hzcSure(p.net) + ' kısalır (çantadakiler yetmiyor)', 'The job gets ' + hzcSure(p.net) + ' shorter (not enough in the bag)') : '✅ ' + kkL('İş hemen biter', 'The job finishes at once')) + '</p>' +
    '<p class="eff" style="margin:0 0 10px">🎒 ' + kkL('Çantada kalan: ', 'Left in bag: ') + '<b>' + (kalan ? hzcSure(kalan) : kkL('hiç', 'none')) + '</b></p>' +
    '<label class="kch" style="margin:0 0 10px"><input type="checkbox" id="hzcBug"> ' + kkL('Bugün tekrar sorma', 'Don’t ask again today') + '</label>' +
    '<div class="btns" style="gap:6px;justify-content:flex-end"><button class="sm g" data-mx="1">' + kkL('Vazgeç', 'Cancel') + '</button><button class="sm" data-hzk="1">⏩ ' + kkL('Kullan', 'Use') + '</button></div>';
  const pop = b && b.closest && b.closest('#kkPop');
  kkMAc('⏩ ' + kkL('Çantadan hızlandır', 'Speed up from bag'), h, function (e, bt) {
    if (!bt || !bt.dataset.hzk) return;
    const cb = document.getElementById('hzcBug'); if (cb && cb.checked) S.hzcOnay = hzcGun();
    kkMKapat(); hzcKullan(key);
    if (pop && typeof kkPopYaz === 'function') try { kkPopYaz(); } catch (x) { }
  });
  // 17.295: rehber parmağı onay penceresindeki ⏩ Kullan'a hemen geçsin (düğmenin tıklaması yakalama evresinde durdurulduğu için rehber ~1,5 sn sonra fark ediyordu)
  setTimeout(function () { try { _hdfT = 0; kkHedefRender(); turCiz(); } catch (x) { } }, 60);
}
/* Düğme */
// bina işi ücretsiz Bitir süresine girdiyse çanta kullanılmaz
function hzcBedava(key) { return key.slice(0, 2) === 'b:' && typeof kkBitirMi === 'function' && kkBitirMi(key.slice(2)); }
function hzcBtnYaz(b, key) {
  const is = !hzcBedava(key) && hzcIs(key), p = is && hzcPlan(is.R, key);
  const gizli = !p, tx = p ? (p.kismi ? '−' : '') + hzcSure(p.net) : '';
  if (b.hidden !== gizli) b.hidden = gizli;
  let sp = b.querySelector('span');
  if (!sp) { b.innerHTML = HZC_IK + '<span></span>'; sp = b.querySelector('span'); } // resim bir kez konur, yalnız yazı güncellenir (titreme yok)
  if (sp.textContent !== tx) sp.textContent = tx;
  const ti = p ? kkL('Çantadan hızlandır: ', 'Speed up from bag: ') + hzcKulYaz(p.kul) + (hzcParca(p.geri) ? kkL(' (' + hzcKulYaz(p.geri) + ' geri döner)', ' (' + hzcKulYaz(p.geri) + ' returned)') : '') : '';
  if (b.title !== ti) { b.title = ti; b.setAttribute('aria-label', ti); }
}
function hzcBtnHtml(key) {
  const is = !hzcBedava(key) && hzcIs(key), p = is && hzcPlan(is.R, key); if (!p) return '';
  return '<button class="sm hzc" type="button" data-hzc="' + key + '" title="' + kkEsc(kkL('Çantadan hızlandır: ', 'Speed up from bag: ') + hzcKulYaz(p.kul)) + '">' + HZC_IK + '<span>' + (p.kismi ? '−' : '') + hzcSure(p.net) + '</span></button>';
}
/* Altın ⚡ düğmelerinin yanına çanta düğmesi */
function hzcAnahtar(g) {
  if (g.dataset.sp) return 'b:' + g.dataset.sp;
  if (g.dataset.us) return 't:' + g.dataset.us;
  if (g.id === 'scs') return 't:sc';
  if (g.dataset.xs != null) return null;
  return null;
}
function hzcTick() {
  if (typeof S === 'undefined' || !S || !S.up) return;
  const varMi = hzcToplam() > 0;
  document.querySelectorAll('button[data-sp],#army button[data-us],#scl button[data-us],#scl button[data-xs]').forEach(function (g) {
    if (g.closest('#kkPop')) return;
    const key = hzcAnahtar(g); if (!key) return;
    let b = g.nextElementSibling;
    if (!b || !b.classList.contains('hzc')) {
      if (!varMi) return;
      b = document.createElement('button'); b.type = 'button'; b.className = 'sm hzc'; b.hidden = true; g.after(b);
    }
    if (b.dataset.hzc !== key) b.dataset.hzc = key;
    if (g.hidden || !varMi) { if (!b.hidden) b.hidden = true; return; }
    hzcBtnYaz(b, key);
  });
  hzcOtoTick();
}
/* Otomatik: yeni başlayan işleri hızlandır */
let _hzcGor = null;
function hzcIsler() {
  const L = {}, now = Date.now();
  for (const k in (S.up || {})) if (D[k] && S.up[k] > now) L['b:' + k] = 'b' + (S.lv[k] || 0);
  for (const k in (S.tr || {})) if (S.tr[k]) L['t:' + k] = S.tr[k].n;

  return L;
}
function hzcOtoTick() {
  const L = hzcIsler(), eski = _hzcGor; _hzcGor = L;
  if (!eski || !S.hzOto || !(hzcToplam() > 0)) return;
  for (const key in L) {
    const yeni = !(key in eski) || (key[0] === 't' ? L[key] > eski[key] : L[key] !== eski[key]);
    if (!yeni) continue;
    const is = hzcIs(key); if (!is || is.R < HZC_PARCA || hzcBedava(key) || (key[0] === 'b' && typeof kkBitirSn === 'function' && is.R <= kkBitirSn())) continue; // kısa ve ücretsiz bitecek işlere harcanmaz
    if (hzcKullan(key, true)) { _hzcGor = hzcIsler(); return; } // her turda bir iş
  }
}
/* Çanta sekmesinde otomatik anahtarı */
function hzcOtoHtml() {
  if (!(hzcToplam() > 0) && !S.hzOto) return '';
  return '<div class="hzo"><img src="kucuk-krallik/esya/hz60.webp" alt=""><span><b>' + kkL('Otomatik hızlandır', 'Auto speed-up') + '</b><small>' + kkL('Yeni başlayan inşaat, araştırma ve eğitim çantadaki hızlandırmalarla hemen biter (5 dakikadan kısa işler hariç). Her iş önce kendi türündeki (inşaat, araştırma, eğitim) hızlandırmaları, yetmezse geneli kullanır.', 'New builds, research and training finish on their own with speed-ups from your bag (jobs under 5 minutes excluded). Each job uses its own type (building, research, training) first, then general ones.') + '</small></span><button class="sm' + (S.hzOto ? '' : ' g') + '" type="button" data-hzo="1" aria-pressed="' + (S.hzOto ? 'true' : 'false') + '">' + (S.hzOto ? kkL('Açık', 'On') : kkL('Kapalı', 'Off')) + '</button></div>';
}
function hzcInit() {
  const st = document.createElement('style');
  st.textContent = ':root button.sm.hzc{background:linear-gradient(#8a6bd0,#5f43a3);color:#fff;border-color:#4a3286;box-shadow:0 2px 0 #3d2a70;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;gap:4px;padding-left:6px}:root button.sm.hzc[hidden]{display:none!important}' +
    '.hzci{width:22px;height:22px;object-fit:cover;border-radius:5px;flex:none;filter:drop-shadow(0 1px 1px rgba(0,0,0,.35))}' +
    '.hzo>img{width:40px;height:40px;object-fit:contain;flex:none}.hzo{display:flex;align-items:center;gap:10px;margin:0 0 10px;padding:8px 10px;border-radius:10px;background:var(--card2,rgba(0,0,0,.05))}.hzo>span{flex:1;min-width:0}.hzo b{display:block}.hzo small{display:block;color:var(--mute);font-size:12px;line-height:1.35}';
  document.head.appendChild(st);
  // tıklamalar: kartların kendi dinleyicilerinden önce yakala (Yükselt / Eğit tetiklenmesin)
  document.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('button[data-hzc],button[data-hzo]'); if (!b) return;
    e.stopPropagation(); e.preventDefault(); if (b.disabled) return;
    if (b.dataset.hzo) {
      S.hzOto = !S.hzOto; save();
      toast(S.hzOto ? kkL('⏩ Otomatik hızlandırma açık', '⏩ Auto speed-up on') : kkL('Otomatik hızlandırma kapalı', 'Auto speed-up off'));
      _hzcGor = null;
      try { if (typeof skCantaCiz === 'function') skCantaCiz(true); else cantaCiz(); } catch (er) { }
      return;
    }
    if (S.hzcOnay === hzcGun()) { hzcKullan(b.dataset.hzc); if (b.closest('#kkPop') && typeof kkPopYaz === 'function') kkPopYaz(); }
    else hzcOnayla(b.dataset.hzc, b);
  }, true);
  // çanta görünümüne otomatik anahtarını ekle
  if (typeof cantaIc === 'function' && !cantaIc._hzc) {
    const eski = cantaIc;
    cantaIc = function () { const h = eski.apply(this, arguments); if (cantaSek === 'd') return h; const o = hzcOtoHtml(); if (!o) return h; const i = h.indexOf('<div id="cantaV"'); return i < 0 ? h + o : h.slice(0, i) + o + h.slice(i); };
    cantaIc._hzc = 1;
  }
  setInterval(function () { try { hzcTick(); } catch (e) { } }, 500);
}
