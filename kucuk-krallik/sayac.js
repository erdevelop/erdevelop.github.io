/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Makaralı sayaç
   Kaynak sayıları atlamak yerine eski sayaçlar gibi rakam rakam yuvarlanır.
   · Hareketi CSS geçişi yapar (ekran kartı): her güncellemede yalnız değişen rakamın şeridi kayar; sürekli çizim yok.
   · Artışta rakamlar yukarı, azalışta aşağı döner. "Düşük" güç modunda geçiş kapanır.
   · Kaynak kartlarındaki asıl sayı (span) yerinde kalır, yalnız gözden gizlenir: başka kodlar onu okumaya devam eder. */
function kkOdoSayi(t) { const d = String(t).replace(/[^\d]/g, ''); return d ? +d : 0; }
function kkOdo(el, t) {
  t = String(t == null ? '' : t);
  if (el._v === t) return; const eski = el._v; el._v = t;
  const sekil = t.replace(/\d/g, '0');
  if (el._sekil !== sekil || !el._c) { // biçim değişti (basamak sayısı, birim): yeniden kur
    el._sekil = sekil; el._c = []; el.innerHTML = ''; el.classList.add('kkodo'); el.setAttribute('aria-label', t);
    for (const ch of t) {
      if (/\d/.test(ch)) {
        const w = document.createElement('span'); w.className = 'od'; w.setAttribute('aria-hidden', 'true');
        const st = document.createElement('i'); st.innerHTML = '0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9<br>0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9<br>0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9';
        st.className = 'nt'; st.style.transform = 'translateY(' + (-(10 + +ch) * 1.15) + 'em)';
        w.appendChild(st); el.appendChild(w); el._c.push({ st: st, d: +ch });
      } else { const s = document.createElement('span'); s.className = 'ods'; s.textContent = ch; el.appendChild(s); }
    }
    return;
  }
  el.setAttribute('aria-label', t);
  const yukari = kkOdoSayi(t) >= kkOdoSayi(eski); let j = 0;
  for (const ch of t) {
    if (!/\d/.test(ch)) continue;
    const c = el._c[j++], d = +ch; if (!c || d === c.d) continue;
    let hedef = 10 + d; // orta deste: 10..19
    if (yukari && d < c.d) hedef = 20 + d; // 9 → 0 geçişi yukarı döner
    if (!yukari && d > c.d) hedef = d; // 0 → 9 geçişi aşağı döner
    const st = c.st; clearTimeout(st._z);
    st.style.transition = 'none'; st.style.transform = 'translateY(' + (-(10 + c.d) * 1.15) + 'em)'; void st.offsetHeight; // başlangıç ortada
    st.style.transition = ''; st.classList.remove('nt'); st.style.transform = 'translateY(' + (-hedef * 1.15) + 'em)';
    if (hedef !== 10 + d) st._z = setTimeout(function () { st.classList.add('nt'); st.style.transform = 'translateY(' + (-(10 + d) * 1.15) + 'em)'; }, 820);
    c.d = d;
  }
}
// kaynak kartları: asıl sayının yanına makara kur, her çizimde eşitle
// kaynak kartları: çizim bittikten sonra (bir kare sonra) asıl sayıyı okuyup makarayı eşitle
var _kkSyR = 0;
function kkSayacRender() { if (!_kkSyR) _kkSyR = requestAnimationFrame(function () { _kkSyR = 0; kkSayacCiz(); }); }
function kkSayacCiz() {
  document.querySelectorAll('.res .chip b').forEach(function (b) {
    const v = b.querySelector(':scope > span:last-child'); if (!v || v.classList.contains('kkodo')) return;
    let o = b.querySelector(':scope > .kkodo'); if (!o) { o = document.createElement('span'); v.before(o); v.classList.add('kkodoH'); }
    kkOdo(o, v.textContent);
  });
}
function kkSayacInit() {
  const st = document.createElement('style');
  st.textContent = '.kkodo{display:inline-flex;align-items:flex-start;font-variant-numeric:tabular-nums;white-space:nowrap}.kkodo .od{display:inline-block;height:1.15em;line-height:1.15em;overflow:hidden;vertical-align:top}.kkodo .od i{display:block;font-style:normal;line-height:1.15em;transition:transform .8s cubic-bezier(.25,.6,.3,1);will-change:transform}.kkodo .od i.nt{transition:none}.kkodo .ods{line-height:1.15em}' +
    '.kkodoH{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;white-space:nowrap!important}' +
    'html.kkGucDusuk .kkodo .od i{transition:none!important}@media (prefers-reduced-motion:reduce){.kkodo .od i{transition:none!important}}';
  document.head.appendChild(st);
  kkSayacCiz();
}
