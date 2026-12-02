/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · 12 sekme
   Sıra (4'lü üç satır):  Binalar · Kışla · Ordu · Savaş  /  Komutan · Lord · Araştırma · Tüccar  /  Görevler · Çanta · Arena · Profil
   · Kışla: asker kışlaları (Ordu'dan) ve savunma yapıları (Surlar, Gözcü kulesi, Revir; Binalar'dan).
   · Komutan: baş komutan, komutan kartları ve kahramanlar (Lord'dan).
   · Görevler: günlük görevler, günlük çark, görevler (Binalar'dan), sezon ödül yolu ve başarımlar (Profil'den).
   · Çanta: envanter ve dükkan (üst çubuktaki 🎒 düğmesinin yerine).
   Bölümler var olan yerlerinden taşınır; kimlikler değişmediği için her modül kendi alanını aynen çizmeye devam eder.
   Bir kod gizli sekmedeki bir öğeye kaydırmak isterse (scrollIntoView) önce o öğenin sekmesi açılır.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. sekmeInit icerikInit'in sonunda çağrılır. */

const SEKME = [
  ['b', 'Binalar', 'Buildings'], ['k', 'Kışla', 'Barracks'], ['o', 'Ordu', 'Army'], ['s', 'Savaş', 'War'],
  ['h', 'Komutan', 'Commander'], ['l', 'Lord', 'Lord'], ['r', 'Araştırma', 'Research'], ['t', 'Tüccar', 'Merchant'],
  ['g', 'Görevler', 'Quests'], ['c', 'Çanta', 'Bag'], ['a', 'Arena', 'Arena'], ['p', 'Profil', 'Profile']
];
const SEKME_SAVUNMA = ['wall', 'tower', 'revir'];

// bir bölümü (başlık + içeriği) bulup hedef bölmeye düz (açılır-kapanır olmayan) bölüm olarak taşır
function skTasi(bk, hedef) {
  const h = document.querySelector('.pane h2[data-bk="' + bk + '"]'); if (!h || !hedef) return false;
  const icerik = [], w = h.nextElementSibling;
  if (w && w.classList.contains('accw')) { Array.prototype.forEach.call(w.children, function (c) { icerik.push(c); }); w.remove(); }
  else { let n = w; while (n && n.tagName !== 'H2') { icerik.push(n); n = n.nextElementSibling; } }
  h.classList.remove('acch', 'col'); h.removeAttribute('role'); h.removeAttribute('tabindex'); h.removeAttribute('aria-expanded');
  hedef.appendChild(h); icerik.forEach(function (c) { if (c.style && c.style.display === 'none') c.style.display = ''; hedef.appendChild(c); });
  return true;
}
function skBolme(t, onceki) {
  let p = $('p-' + t); if (p) return p;
  p = document.createElement('div'); p.className = 'pane hide'; p.id = 'p-' + t; p.dataset.acc = '1';
  const o = onceki && $('p-' + onceki); if (o) o.after(p); else document.querySelector('.pane:last-of-type').after(p);
  return p;
}
function skBaslik(p, tr, en, bk) { const h = document.createElement('h2'); h.textContent = kkL(tr, en); if (bk) h.dataset.bk = bk; p.appendChild(h); return h; }

/* ---------- Çanta sekmesi ---------- */
let _skCantaY = null;
function skCantaCiz(zorla) {
  const p = $('cantaP'); if (!p) return;
  if (!zorla && p.offsetParent === null) return;
  const h = cantaIc(); if (zorla || p._h !== h) { p._h = h; p.innerHTML = h; }
}
function skCantaAcildi() {
  // yeni gelen eşyalar bu açılışta "YENİ" görünür, sekmedeki nokta söner
  _skCantaY = S.cantaY && Object.keys(S.cantaY).length ? S.cantaY : _skCantaY;
  S.cantaY = {};
  if (typeof cantaSek !== 'undefined' && cantaSek === 'd' && typeof dkGor === 'function') dkGor();
  skCantaCiz(true);
}
function skCantaYeni() { const Y = S.cantaY || {}; for (const k in Y) if (Y[k] > 0) return true; return false; }

function sekmeInit() {
  const nav = $('tabs'); if (!nav || $('p-k')) return;
  // 1) sekme düğmeleri: var olanlar yeniden sıralanır, yeniler eklenir (#kkMini ilk çocuk olarak kalır)
  SEKME.forEach(function (s) {
    let b = nav.querySelector('.tab[data-t="' + s[0] + '"]');
    if (!b) { b = document.createElement('button'); b.className = 'tab'; b.dataset.t = s[0]; b.textContent = kkL(s[1], s[2]); }
    nav.appendChild(b);
  });
  // 2) yeni bölmeler
  const pk = skBolme('k', 'b'), ph = skBolme('h', 's'), pg = skBolme('g', 't'), pc = skBolme('c', 'g');

  // Kışla: kışlalar + savunma yapıları
  skBaslik(pk, 'Kışlalar', 'Barracks', 'kislalar2');
  const l2 = $('list2'), eskiK = document.querySelector('.pane h2[data-bk="kislalar"]');
  if (l2) pk.appendChild(l2);
  if (eskiK) { const w = eskiK.nextElementSibling; if (w && w.classList.contains('accw')) w.remove(); eskiK.remove(); }
  skBaslik(pk, 'Savunma yapıları', 'Defensive buildings', 'savunmabina');
  let la = $('listA');
  if (!la) {
    la = document.createElement('section'); la.id = 'listA'; pk.appendChild(la);
    SEKME_SAVUNMA.forEach(function (k) { const c = $('c-' + k); if (c) la.appendChild(c); });
    la.addEventListener('click', function (e) { const b = e.target.closest('button'); if (b && typeof cardAct === 'function') cardAct(b); });
  }
  const not = document.createElement('p'); not.className = 'eff'; not.style.margin = '10px 2px 0';
  not.textContent = kkL('Revirdeki yaralılar ve iyileşme Savaş sekmesindeki Savunma bölümünde.', 'Wounded soldiers and healing are in the Defense section of the War tab.');
  pk.appendChild(not);

  // Komutan: baş komutan (+ komutan kartları) ve kahramanlar
  skTasi('komutan', ph);
  const kk = $('komkh'); if (kk && kk.closest('.pane') !== ph) { const kc = $('komk'); ph.appendChild(kk); if (kc) ph.appendChild(kc); }
  skTasi('kahraman', ph);

  // Görevler
  ['gorev', 'cark', 'gorevler', 'sezon', 'basarim'].forEach(function (bk) { skTasi(bk, pg); });

  // Çanta
  skBaslik(pc, 'Çanta', 'Bag', 'canta');
  const ck = document.createElement('article'); ck.className = 'card'; ck.id = 'cantaKart'; ck.innerHTML = '<div id="cantaP"></div>'; pc.appendChild(ck);
  ck.addEventListener('click', function (e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.cns) { cantaSek = b.dataset.cns; if (cantaSek === 'd' && typeof dkGor === 'function') dkGor(); skCantaCiz(true); return; }
    if (b.dataset.cnk) { cantaKullan(b.dataset.cnk); skCantaCiz(true); }
    else if (b.dataset.dka && typeof dkAl === 'function') { dkAl(b.dataset.dka); skCantaCiz(true); }
  });
  const eb = $('cantaBtn'); if (eb) eb.remove();

  // 3) sekme değişimi: bütün bölmeler (yeni olanlar dahil)
  nav.addEventListener('click', function (e) {
    const b = e.target.closest && e.target.closest('button.tab'); if (!b) return;
    document.querySelectorAll('.pane').forEach(function (p) { p.classList.toggle('hide', p.id !== 'p-' + b.dataset.t); });
    if (b.dataset.t === 'c') skCantaAcildi();
  });
  setInterval(function () { try { skCantaCiz(false); } catch (e) { } }, 1000);

  // 4) gizli sekmedeki bir öğeye kaydırılırsa önce o sekmeyi aç
  const siv = Element.prototype.scrollIntoView;
  if (!siv._kk) {
    const yeni = function () {
      const el = this, args = arguments;
      let p = null; try { p = el.closest && el.closest('.pane'); } catch (e) { }
      if (p && p.classList.contains('hide')) {
        const t = document.querySelector('.tab[data-t="' + p.id.slice(2) + '"]'); if (t) t.click();
        requestAnimationFrame(function () { requestAnimationFrame(function () { siv.apply(el, args); }); });
        return;
      }
      return siv.apply(el, args);
    };
    yeni._kk = 1; Element.prototype.scrollIntoView = yeni;
  }

  const st = document.createElement('style');
  st.textContent = '#listA{display:grid;gap:10px}';
  document.head.appendChild(st);
}
