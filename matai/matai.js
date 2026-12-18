/*! © 2026 erdevelop · Matai · https://erdevelop.com/matai/ */
/* Matai: tek kutuya yazılanı anlayıp altında kart kart çözer.
   Sayısal hesap, birim ve matris: math.js (ana iş parçacığı). Türev dışındaki sembolik işler (integral, kök, çarpan,
   açılım, Taylor, toplam): Algebrite, cas.js işçisinde ve zaman aşımıyla. Hiçbir şey sunucuya gitmez. */
(function () {
  'use strict';
  const D = document, $ = s => D.querySelector(s);
  const M = window.math;
  if (!M) return;
  const MB = M.create(M.all); MB.config({ number: 'BigNumber', precision: 220 });
  [['knot', '1.852 km/h', ['knots', 'kn']], ['nmi', '1852 m', ['nauticalMile']], ['kcal', '4184 J', []], ['mph', '1 mile/h', []], ['donum', '1000 m^2', ['dekar']], ['cal', '4.184 J', ['calorie']], ['lightyear', '9460730472580800 m', ['ly']]]
    .forEach(([a, d, al]) => { try { M.createUnit(a, { definition: d, aliases: al }); } catch (e) { } });

  /* ---------------- yardımcılar ---------------- */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = '[\\p{L}\\d_]';
  const kelime = (w, f = 'giu') => new RegExp(`(?<!${L})(?:${w})(?!${L})`, f);
  const kucuk = s => s.toLocaleLowerCase('tr');
  const NUM = '(-?\\d+(?:[.,]\\d+)?)';
  const sayiOku = s => parseFloat(String(s).replace(',', '.'));

  function fmt(v, p = 12) {
    if (typeof v === 'number') {
      if (!isFinite(v)) return isNaN(v) ? 'tanımsız' : (v > 0 ? '∞' : '−∞');
      if (Number.isInteger(v) && Math.abs(v) < 1e21) return String(v);
      if (Math.abs(v) < 1e-12) return '0';
    }
    return M.format(v, { precision: p, lowerExp: -6, upperExp: 15 });
  }
  /* 1.5e+21 → 1.5 × 10²¹ */
  const ust = s => String(s).replace(/[-0-9]/g, c => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]);
  const fmtH = (v, p) => esc(fmt(v, p)).replace(/(-?[\d.]+)e\+?(-?\d+)/g, (m, a, b) => (a === '1' ? '' : a + ' × ') + '10<sup>' + b + '</sup>').replace(/^-/, '−');

  /* ---------------- güzel yazım (math.js ağacından HTML) ---------------- */
  const SEMBOL = { pi: 'π', Infinity: '∞', theta: 'θ', alpha: 'α', beta: 'β', gamma: 'γ', phi: 'φ', tau: 'τ', lambda: 'λ', mu: 'μ', omega: 'ω', sigma: 'σ', delta: 'δ' };
  const FAD = { log: 'ln', log10: 'log', asin: 'arcsin', acos: 'arccos', atan: 'arctan', gcd: 'EBOB', lcm: 'EKOK', cbrt: '∛' };
  const ac = n => (n && n.type === 'ParenthesisNode') ? ac(n.content) : n;
  function onc(n) {
    n = ac(n);
    if (n.type === 'OperatorNode') {
      if (n.fn === 'unaryMinus') return 3;
      if (n.op === '+' || n.op === '-') return 1;
      if (n.op === '*') return 2;
      if (n.op === '/') return 4.5;
      if (n.op === '^') return 4;
      if (n.op === '!') return 5;
      return 0;
    }
    if (n.type === 'ConstantNode' && typeof n.value === 'number' && n.value < 0) return 3;
    return 5;
  }
  const sar = (n, min) => onc(n) < min ? '(' + g(n) + ')' : g(n);
  const sabitMi = n => { n = ac(n); return n.type === 'ConstantNode' || (n.type === 'OperatorNode' && n.op === '/' && ac(n.args[0]).type === 'ConstantNode' && ac(n.args[1]).type === 'ConstantNode'); };
  const kesir = (a, b) => `<span class="kes"><span>${a}</span><span>${b}</span></span>`;
  function g(n) {
    n = ac(n);
    switch (n.type) {
      case 'ConstantNode': return typeof n.value === 'number' ? fmtH(n.value, 14) : esc(String(n.value));
      case 'SymbolNode': {
        const s = SEMBOL[n.name] || n.name;
        return n.name.length === 1 && /[a-zA-Z]/.test(n.name) && n.name !== 'e' && n.name !== 'i' ? `<i>${esc(s)}</i>` : esc(s);
      }
      case 'OperatorNode': {
        const [a, b] = n.args;
        if (n.fn === 'unaryMinus') return '−' + sar(a, 2.5);
        if (n.fn === 'unaryPlus') return g(a);
        if (n.op === '^') {
          const B = ac(b);
          if (B.type === 'OperatorNode' && B.op === '/' && ac(B.args[0]).value === 1 && ac(B.args[1]).value === 2) return '√' + `<span class="kok">${g(a)}</span>`;
          if (B.type === 'OperatorNode' && B.op === '/' && ac(B.args[0]).value === 1 && ac(B.args[1]).value === 3) return '∛' + `<span class="kok">${g(a)}</span>`;
          if (B.type === 'ConstantNode' && B.value === -1) return kesir('1', g(a));
          const A = ac(a);
          const taban = (A.type === 'FunctionNode' && A.args.length === 1 && /^(sin|cos|tan|cot|sec|csc|sinh|cosh|tanh)$/.test(A.fn.name || '')) ? null : null;
          return (onc(a) < 5 || A.type === 'OperatorNode' ? '(' + g(a) + ')' : g(a)) + '<sup>' + g(b) + '</sup>' + (taban || '');
        }
        if (n.op === '/') return kesir(g(a), g(b));
        if (n.op === '*') {
          /* (1/2)·√2 → √2/2 */
          const A = ac(a);
          if (A.type === 'OperatorNode' && A.op === '/' && sabitMi(A)) {
            const p = ac(A.args[0]).value, q = A.args[1];
            return kesir((p === 1 ? '' : g(A.args[0]) + ' ') + sar(b, 2), g(q));
          }
          const sol = sar(a, 2), sag = sar(b, 2);
          if (sabitMi(a) && !sabitMi(b) && !(ac(b).type === 'OperatorNode' && ac(b).fn === 'unaryMinus')) return sol + ' ' + sag;
          if (!sabitMi(a) && !sabitMi(b)) return sol + ' ' + sag;
          return sol + ' × ' + sag;
        }
        if (n.op === '+') {
          const B = ac(b);
          if (B.type === 'OperatorNode' && B.fn === 'unaryMinus') return g(a) + ' − ' + sar(B.args[0], 2);
          if (B.type === 'ConstantNode' && typeof B.value === 'number' && B.value < 0) return g(a) + ' − ' + fmtH(-B.value, 14);
          return g(a) + ' + ' + g(b);
        }
        if (n.op === '-') return g(a) + ' − ' + sar(b, 2);
        if (n.op === '!') return sar(a, 5) + '!';
        if (n.op === 'mod') return sar(a, 2) + ' mod ' + sar(b, 2);
        const OP = { '==': '=', '!=': '≠', '<=': '≤', '>=': '≥', '<': '<', '>': '>', 'to': '→' };
        if (OP[n.op]) return g(a) + ' ' + OP[n.op] + ' ' + g(b);
        return esc(n.toString());
      }
      case 'FunctionNode': {
        const ad = n.fn && n.fn.name || '';
        const A = n.args;
        if (ad === 'sqrt' && A.length === 1) return '√' + `<span class="kok">${g(A[0])}</span>`;
        if (ad === 'cbrt' && A.length === 1) return '∛' + `<span class="kok">${g(A[0])}</span>`;
        if (ad === 'abs' && A.length === 1) return '|' + g(A[0]) + '|';
        if (ad === 'exp' && A.length === 1) return 'e<sup>' + g(A[0]) + '</sup>';
        if (ad === 'factorial' && A.length === 1) return sar(A[0], 5) + '!';
        if (ad === 'log' && A.length === 2) return 'log<sub>' + g(A[1]) + '</sub>(' + g(A[0]) + ')';
        const isim = FAD[ad] || ad;
        return `<span class="fn">${esc(isim)}</span>(` + A.map(g).join(', ') + ')';
      }
      case 'ArrayNode':
        if (n.items.length && n.items.every(x => x.type === 'ArrayNode')) return '<table class="mat">' + n.items.map(r => '<tr>' + r.items.map(c => `<td>${g(c)}</td>`).join('') + '</tr>').join('') + '</table>';
        return '[' + n.items.map(g).join(', ') + ']';
      case 'AssignmentNode': return esc(n.toString());
      default: return esc(n.toString());
    }
  }
  function guzel(x) {
    try { return g(typeof x === 'string' ? M.parse(casTers(x)) : x); } catch (e) { return esc(String(x)); }
  }
  /* Algebrite yazımını math.js'e çevir (arctan → atan); log zaten doğal logaritma */
  const casTers = s => String(s).replace(/\barcsin\(/g, 'asin(').replace(/\barccos\(/g, 'acos(').replace(/\barctan\(/g, 'atan(');
  /* math.js ağacını Algebrite yazımına çevir */
  function casYaz(node) {
    const t = ac(node).transform(n => {
      if (n.type === 'FunctionNode') {
        const ad = n.fn.name, a = n.args;
        if (ad === 'asin' || ad === 'acos' || ad === 'atan') return new M.FunctionNode(new M.SymbolNode('arc' + ad.slice(1)), a);
        if (ad === 'log10') return M.parse(`log(${casYaz(a[0])})/log(10)`);
        if (ad === 'log' && a.length === 2) return M.parse(`log(${casYaz(a[0])})/log(${casYaz(a[1])})`);
        if (ad === 'cbrt') return M.parse(`(${casYaz(a[0])})^(1/3)`);
        if (ad === 'cot') return M.parse(`1/tan(${casYaz(a[0])})`);
        if (ad === 'sec') return M.parse(`1/cos(${casYaz(a[0])})`);
        if (ad === 'csc') return M.parse(`1/sin(${casYaz(a[0])})`);
      }
      if (n.type === 'SymbolNode' && n.name === 'e') return M.parse('exp(1)');
      return n;
    });
    return t.toString({ implicit: 'show' }).replace(/\s+/g, '');
  }

  /* ---------------- sembolik işçi ---------------- */
  let isci = null, isNo = 0; const bekleyen = {};
  function isciKur() {
    if (isci) return isci;
    try { isci = new Worker('cas.js?v=1'); } catch (e) { isci = null; return null; }
    isci.onmessage = e => { const b = bekleyen[e.data.id]; if (b) { delete bekleyen[e.data.id]; clearTimeout(b.t); b.coz(e.data.out); } };
    isci.onerror = () => { };
    return isci;
  }
  function cas(komutlar, sure = 5000) {
    return new Promise(coz => {
      const w = isciKur(); if (!w) return coz(komutlar.map(() => null));
      const id = ++isNo;
      bekleyen[id] = { coz, t: setTimeout(() => { delete bekleyen[id]; try { w.terminate(); } catch (e) { } isci = null; coz(komutlar.map(() => null)); }, sure) };
      w.postMessage({ id, komutlar });
    });
  }
  /* Algebrite liste çıktısı: "[a,b,c]" → ['a','b','c'] */
  function listeAc(s) {
    s = String(s).trim();
    if (!s.startsWith('[')) return [s];
    s = s.slice(1, -1); const out = []; let d = 0, b = '';
    for (const c of s) { if (c === '(' || c === '[') d++; if (c === ')' || c === ']') d--; if (c === ',' && d === 0) { out.push(b); b = ''; } else b += c; }
    if (b) out.push(b); return out;
  }
  const casSayi = s => { try { const v = M.evaluate(casTers(s)); return typeof v === 'number' ? v : (v && v.type === 'Complex' ? v : M.number(v)); } catch (e) { return NaN; } };

  /* ---------------- kartlar ---------------- */
  const kap = $('#sonuc');
  let tur = 0;
  function kart(baslik, html, o = {}) {
    const el = D.createElement('section'); el.className = 'pod' + (o.cls ? ' ' + o.cls : '');
    el.innerHTML = `<h2>${esc(baslik)}</h2><div class="ic">${html}</div>` + (o.kopya !== false ? `<button class="kopya" type="button" title="Kopyala" aria-label="Kopyala">⧉</button>` : '');
    if (o.duz !== undefined) el.dataset.duz = o.duz;
    if (o.once) kap.insertBefore(el, o.once); else kap.appendChild(el);
    return el;
  }
  /* sonradan dolacak kart: önce yer tutucu, sonra doldur ya da kaldır */
  function bekKart(baslik, o = {}) {
    const el = kart(baslik, '<span class="bekle">hesaplanıyor…</span>', o);
    const no = tur;
    return {
      el, doldur(html, duz) { if (no !== tur) return; el.querySelector('.ic').innerHTML = html; if (duz !== undefined) el.dataset.duz = duz; },
      sil() { if (no !== tur) return; el.remove(); }
    };
  }
  kap.addEventListener('click', e => {
    const b = e.target.closest('.kopya'); if (!b) return;
    const p = b.closest('.pod'); const t = p.dataset.duz || p.querySelector('.ic').innerText;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { b.textContent = '✓'; setTimeout(() => b.textContent = '⧉', 1200); }, () => { });
  });
  const satirlar = r => '<table class="tb">' + r.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('') + '</table>';
  const not = s => `<p class="not">${s}</p>`;

  /* ---------------- grafik ---------------- */
  const RENK = ['#5b4ee6', '#e0457b', '#1f9d7a', '#e08a1e'];
  function grafik(fns, o = {}) {
    const el = kart(o.baslik || 'Grafik', '<div class="gr"><canvas></canvas><div class="gr-ip" hidden></div><div class="gr-dg"><button type="button" data-z="1" aria-label="Yakınlaştır">+</button><button type="button" data-z="-1" aria-label="Uzaklaştır">−</button><button type="button" data-z="0" aria-label="Sıfırla">↺</button></div></div>' + (fns.length > 1 || o.lejant ? '<div class="lej">' + fns.map((f, i) => `<span><i style="background:${RENK[i % 4]}"></i>${f.ad}</span>`).join('') + '</div>' : ''), { kopya: false });
    const cv = el.querySelector('canvas'), ip = el.querySelector('.gr-ip'), ctx = cv.getContext('2d');
    let [x0, x1] = o.x || [-10, 10];
    /* y aralığı: uç değerleri at (asimptot), %3–%97 arası */
    function yBul(a, b) {
      const ys = [];
      for (const f of fns) for (let i = 0; i <= 400; i++) { const y = f.f(a + (b - a) * i / 400); if (isFinite(y)) ys.push(y); }
      (o.noktalar || []).forEach(p => isFinite(p[1]) && ys.push(p[1]));
      if (!ys.length) return [-1, 1];
      ys.sort((p, q) => p - q);
      let lo = ys[Math.floor(ys.length * .03)], hi = ys[Math.ceil(ys.length * .97) - 1];
      if (o.sifir !== false) { lo = Math.min(lo, 0); hi = Math.max(hi, 0); }
      if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
      const p = (hi - lo) * .12; return [lo - p, hi + p];
    }
    let [y0, y1] = yBul(x0, x1);
    const ilk = [x0, x1, y0, y1];
    let W = 0, H = 0, dpr = 1;
    function boyut() {
      dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = Math.round(Math.min(380, Math.max(220, W * .62)));
      cv.style.height = H + 'px'; cv.width = W * dpr; cv.height = H * dpr; ciz();
    }
    const adim = r => { const s = Math.pow(10, Math.floor(Math.log10(r / 6))); const n = r / s / 6; return s * (n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10); };
    const etiket = v => { const a = Math.abs(v); return a !== 0 && (a < 1e-3 || a >= 1e6) ? v.toExponential(1) : String(+v.toPrecision(6)); };
    let fare = null;
    function ciz() {
      const cs = getComputedStyle(D.documentElement);
      const C = { izg: cs.getPropertyValue('--m-izg').trim() || '#e6e6ee', eks: cs.getPropertyValue('--m-eks').trim() || '#888', yaz: cs.getPropertyValue('--m-soluk').trim() || '#777' };
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      const X = x => (x - x0) / (x1 - x0) * W, Y = y => H - (y - y0) / (y1 - y0) * H;
      const sx = adim(x1 - x0), sy = adim(y1 - y0);
      ctx.lineWidth = 1; ctx.strokeStyle = C.izg; ctx.beginPath();
      for (let v = Math.ceil(x0 / sx) * sx; v <= x1; v += sx) { ctx.moveTo(Math.round(X(v)) + .5, 0); ctx.lineTo(Math.round(X(v)) + .5, H); }
      for (let v = Math.ceil(y0 / sy) * sy; v <= y1; v += sy) { ctx.moveTo(0, Math.round(Y(v)) + .5); ctx.lineTo(W, Math.round(Y(v)) + .5); }
      ctx.stroke();
      const ax = Math.min(Math.max(X(0), 0), W), ay = Math.min(Math.max(Y(0), 0), H);
      ctx.strokeStyle = C.eks; ctx.beginPath(); ctx.moveTo(0, Math.round(ay) + .5); ctx.lineTo(W, Math.round(ay) + .5); ctx.moveTo(Math.round(ax) + .5, 0); ctx.lineTo(Math.round(ax) + .5, H); ctx.stroke();
      ctx.fillStyle = C.yaz; ctx.font = '11px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      const ly = ay > H - 16 ? ay - 15 : ay + 3;
      for (let v = Math.ceil(x0 / sx) * sx; v <= x1; v += sx) if (Math.abs(v) > sx / 2) ctx.fillText(etiket(v), X(v), ly);
      ctx.textAlign = ax < 30 ? 'left' : 'right'; ctx.textBaseline = 'middle';
      for (let v = Math.ceil(y0 / sy) * sy; v <= y1; v += sy) if (Math.abs(v) > sy / 2) ctx.fillText(etiket(v), ax < 30 ? ax + 4 : ax - 4, Y(v));
      /* integral alanı */
      if (o.alan) {
        const { f, a, b } = o.alan; ctx.fillStyle = 'rgba(91,78,230,.18)'; ctx.beginPath(); ctx.moveTo(X(a), Y(0));
        for (let i = 0; i <= 200; i++) { const x = a + (b - a) * i / 200, y = f(x); ctx.lineTo(X(x), Y(isFinite(y) ? Math.max(Math.min(y, y1 + (y1 - y0)), y0 - (y1 - y0)) : 0)); }
        ctx.lineTo(X(b), Y(0)); ctx.closePath(); ctx.fill();
      }
      fns.forEach((fn, k) => {
        ctx.strokeStyle = RENK[k % 4]; ctx.lineWidth = 2.2; ctx.beginPath();
        let on = null, ac2 = false; const n = Math.ceil(W * 1.5);
        for (let i = 0; i <= n; i++) {
          const x = x0 + (x1 - x0) * i / n, y = fn.f(x);
          if (!isFinite(y)) { ac2 = false; on = null; continue; }
          const py = Y(y);
          if (on !== null && Math.abs(py - on) > H * 1.5) ac2 = false;
          const cy = Math.max(-H, Math.min(2 * H, py));
          if (ac2) ctx.lineTo(i / n * W, cy); else ctx.moveTo(i / n * W, cy);
          ac2 = true; on = py;
        }
        ctx.stroke();
      });
      (o.noktalar || []).forEach(([x, y, r]) => {
        if (!isFinite(x) || !isFinite(y)) return;
        ctx.fillStyle = r || RENK[0]; ctx.beginPath(); ctx.arc(X(x), Y(y), 4, 0, 7); ctx.fill();
      });
      if (fare) {
        const x = x0 + fare / W * (x1 - x0);
        ctx.strokeStyle = C.eks; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(fare + .5, 0); ctx.lineTo(fare + .5, H); ctx.stroke(); ctx.setLineDash([]);
        const parca = [`x = ${etiket(x)}`];
        fns.forEach((fn, k) => { const y = fn.f(x); if (isFinite(y)) { ctx.fillStyle = RENK[k % 4]; ctx.beginPath(); ctx.arc(fare, Y(y), 3.5, 0, 7); ctx.fill(); parca.push(`<b style="color:${RENK[k % 4]}">${fns.length > 1 ? esc(fn.kisa || 'y' + (k + 1)) : 'y'} = ${esc(etiket(y))}</b>`); } });
        ip.innerHTML = parca.join(' · '); ip.hidden = false;
      } else ip.hidden = true;
    }
    /* kaydır / yakınlaştır */
    const P = new Map(); let son = null;
    const yak = (k, cx, cy) => { const fx = x0 + cx / W * (x1 - x0), fy = y0 + (1 - cy / H) * (y1 - y0); x0 = fx + (x0 - fx) * k; x1 = fx + (x1 - fx) * k; y0 = fy + (y0 - fy) * k; y1 = fy + (y1 - fy) * k; ciz(); };
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.offsetX, e.offsetY]); son = null; });
    cv.addEventListener('pointermove', e => {
      if (!P.has(e.pointerId)) { if (e.pointerType === 'mouse') { fare = e.offsetX; ciz(); } return; }
      const eski = P.get(e.pointerId); P.set(e.pointerId, [e.offsetX, e.offsetY]);
      if (P.size === 1) {
        const dx = (e.offsetX - eski[0]) / W * (x1 - x0), dy = (e.offsetY - eski[1]) / H * (y1 - y0);
        x0 -= dx; x1 -= dx; y0 += dy; y1 += dy; fare = e.pointerType === 'mouse' ? e.offsetX : null; ciz();
      } else if (P.size === 2) {
        const [a, b] = [...P.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (son) yak(son / d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); son = d;
      }
    });
    const birak = e => { P.delete(e.pointerId); son = null; };
    cv.addEventListener('pointerup', birak); cv.addEventListener('pointercancel', birak);
    cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { fare = null; ciz(); } });
    cv.addEventListener('wheel', e => { e.preventDefault(); yak(e.deltaY > 0 ? 1.15 : 1 / 1.15, e.offsetX, e.offsetY); }, { passive: false });
    el.querySelector('.gr-dg').addEventListener('click', e => {
      const z = e.target.closest('button'); if (!z) return; const k = +z.dataset.z;
      if (k === 0) { [x0, x1, y0, y1] = ilk; ciz(); } else yak(k > 0 ? 1 / 1.4 : 1.4, W / 2, H / 2);
    });
    requestAnimationFrame(boyut);
    new ResizeObserver(() => { if (cv.clientWidth !== W) boyut(); }).observe(cv);
    return el;
  }

  /* ---------------- sayı kuramı (BigInt) ---------------- */
  const babs = n => n < 0n ? -n : n;
  function mpow(b, e, m) { let r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; }
  const KP = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];
  function asalMi(n) {
    if (n < 2n) return false;
    for (const p of KP) { if (n === p) return true; if (n % p === 0n) return false; }
    let d = n - 1n, s = 0; while (!(d & 1n)) { d >>= 1n; s++; }
    for (const a of KP) {
      let x = mpow(a, d, n); if (x === 1n || x === n - 1n) continue;
      let ok = false; for (let r = 1; r < s; r++) { x = x * x % n; if (x === n - 1n) { ok = true; break; } }
      if (!ok) return false;
    }
    return true;
  }
  const gcdB = (a, b) => { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a; };
  function rho(n, bitis) {
    if (n % 2n === 0n) return 2n;
    for (let c = 1n; c < 40n; c++) {
      let x = 2n, y = 2n, d = 1n; const f = v => (v * v + c) % n;
      while (d === 1n) { x = f(x); y = f(f(y)); d = gcdB(x - y, n); if (performance.now() > bitis) return null; }
      if (d !== n) return d;
    }
    return null;
  }
  /* çarpanlar: Map(asal → üs); süre biterse tamam=false */
  function carpanla(n, ms = 600) {
    n = babs(n); const c = new Map(); let tamam = true; const ekle = (p, k = 1) => c.set(p, (c.get(p) || 0) + k);
    if (n < 2n) return { c, tamam };
    for (let p = 2n; p < 2000n; p += (p === 2n ? 1n : 2n)) { while (n % p === 0n) { ekle(p); n /= p; } if (p * p > n) break; }
    const bitis = performance.now() + ms, yigin = n > 1n ? [n] : [];
    while (yigin.length) {
      const m = yigin.pop();
      if (m === 1n) continue;
      if (asalMi(m)) { ekle(m); continue; }
      const d = rho(m, bitis);
      if (!d) { ekle(m); tamam = false; continue; }
      yigin.push(d, m / d);
    }
    return { c: new Map([...c].sort((a, b) => a[0] < b[0] ? -1 : 1)), tamam };
  }
  const BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  const GRUP = ['', 'bin', 'milyon', 'milyar', 'trilyon', 'katrilyon', 'kentilyon', 'seksilyon', 'septilyon', 'oktilyon', 'nonilyon', 'desilyon'];
  function yaziTr(n) {
    if (n === 0n) return 'sıfır'; if (n < 0n) return 'eksi ' + yaziTr(-n);
    const s = n.toString(); if (s.length > 36) return null;
    const gr = []; for (let i = s.length; i > 0; i -= 3) gr.unshift(+s.slice(Math.max(0, i - 3), i));
    const out = [];
    gr.forEach((v, i) => {
      if (!v) return; const k = gr.length - 1 - i, y = Math.floor(v / 100), o = Math.floor(v / 10) % 10, b = v % 10;
      const p = [y ? (y > 1 ? BIR[y] + ' ' : '') + 'yüz' : '', ON[o], BIR[b]].filter(Boolean).join(' ');
      out.push(k === 1 && v === 1 ? 'bin' : p + (k ? ' ' + GRUP[k] : ''));
    });
    return out.join(' ');
  }
  const EB = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], EO = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const EG = ['', 'thousand', 'million', 'billion', 'trillion', 'quadrillion', 'quintillion', 'sextillion', 'septillion', 'octillion', 'nonillion', 'decillion'];
  function yaziEn(n) {
    if (n === 0n) return 'zero'; if (n < 0n) return 'minus ' + yaziEn(-n);
    const s = n.toString(); if (s.length > 36) return null;
    const gr = []; for (let i = s.length; i > 0; i -= 3) gr.unshift(+s.slice(Math.max(0, i - 3), i));
    const out = [];
    gr.forEach((v, i) => {
      if (!v) return; const k = gr.length - 1 - i, y = Math.floor(v / 100), r = v % 100;
      const p = [y ? EB[y] + ' hundred' : '', r < 20 ? EB[r] : EO[Math.floor(r / 10)] + (r % 10 ? '-' + EB[r % 10] : '')].filter(Boolean).join(' ');
      out.push(p + (k ? ' ' + EG[k] : ''));
    });
    return out.join(' ');
  }
  function roma(n) {
    if (n < 1 || n > 3999) return null; let s = '';
    [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].forEach(([v, r]) => { while (n >= v) { s += r; n -= v; } });
    return s;
  }
  function romaOku(s) {
    const V = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }; let t = 0;
    for (let i = 0; i < s.length; i++) { const a = V[s[i]], b = V[s[i + 1]] || 0; t += a < b ? -a : a; }
    return roma(t) === s ? t : null;
  }
  const isqrt = n => { if (n < 2n) return n; let x = BigInt('0x1' + '0'.repeat(Math.ceil(n.toString(16).length / 2))); while (true) { const y = (x + n / x) >> 1n; if (y >= x) break; x = y; } while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x; };
  const iroot3 = n => { if (n < 2n) return n; let x = BigInt('0x1' + '0'.repeat(Math.ceil(n.toString(16).length / 3) + 1)); while (true) { const y = (2n * x + n / (x * x)) / 3n; if (y >= x) break; x = y; } for (let i = -2n; i <= 2n; i++) if (x + i > 0n && (x + i) ** 3n === n) return x + i; return null; };
  const ustYaz = c => [...c].map(([p, k]) => p + (k > 1 ? '<sup>' + k + '</sup>' : '')).join(' × ');
  const ustDuz = c => [...c].map(([p, k]) => p + (k > 1 ? '^' + k : '')).join(' × ');
  function sonrakiAsal(n, yon) { let m = n + BigInt(yon); for (let i = 0; i < 20000; i++, m += BigInt(yon)) { if (m < 2n) return null; if (asalMi(m)) return m; } return null; }

  function tamSayiKartlari(n, baslikSonuc) {
    const a = babs(n), s = n.toString();
    const nn = Number(n);
    if (baslikSonuc !== false) kart('Sonuç', `<div class="buyuk">${esc(s.length > 30 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : s)}</div>`, { duz: s });
    const { c, tamam } = carpanla(n);
    const asal = a > 1n && c.size === 1 && [...c.values()][0] === 1 && tamam;
    if (a > 1n) kart('Asal çarpanlar', (asal ? `<b>${a}</b> bir asal sayıdır.` : ustYaz(c) + (tamam ? '' : not('Son çarpan çok büyük; ayrılamadı (asal olmayabilir).'))) + (n < 0n ? not('İşaret: −1') : ''), { duz: asal ? s : ustDuz(c) });
    /* bölenler */
    if (a > 0n && tamam) {
      let sayi = 1n, top = 1n; for (const [p, k] of c) { sayi *= BigInt(k + 1); let t = 0n, q = 1n; for (let i = 0; i <= k; i++) { t += q; q *= p; } top *= t; }
      let liste = '';
      if (sayi <= 120n) {
        let d = [1n]; for (const [p, k] of c) { const yeni = []; let q = 1n; for (let i = 0; i <= k; i++) { d.forEach(x => yeni.push(x * q)); q *= p; } d = yeni; }
        d.sort((x, y) => x < y ? -1 : 1); liste = '<p class="liste">' + d.join(', ') + '</p>';
      }
      kart('Bölenler', liste + satirlar([['Bölen sayısı', String(sayi)], ['Bölenlerin toplamı', String(top)]]));
      const ozellik = [];
      ozellik.push(n % 2n === 0n ? 'çift sayı' : 'tek sayı');
      if (a > 1n) ozellik.push(asal ? '<b>asal</b>' : 'bileşik (asal değil)');
      const k2 = isqrt(a); if (k2 * k2 === a) ozellik.push(`tam kare (${k2}²)`);
      const k3 = iroot3(a); if (k3 !== null && a > 1n) ozellik.push(`tam küp (${k3}³)`);
      if (a > 1n && top - a === a) ozellik.push('<b>mükemmel sayı</b> (bölenlerinin toplamı kendisi)');
      if (s.replace('-', '') === s.replace('-', '').split('').reverse().join('') && a > 9n) ozellik.push('palindrom (tersten de aynı)');
      const fib = v => { const t1 = 5n * v * v + 4n, t2 = 5n * v * v - 4n; const q = isqrt(t1), r = t2 >= 0n ? isqrt(t2) : 0n; return q * q === t1 || r * r === t2; };
      if (a < 10n ** 40n && fib(a)) ozellik.push('Fibonacci sayısı');
      let f = 1n, i = 1n; while (f < a) { i++; f *= i; } if (f === a && a > 2n) ozellik.push(`faktöriyel (${i}!)`);
      const ucgen = 8n * a + 1n, uk = isqrt(ucgen); if (uk * uk === ucgen && a > 2n) ozellik.push('üçgensel sayı');
      kart('Özellikler', '<ul class="mad">' + ozellik.map(x => `<li>${x}</li>`).join('') + '</ul>');
    }
    /* tabanlar */
    const tab = [['İkilik (2)', n.toString(2)], ['Sekizlik (8)', n.toString(8)], ['On altılık (16)', n.toString(16).toUpperCase()], ['Otuz altılık (36)', n.toString(36).toUpperCase()]];
    const r = n > 0n && n < 4000n ? roma(nn) : null; if (r) tab.push(['Roma rakamı', r]);
    kart('Başka tabanlarda', satirlar(tab.map(([a, b]) => [a, `<code>${esc(b.length > 90 ? b.slice(0, 90) + '…' : b)}</code>`])));
    const yt = yaziTr(n), ye = yaziEn(n);
    if (yt) kart('Yazıyla', satirlar([['Türkçe', esc(yt)], ['İngilizce', esc(ye)]]));
    const rakam = s.replace('-', '');
    const sat = [['Basamak sayısı', String(rakam.length)], ['Rakamları toplamı', String([...rakam].reduce((t, d) => t + +d, 0))]];
    if (a < 10n ** 15n && a > 0n) { const kk = Math.sqrt(Number(a)); sat.push(['Karekök', (n < 0n ? '' : '') + fmtH(kk, 12) + (n < 0n ? ' i' : '')]); }
    if (a > 1n && a < 10n ** 30n) { const o = sonrakiAsal(n, -1), sn = sonrakiAsal(n, 1); sat.push(['Önceki asal', o ? String(o) : '—'], ['Sonraki asal', sn ? String(sn) : '—']); }
    kart('Sayı bilgisi', satirlar(sat));
  }

  /* kesirli sayının devirli açılımı: 7/12 → 0.58(3) */
  function devirli(p, q) {
    const neg = (p < 0n) !== (q < 0n); p = babs(p); q = babs(q);
    const tam = p / q; let r = p % q; const gor = new Map(); let d = '';
    while (r && !gor.has(r) && d.length < 120) { gor.set(r, d.length); r *= 10n; d += (r / q).toString(); r %= q; }
    if (!r) return (neg ? '−' : '') + tam + (d ? '.' + d : '');
    if (!gor.has(r)) return null;
    const i = gor.get(r);
    return (neg ? '−' : '') + tam + '.' + d.slice(0, i) + `<span class="devir">${d.slice(i)}</span>`;
  }

  /* ---------------- girdi düzeltme ---------------- */
  /* üst düzeyde virgül sayısı */
  function ustBol(s, ayirici = ',') {
    const out = []; let d = 0, b = '';
    for (const c of s) { if ('([{'.includes(c)) d++; if (')]}'.includes(c)) d--; if (c === ayirici && d === 0) { out.push(b); b = ''; } else b += c; }
    out.push(b); return out;
  }
  function duzelt(s) {
    s = s.trim()
      .replace(/[×✕⋅·]/g, '*').replace(/÷/g, '/').replace(/[−–—]/g, '-').replace(/²/g, '^2').replace(/³/g, '^3')
      .replace(/∛/g, 'cbrt').replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/∞/g, 'Infinity').replace(/≠/g, '!=').replace(/≤/g, '<=').replace(/≥/g, '>=')
      .replace(/[°º]\s*C\b/g, ' degC').replace(/[°º]\s*F\b/g, ' degF').replace(/[°º]/g, ' deg').replace(/\s+/g, ' ');
    /* sqrt2 → sqrt(2), sqrt x → sqrt(x) */
    s = s.replace(/\b(sqrt|cbrt|sin|cos|tan|cot|ln|log|exp|abs)\s*(\d+(?:\.\d+)?|[a-z])(?![\w(])/gi, '$1($2)');
    /* fonksiyon adları */
    const ad = [['karekök|karekok|kök|kok', 'sqrt'], ['küpkök|kupkok', 'cbrt'], ['ebob', 'gcd'], ['ekok', 'lcm'], ['mutlak', 'abs'], ['arcsin', 'asin'], ['arccos', 'acos'], ['arctan|arctg', 'atan'], ['tg', 'tan'], ['cotg|cotan', 'cot'], ['mod', 'mod']];
    ad.forEach(([a, b]) => { s = s.replace(kelime(a), b); });
    /* log → 10 tabanı, ln → doğal (math.js'te log doğaldır) */
    s = s.replace(/(?<![\w.])log\s*\(/g, (m0, i) => { let d = 0; for (let j = i + m0.length; j < s.length; j++) { const c = s[j]; if (c === '(' || c === '[') d++; else if (c === ')' || c === ']') { if (!d) break; d--; } else if (c === ',' && !d) return 'log('; } return 'log10('; }).replace(/(?<![\w.])lg\s*\(/g, 'log10(').replace(/(?<![\w.])ln\s*\(/g, 'log(');
    /* 3 x 4 → 3*4 */
    s = s.replace(/(\d)\s+x\s+(\d)/g, '$1*$2');
    /* tek virgül ondalık: 3,5 + 2 → 3.5 + 2 (ama ebob(12,18) ve listeler değil) */
    if (ustBol(s).length === 2 && /^[^(\[]*\d,\d/.test(s) && !/,\s/.test(s)) s = s.replace(/(\d),(\d)/, '$1.$2');
    else if (ustBol(s).length > 2 && !/,\s/.test(s) && /[+\-*/^]/.test(s) && ustBol(s).every((p, i, a) => i === a.length - 1 || /\d$/.test(p) && /^\d/.test(a[i + 1]))) s = ustBol(s).reduce((t, p, i) => i ? t + '.' + p : p, '');
    return s;
  }
  /* Türkçe eklerin kesmesi: 250'nin → 250 */
  const ekSil = s => s.replace(/(\S)['’`][a-zçğıöşü]+/gi, '$1');
  /* Türkçe birim adları */
  const BIRIM = [
    ['km/sa|km/saat|kmh', 'km/h'], ['mil/sa|mph', 'mph'],
    ['kilometrekare|km2', 'km^2'], ['metrekare|m2', 'm^2'], ['santimetrekare|cm2', 'cm^2'], ['metreküp|m3', 'm^3'], ['santimetreküp|cm3', 'cm^3'],
    ['kilometre', 'km'], ['santimetre|santim', 'cm'], ['milimetre', 'mm'], ['mikrometre|mikron', 'um'], ['nanometre', 'nm'], ['metre', 'm'],
    ['deniz mili', 'nmi'], ['mil', 'mile'], ['inç|inc|inch|parmak', 'inch'], ['ayak|fit|feet|foot', 'ft'], ['yarda|yard', 'yd'], ['ışık yılı|isik yili', 'lightyear'],
    ['kilogram|kilo', 'kg'], ['miligram', 'mg'], ['gram', 'g'], ['ton', 'tonne'], ['libre|pound|pounds|lbs', 'lb'], ['ons|ounce', 'oz'],
    ['mililitre', 'mL'], ['litre|lt', 'L'], ['galon|gallon', 'gal'], ['bardak', 'cup'],
    ['milisaniye', 'ms'], ['saniye|sn', 's'], ['dakika|dk|min', 'minute'], ['saat|sa', 'h'], ['gün', 'day'], ['hafta', 'week'], ['yıl|sene', 'year'],
    ['santigrat|celsius|selsiyus', 'degC'], ['fahrenayt|fahrenhayt|fahrenheit', 'degF'], ['kelvin', 'K'], ['derece', 'deg'], ['radyan', 'rad'],
    ['hektar', 'hectare'], ['dönüm|donum|dekar', 'donum'], ['akre|acre', 'acre'],
    ['terabayt|tb', 'TB'], ['gigabayt|gb', 'GB'], ['megabayt|mb', 'MB'], ['kilobayt|kb', 'kB'], ['bayt', 'byte'], ['bit', 'bit'],
    ['beygir|beygirgücü|bg', 'hp'], ['kilovat|kilowatt|kw', 'kW'], ['vat|watt', 'W'], ['kilokalori', 'kcal'], ['kalori', 'cal'], ['jul|joule', 'J'],
    ['kilovatsaat|kwh', 'kWh'], ['atmosfer', 'atm'], ['paskal|pascal', 'Pa'], ['newton', 'N'], ['volt', 'V'], ['amper', 'A'], ['ohm', 'ohm'],
    ['km/sa|km/saat|kmh', 'km/h'], ['mil/sa|mph', 'mph'], ['knot|knots|deniz mili/saat|kn', 'knot']
  ];
  function birimCevir(s) {
    let t = ' ' + s + ' ';
    BIRIM.forEach(([a, b]) => { t = t.replace(kelime(a), b); });
    return t.trim();
  }

  /* ---------------- sınıflandırıcılar ---------------- */
  /* değişkenler (fonksiyon adları hariç) */
  const SABIT = new Set(['pi', 'e', 'i', 'Infinity', 'NaN', 'tau', 'phi', 'true', 'false']);
  function degiskenler(node) {
    const v = new Set();
    node.traverse((n, yol, ust) => { if (n.type === 'SymbolNode' && !(ust && ust.type === 'FunctionNode' && yol === 'fn') && !SABIT.has(n.name)) v.add(n.name); });
    return [...v].sort((a, b) => (a === 'x' ? -1 : b === 'x' ? 1 : a < b ? -1 : 1));
  }
  const derle = (node, v) => { const c = node.compile(); return x => { try { const r = c.evaluate({ [v]: x }); return typeof r === 'number' ? r : (r && r.type === 'Complex' ? (Math.abs(r.im) < 1e-12 ? r.re : NaN) : NaN); } catch (e) { return NaN; } }; };
  /* sayısal kök bulma */
  function kokBul(f, a, b, n = 4000) {
    const k = []; let px = a, py = f(a);
    const ekle = x => { if (!k.some(y => Math.abs(y - x) < 1e-6 * Math.max(1, Math.abs(x)))) k.push(x); };
    for (let i = 1; i <= n; i++) {
      const x = a + (b - a) * i / n, y = f(x);
      if (isFinite(py) && isFinite(y)) {
        if (py === 0) ekle(px);
        else if (py * y < 0) {
          let lo = px, hi = x, flo = py;
          for (let j = 0; j < 80; j++) { const m = (lo + hi) / 2, fm = f(m); if (!isFinite(fm)) break; if (fm * flo <= 0) hi = m; else { lo = m; flo = fm; } }
          const r = (lo + hi) / 2; if (Math.abs(f(r)) < 1e-6 * (1 + Math.abs(py) + Math.abs(y))) ekle(r);
        }
      }
      px = x; py = y;
      if (k.length > 30) break;
    }
    /* dokunan kökler (x² gibi) */
    for (let i = 1; i < n; i += 1) {
      const x = a + (b - a) * i / n, h = (b - a) / n, y = f(x), y1 = f(x - h), y2 = f(x + h);
      if (Math.abs(y) < Math.abs(y1) && Math.abs(y) < Math.abs(y2) && Math.abs(y) < 1e-3) {
        let lo = x - h, hi = x + h; for (let j = 0; j < 100; j++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (Math.abs(f(m1)) < Math.abs(f(m2))) hi = m2; else lo = m1; }
        const r = (lo + hi) / 2; if (Math.abs(f(r)) < 1e-10) ekle(r);
      }
    }
    return k.sort((p, q) => p - q).map(x => Math.abs(x) < 1e-10 ? 0 : x);
  }
  /* Durand–Kerner: polinomun tüm (karmaşık) kökleri; c: düşükten yükseğe katsayılar */
  function polKok(c) {
    c = c.slice(); while (c.length && Math.abs(c[c.length - 1]) < 1e-14) c.pop();
    const n = c.length - 1; if (n < 1) return [];
    const a = c.map(x => x / c[n]);
    const C = (re, im) => ({ re, im }), mul = (p, q) => C(p.re * q.re - p.im * q.im, p.re * q.im + p.im * q.re), sub = (p, q) => C(p.re - q.re, p.im - q.im), div = (p, q) => { const d = q.re * q.re + q.im * q.im; return C((p.re * q.re + p.im * q.im) / d, (p.im * q.re - p.re * q.im) / d); };
    const P = z => { let r = C(1, 0); for (let i = n - 1; i >= 0; i--) r = C(r.re * z.re - r.im * z.im + a[i], r.re * z.im + r.im * z.re); return r; };
    const R = 1 + Math.max(...a.slice(0, n).map(Math.abs));
    let z = Array.from({ length: n }, (_, k) => C(R * .9 * Math.cos(2 * Math.PI * k / n + .4), R * .9 * Math.sin(2 * Math.PI * k / n + .4)));
    for (let it = 0; it < 800; it++) {
      let deg = 0;
      z = z.map((zi, i) => { let d = C(1, 0); z.forEach((zj, j) => { if (i !== j) d = mul(d, sub(zi, zj)); }); const yeni = sub(zi, div(P(zi), d)); deg = Math.max(deg, Math.hypot(yeni.re - zi.re, yeni.im - zi.im)); return yeni; });
      if (deg < 1e-14) break;
    }
    return z.map(r => C(Math.abs(r.re) < 1e-10 ? 0 : r.re, Math.abs(r.im) < 1e-9 * Math.max(1, Math.abs(r.re)) ? 0 : r.im)).sort((p, q) => (p.im !== 0) - (q.im !== 0) || p.re - q.re || p.im - q.im);
  }
  const kmpH = r => r.im === 0 ? fmtH(r.re) : r.re === 0 ? (r.im === 1 ? '' : r.im === -1 ? '−' : fmtH(r.im)) + ' <i>i</i>' : Math.abs(r.im) === 1 ? fmtH(r.re) + (r.im < 0 ? ' − ' : ' + ') + '<i>i</i>' : fmtH(r.re) + (r.im < 0 ? ' − ' : ' + ') + fmtH(Math.abs(r.im)) + ' <i>i</i>';
  function polKatsayi(node, v) {
    try { const r = M.rationalize(node, {}, true); if (r.coefficients && r.coefficients.length && r.variables.length === 1 && r.variables[0] === v && ac(r.denominator || M.parse('1')).toString() === '1') return r.coefficients.map(Number); } catch (e) { }
    return null;
  }
  /* aralık seçimi: köklerin çevresi */
  function aralik(kokler) {
    const r = kokler.filter(isFinite);
    if (!r.length) return [-10, 10];
    let lo = Math.min(...r), hi = Math.max(...r); const sp = Math.max(hi - lo, 2);
    lo -= sp * .6; hi += sp * .6;
    if (lo > 0 && lo < sp * 2) lo = -sp * .2; if (hi < 0 && -hi < sp * 2) hi = sp * .2;
    return [lo, hi];
  }

  /* ---------- 1. renk ---------- */
  function renkDene(s) {
    let r, gg, b; const t = s.trim();
    let m = t.match(/^#?([0-9a-f]{6}|[0-9a-f]{3})$/i);
    if (m && (t.startsWith('#') || /[a-f]/i.test(m[1]) && m[1].length === 6 && !/^0[bx]/i.test(t))) { let h = m[1]; if (h.length === 3) h = h.replace(/./g, c => c + c); [r, gg, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); }
    else if ((m = t.match(/^rgb\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/i))) [r, gg, b] = m.slice(1).map(Number);
    else return false;
    if ([r, gg, b].some(x => x > 255)) return false;
    const hex = '#' + [r, gg, b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
    const R = r / 255, G = gg / 255, B = b / 255, mx = Math.max(R, G, B), mn = Math.min(R, G, B), l = (mx + mn) / 2, d = mx - mn;
    let h = 0, sa = 0; if (d) { sa = d / (1 - Math.abs(2 * l - 1)); h = mx === R ? ((G - B) / d) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4; h = Math.round(h * 60 + 360) % 360; }
    const k = 1 - mx, cmyk = k === 1 ? [0, 0, 0, 100] : [(1 - R - k) / (1 - k), (1 - G - k) / (1 - k), (1 - B - k) / (1 - k), k].map(x => Math.round(x * 100));
    const lum = x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }, Lm = .2126 * lum(r) + .7152 * lum(gg) + .0722 * lum(b);
    const kont = (a, c) => ((Math.max(a, c) + .05) / (Math.min(a, c) + .05)).toFixed(2);
    const tum = '#' + [255 - r, 255 - gg, 255 - b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
    const ton = f => '#' + [r, gg, b].map(x => Math.round(f > 0 ? x + (255 - x) * f : x * (1 + f)).toString(16).padStart(2, '0')).join('').toUpperCase();
    kart('Girdi yorumu', 'renk ' + esc(hex));
    kart('Renk', `<div class="renk" style="background:${hex}"></div>`, { duz: hex });
    kart('Renk kodları', satirlar([['HEX', hex], ['RGB', `rgb(${r}, ${gg}, ${b})`], ['HSL', `hsl(${h}, ${Math.round(sa * 100)}%, ${Math.round(l * 100)}%)`], ['CMYK', cmyk.map(x => x + '%').join(', ')]]));
    kart('Tonlar', '<div class="tonlar">' + [-.6, -.4, -.2, 0, .2, .4, .6].map(f => { const c = ton(f); return `<span style="background:${c}" title="${c}"><b style="color:${f < 0 ? '#fff' : '#000'}">${c}</b></span>`; }).join('') + '</div>');
    kart('Okunurluk', satirlar([['Beyaz yazı ile kontrast', kont(Lm, 1) + ' : 1'], ['Siyah yazı ile kontrast', kont(Lm, 0) + ' : 1'], ['Tümleyen renk', `<span class="mini" style="background:${tum}"></span> ${tum}`]]) + not('WCAG: normal metin için en az 4.5 : 1 önerilir.'));
    return true;
  }

  /* ---------- 2. tarih ---------- */
  const AYLAR = ['ocak', 'şubat', 'mart', 'nisan', 'mayıs', 'haziran', 'temmuz', 'ağustos', 'eylül', 'ekim', 'kasım', 'aralık'];
  const AYEN = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const bugun = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  function tarihOku(t) {
    t = t.trim().replace(/[.,]$/, '');
    if (/^(bugün|bugun|today|şimdi|simdi|now)$/.test(t)) return bugun();
    if (/^(yarın|yarin|tomorrow)$/.test(t)) { const d = bugun(); d.setDate(d.getDate() + 1); return d; }
    if (/^(dün|dun|yesterday)$/.test(t)) { const d = bugun(); d.setDate(d.getDate() - 1); return d; }
    let m = t.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/); if (m) return tarihKur(+m[3], +m[2], +m[1]);
    m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/); if (m) return tarihKur(+m[1], +m[2], +m[3]);
    m = t.match(/^(\d{1,2})\s+([a-zçğıöşü]+)\s*(\d{4})?$/i);
    if (m) { const a = ayBul(m[2]); if (a >= 0) return tarihKur(m[3] ? +m[3] : new Date().getFullYear(), a + 1, +m[1]); }
    m = t.match(/^([a-z]+)\s+(\d{1,2}),?\s*(\d{4})?$/i);
    if (m) { const a = ayBul(m[1]); if (a >= 0) return tarihKur(m[3] ? +m[3] : new Date().getFullYear(), a + 1, +m[2]); }
    return null;
  }
  function ayBul(s) { s = kucuk(s); let i = AYLAR.findIndex(a => s.startsWith(a) || (s.length >= 3 && a.startsWith(s))); if (i < 0) i = AYEN.findIndex(a => s.startsWith(a)); return i; }
  function tarihKur(y, a, g) { const d = new Date(y, a - 1, g); return d.getMonth() === a - 1 && d.getDate() === g ? d : null; }
  const tYaz = d => `${d.getDate()} ${AYLAR[d.getMonth()]} ${d.getFullYear()}, ${GUNLER[d.getDay()]}`;
  const gunFark = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  function ayGunYil(a, b) {
    if (b < a) [a, b] = [b, a];
    let y = b.getFullYear() - a.getFullYear(), m = b.getMonth() - a.getMonth(), d = b.getDate() - a.getDate();
    if (d < 0) { m--; d += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); }
    if (m < 0) { y--; m += 12; }
    return [y, m, d];
  }
  const sure = ([y, m, d]) => [y && y + ' yıl', m && m + ' ay', d && d + ' gün'].filter(Boolean).join(' ') || '0 gün';
  function isoHafta(d) { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const g = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - g); const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1)); return Math.ceil(((t - y0) / 864e5 + 1) / 7); }
  function isGunu(a, b) { if (b < a) [a, b] = [b, a]; let n = 0; const d = new Date(a); while (d < b) { const g = d.getDay(); if (g && g !== 6) n++; d.setDate(d.getDate() + 1); } return n; }
  function tarihDene(ham) {
    let t = kucuk(ham).trim().replace(/\?$/, '').trim();
    if (/^(saat kaç|saat kac|şimdi|simdi|now|time|tarih|bugün|bugun|today|bugünün tarihi|bugün ne|bugün günlerden ne)$/.test(t)) {
      const s = new Date();
      kart('Girdi yorumu', 'şu anki tarih ve saat');
      kart('Şimdi', `<div class="buyuk">${s.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</div>` + tYaz(s), { duz: s.toLocaleString('tr-TR') });
      tarihBilgi(bugun(), false); return true;
    }
    t = t.replace(/\s+(arası|arasında|arasındaki|kaç gün|kaç gün var|kaç gün kaldı|ne kadar|günü|tarihi|nedir|hangi gün|günlerden ne|kaç)+$/g, '').trim();
    /* iki tarih */
    let m = t.match(/^(.+?)\s*(?:ile|ve|and|to|-|–|ila|'?(?:den|dan|ten|tan))\s+(.+?)(?:'?(?:e|a|ye|ya|na|ne))?$/);
    if (m) {
      const a = tarihOku(ekSil(m[1])), b = tarihOku(ekSil(m[2]).replace(/(e|a|ye|ya)$/, '') ) || tarihOku(ekSil(m[2]));
      if (a && b) { tarihFark(a, b); return true; }
    }
    /* tarih ± süre */
    m = t.match(/^(.+?)\s*(?:'?(?:den|dan|ten|tan)\s+)?([+-]?)\s*(\d+)\s*(gün|gun|days?|hafta|weeks?|ay|months?|yıl|yil|years?)\s*(sonra|önce|once|later|ago|sonrası|öncesi)?$/);
    if (m) {
      const a = tarihOku(ekSil(m[1]));
      if (a) { tarihEkle(a, m[2] === '-' || /önce|once|ago|öncesi/.test(m[5] || '') ? -m[3] : +m[3], m[4]); return true; }
    }
    m = t.match(/^(\d+)\s*(gün|gun|days?|hafta|weeks?|ay|months?|yıl|yil|years?)\s*(sonra|önce|once|later|ago|sonrası|öncesi)$/);
    if (m) { tarihEkle(bugun(), /önce|once|ago|öncesi/.test(m[3]) ? -m[1] : +m[1], m[2]); return true; }
    /* tek tarih */
    const d = tarihOku(ekSil(t));
    if (d) { kart('Girdi yorumu', 'tarih: ' + esc(tYaz(d))); tarihBilgi(d, true); return true; }
    return false;
  }
  function tarihEkle(a, n, birim) {
    const d = new Date(a);
    if (/^(gün|gun|day)/.test(birim)) d.setDate(d.getDate() + n);
    else if (/^(hafta|week)/.test(birim)) d.setDate(d.getDate() + 7 * n);
    else if (/^(ay|month)/.test(birim)) d.setMonth(d.getMonth() + n);
    else d.setFullYear(d.getFullYear() + n);
    kart('Girdi yorumu', `${esc(tYaz(a))} ${n < 0 ? '−' : '+'} ${Math.abs(n)} ${esc(birim)}`);
    kart('Sonuç', `<div class="buyuk">${esc(tYaz(d))}</div>`, { duz: d.toLocaleDateString('tr-TR') });
    tarihBilgi(d, false);
  }
  function tarihFark(a, b) {
    const g = gunFark(a, b);
    kart('Girdi yorumu', `${esc(tYaz(a))} → ${esc(tYaz(b))}`);
    kart('Aradaki süre', `<div class="buyuk">${Math.abs(g).toLocaleString('fr-FR')} gün</div>` + esc(sure(ayGunYil(a, b))), { duz: Math.abs(g) + ' gün' });
    kart('Başka birimlerle', satirlar([['Hafta', fmtH(Math.abs(g) / 7, 6) + ' hafta (' + Math.floor(Math.abs(g) / 7) + ' hafta ' + Math.abs(g) % 7 + ' gün)'], ['Ay (ortalama)', fmtH(Math.abs(g) / 30.436875, 5)], ['Yıl', fmtH(Math.abs(g) / 365.2425, 5)], ['Saat', (Math.abs(g) * 24).toLocaleString('fr-FR')], ['Dakika', (Math.abs(g) * 1440).toLocaleString('fr-FR')], ['Saniye', (Math.abs(g) * 86400).toLocaleString('fr-FR')]]));
    if (Math.abs(g) < 20000) kart('İş günü', satirlar([['Hafta içi gün sayısı', String(isGunu(a, b))], ['Hafta sonu gün sayısı', String(Math.abs(g) - isGunu(a, b))]]) + not('Resmî tatiller hesaba katılmaz.'));
  }
  function tarihBilgi(d, sonucKart) {
    const bg = bugun(), g = gunFark(bg, d);
    const yil = d.getFullYear(), art = (yil % 4 === 0 && yil % 100 !== 0) || yil % 400 === 0;
    const yg = gunFark(new Date(yil, 0, 1), d) + 1;
    if (sonucKart) kart('Haftanın günü', `<div class="buyuk">${GUNLER[d.getDay()]}</div>`, { duz: GUNLER[d.getDay()] });
    const r = [['Bugüne göre', g === 0 ? 'bugün' : `${Math.abs(g).toLocaleString('fr-FR')} gün ${g > 0 ? 'sonra' : 'önce'} (${esc(sure(ayGunYil(bg, d)))})`], ['Yılın kaçıncı günü', `${yg}. gün (kalan ${(art ? 366 : 365) - yg})`], ['ISO hafta numarası', String(isoHafta(d))], ['Çeyrek', ((d.getMonth() / 3 | 0) + 1) + '. çeyrek'], [yil + ' artık yıl mı', art ? 'evet (366 gün)' : 'hayır (365 gün)']];
    if (g < 0) { const y = ayGunYil(d, bg); r.push(['Doğum günüyse yaş', y[0] + ' yaş']); }
    kart('Tarih bilgisi', satirlar(r));
  }

  /* ---------- 3. yüzde ---------- */
  function yuzdeDene(ham) {
    let t = kucuk(ham).replace(/\s+/g, ' ').trim().replace(/[?=]$/, '').trim();
    const N = '(\\d+(?:[.,]\\d+)?)';
    let m;
    const goster = (yorum, sonuc, ek) => { kart('Girdi yorumu', yorum); kart('Sonuç', `<div class="buyuk">${fmtH(sonuc)}</div>`, { duz: fmt(sonuc) }); if (ek) kart(ek[0], ek[1]); return true; };
    /* 120'den 150'ye değişim */
    m = t.match(new RegExp(`^${N}\\s*'?(?:den|dan|ten|tan)\\s+${N}\\s*'?(?:e|a|ye|ya)?\\s*(?:değişim|degisim|artış|artis|azalış|azalis|yüzde|yuzde|yüzde değişim|kaç|% ?)*$`));
    if (m && /değişim|degisim|artış|artis|azalış|azalis|yüzde|yuzde|%/.test(t)) {
      const a = sayiOku(m[1]), b = sayiOku(m[2]), y = (b - a) / a * 100;
      return goster(`${fmtH(a)} → ${fmtH(b)} yüzde değişim`, y, ['Açıklama', `(${fmtH(b)} − ${fmtH(a)}) / ${fmtH(a)} × 100 = <b>${y >= 0 ? '+' : ''}${fmtH(y)} %</b> (${y >= 0 ? 'artış' : 'azalış'})`]);
    }
    t = ekSil(t);
    /* A, B'nin yüzde kaçı */
    m = t.match(new RegExp(`^${N}\\s*,?\\s*${N}\\s*(?:n[ıiuü]n)?\\s*(?:yüzde kaçı|yuzde kaci|yüzde kaç|yüzdesi)$`)) || t.match(new RegExp(`^${N}\\s+is what percent of\\s+${N}$`));
    if (m) { const a = sayiOku(m[1]), b = sayiOku(m[2]); return goster(`${fmtH(a)}, ${fmtH(b)} sayısının yüzde kaçı`, a / b * 100, ['Açıklama', `${fmtH(a)} / ${fmtH(b)} × 100 = <b>${fmtH(a / b * 100)} %</b>`]); }
    /* %p of b, b %p, b * %p */
    m = t.match(new RegExp(`^(?:%|yüzde\\s*)${N}\\s*(?:of|x|\\*|×)?\\s*${N}$`)) || t.match(new RegExp(`^${N}\\s*(?:n[ıiuü]n|in|ın|un|ün)?\\s*(?:x|\\*|×)?\\s*(?:%|yüzde\\s*)${N}\\s*(?:[ıiuü]|s[ıiuü])?$`)) || t.match(new RegExp(`^${N}\\s*%\\s*(?:of|x|\\*)\\s*${N}$`));
    if (m) {
      let p, b;
      if (/^(%|yüzde)/.test(t)) { p = sayiOku(m[1]); b = sayiOku(m[2]); } else if (new RegExp(`^${N}\\s*%\\s*(?:of|x|\\*)`).test(t)) { p = sayiOku(m[1]); b = sayiOku(m[2]); } else { b = sayiOku(m[1]); p = sayiOku(m[2]); }
      const r = b * p / 100;
      goster(`${fmtH(b)} sayısının %${fmtH(p)}'i`, r, null);
      kart('İlgili hesaplar', satirlar([[`%${fmtH(p)} artırılmış`, fmtH(b + r)], [`%${fmtH(p)} indirimli`, fmtH(b - r)], [`İçinde %${fmtH(p)} pay varsa (KDV dahil gibi) payın dışı`, fmtH(b / (1 + p / 100))], ['Pay tutarı', fmtH(b - b / (1 + p / 100))]]));
      return true;
    }
    /* b + %p, b - %p, b + p% */
    m = t.match(new RegExp(`^${N}\\s*([+-])\\s*%\\s*${N}$`)) || t.match(new RegExp(`^${N}\\s*([+-])\\s*${N}\\s*%$`));
    if (m) {
      const b = sayiOku(m[1]), p = sayiOku(m[3]), r = m[2] === '+' ? b * (1 + p / 100) : b * (1 - p / 100);
      goster(`${fmtH(b)} ${m[2] === '+' ? '+' : '−'} %${fmtH(p)}`, r, ['Açıklama', `${fmtH(b)} × ${m[2] === '+' ? '(1 + ' : '(1 − '}${fmtH(p / 100)}) = <b>${fmtH(r)}</b><br>Fark: ${fmtH(Math.abs(r - b))}`]);
      return true;
    }
    return false;
  }

  /* ---------- 4. birimler ---------- */
  const ADAY = {
    length: ['mm', 'cm', 'm', 'km', 'inch', 'ft', 'yd', 'mile', 'nmi'], mass: ['mg', 'g', 'kg', 'tonne', 'oz', 'lb'], time: ['s', 'minute', 'h', 'day', 'week', 'year'],
    temperature: ['degC', 'degF', 'K'], area: ['cm^2', 'm^2', 'donum', 'hectare', 'km^2', 'ft^2', 'acre'], volume: ['mL', 'L', 'm^3', 'cup', 'gal'],
    speed: ['m/s', 'km/h', 'mph', 'knot'], energy: ['J', 'kJ', 'cal', 'kcal', 'Wh', 'kWh'], power: ['W', 'kW', 'hp'], pressure: ['Pa', 'kPa', 'bar', 'atm', 'psi', 'mmHg'],
    data: ['bit', 'byte', 'kB', 'MB', 'GB', 'TB'], angle: ['deg', 'rad', 'grad'], force: ['N', 'kN', 'lbf'], acceleration: ['m/s^2', 'ft/s^2']
  };
  const BAD = { degC: '°C', degF: '°F', deg: '°', inch: 'inç', ft: 'ft (ayak)', yd: 'yarda', mile: 'mil', nmi: 'deniz mili', tonne: 'ton', lb: 'libre (lb)', oz: 'ons', cup: 'bardak (ABD)', gal: 'galon (ABD)', donum: 'dönüm', hectare: 'hektar', acre: 'akre', h: 'saat', minute: 'dakika', lightyear: 'ışık yılı', s: 'saniye', day: 'gün', week: 'hafta', year: 'yıl', knot: 'knot (deniz mili/saat)', mph: 'mil/saat', hp: 'beygir (hp)', byte: 'bayt', grad: 'grad' };
  const birimAd = u => BAD[u] || u.replace(/\^2/g, '²').replace(/\^3/g, '³');
  function birimKarti(sonuc, hedefYok) {
    const kat = Object.values(ADAY).find(l => { try { return sonuc.equalBase(M.unit(l[0])); } catch (e) { return false; } });
    if (!kat) return;
    const r = [];
    kat.forEach(u => { try { const v = sonuc.toNumber(u); r.push([esc(birimAd(u)), fmtH(v, 10)]); } catch (e) { } });
    if (r.length) kart(hedefYok ? 'Birim dönüşümleri' : 'Başka birimlerle', satirlar(r));
  }
  function birimYaz(u) {
    try {
      if (u && u.clone) { u = u.clone(); u.skipAutomaticSimplification = true; u.fixPrefix = true; }
      const s = u.format({ precision: 12, lowerExp: -6, upperExp: 15 });
      const m = s.match(/^(\S+)\s+(.*)$/);
      const sy = +m?.[1].replace(/"/g, '');
      return m ? (isFinite(sy) ? (sy !== 0 && Math.abs(sy) < 1e-6 ? esc(sy.toExponential(8).replace(/\.?0+e/, 'e')).replace(/e([-+]?\d+)/, (z, e) => ' × 10<sup>' + (+e) + '</sup>') : fmtH(sy)) : esc(m[1])) + ' ' + esc(birimAd(m[2].trim())) : esc(s);
    } catch (e) { return esc(String(u)); }
  }
  function birimDene(ham) {
    const t0 = ekSil(ham).replace(/\s+/g, ' ').trim().replace(/\s*(\?|eder|yapar|kaçtır|kactir|nedir)+\s*$/g, '').trim();
    let m = t0.match(/^(.+?)\s+(?:to|in|into|->|→|=>|kaç|kac|KAÇ|ne kadar|=\s*\?|=)\s+(.+?)$/i) || t0.match(/^(.+?)\s+(.+?)\s+(?:çevir|cevir|dönüştür|donustur)$/i);
    let a, b;
    if (m) { a = birimCevir(m[1]); b = birimCevir(m[2]); }
    else { a = birimCevir(t0); if (a === t0) return false; }
    a = a.replace(/(\d),(\d)/g, '$1.$2');
    if (b && /^(degC|degF|K)$/.test(b) && /\bdeg\b/.test(a) && !/rad/.test(a)) a = a.replace(/\bdeg\b/, 'degC');
    if (b === 'deg' && /deg[CF]|\bK\b/.test(a)) b = 'degC';
    try {
      const deger = M.evaluate(a);
      if (!deger || deger.type !== 'Unit') return false;
      let sonuc = deger;
      if (b) {
        if (/^(hex|onaltılık|binary|ikilik|ikili|octal|sekizlik|roma|roman)$/.test(b)) return false;
        sonuc = deger.to(b);
      }
      kart('Girdi yorumu', birimYaz(deger) + (b ? ' → ' + esc(birimAd(b)) : ''));
      kart('Sonuç', `<div class="buyuk">${birimYaz(sonuc)}</div>`, { duz: sonuc.format({ precision: 12 }) });
      birimKarti(sonuc, !b);
      return true;
    } catch (e) { return false; }
  }

  /* ---------- 5. istatistik listesi ---------- */
  function listeDene(s) {
    const t = s.replace(/^[{[(]\s*|\s*[}\])]$/g, '').trim();
    if (/[^\d\s.,;+\-eE]/.test(t)) return false;
    let parca = t.split(/[;\s]+|,\s*/).filter(Boolean);
    if (/^\d+(?:,\d+)+$/.test(t) && t.split(',').length < 3) return false;
    if (parca.length < 3) return false;
    const x = parca.map(Number); if (x.some(v => !isFinite(v))) return false;
    const n = x.length, top = x.reduce((a, b) => a + b, 0), ort = top / n, sir = x.slice().sort((a, b) => a - b);
    const q = p => { const i = (n - 1) * p, lo = Math.floor(i), hi = Math.ceil(i); return sir[lo] + (sir[hi] - sir[lo]) * (i - lo); };
    const var0 = x.reduce((a, v) => a + (v - ort) ** 2, 0);
    const say = new Map(); x.forEach(v => say.set(v, (say.get(v) || 0) + 1)); const mx = Math.max(...say.values());
    const mod = mx > 1 ? [...say].filter(([, c]) => c === mx).map(([v]) => fmt(v)).join(', ') : 'yok (her değer bir kez)';
    kart('Girdi yorumu', `${n} sayılık liste`);
    kart('Özet', satirlar([['Adet', String(n)], ['Toplam', fmtH(top)], ['Ortalama', fmtH(ort)], ['Ortanca (medyan)', fmtH(q(.5))], ['Tepe değer (mod)', esc(mod)], ['En küçük', fmtH(sir[0])], ['En büyük', fmtH(sir[n - 1])], ['Açıklık', fmtH(sir[n - 1] - sir[0])]]));
    kart('Yayılım', satirlar([['Standart sapma (örneklem)', fmtH(Math.sqrt(var0 / (n - 1)))], ['Standart sapma (anakütle)', fmtH(Math.sqrt(var0 / n))], ['Varyans (örneklem)', fmtH(var0 / (n - 1))], ['1. çeyrek (Q1)', fmtH(q(.25))], ['3. çeyrek (Q3)', fmtH(q(.75))], ['Çeyrekler açıklığı', fmtH(q(.75) - q(.25))]]));
    if (x.every(v => v > 0)) kart('Diğer ortalamalar', satirlar([['Geometrik ortalama', fmtH(Math.exp(x.reduce((a, v) => a + Math.log(v), 0) / n))], ['Harmonik ortalama', fmtH(n / x.reduce((a, v) => a + 1 / v, 0))], ['Kareler ortalamasının karekökü', fmtH(Math.sqrt(x.reduce((a, v) => a + v * v, 0) / n))]]));
    kart('Sıralı', `<p class="liste">${sir.map(v => fmt(v)).join(', ')}</p>`);
    /* kutu ve nokta grafiği */
    const lo = sir[0], hi = sir[n - 1], w = hi - lo || 1, X = v => 20 + (v - lo) / w * 560;
    const svg = `<svg viewBox="0 0 600 120" class="kutug"><line x1="${X(lo)}" x2="${X(q(.25))}" y1="45" y2="45"/><line x1="${X(q(.75))}" x2="${X(hi)}" y1="45" y2="45"/><rect x="${X(q(.25))}" y="25" width="${Math.max(1, X(q(.75)) - X(q(.25)))}" height="40" rx="4"/><line class="med" x1="${X(q(.5))}" x2="${X(q(.5))}" y1="25" y2="65"/><line x1="${X(lo)}" x2="${X(lo)}" y1="35" y2="55"/><line x1="${X(hi)}" x2="${X(hi)}" y1="35" y2="55"/>${x.map(v => `<circle cx="${X(v)}" cy="${92 + (Math.random() * 14 - 7)}" r="4"/>`).join('')}<text x="${X(lo)}" y="114" text-anchor="start">${esc(fmt(lo, 6))}</text><text x="${X(hi)}" y="114" text-anchor="end">${esc(fmt(hi, 6))}</text></svg>`;
    kart('Kutu grafiği', svg, { kopya: false });
    return true;
  }

  /* ---------- 6. matris ---------- */
  function matrisHtml(m) {
    const a = m.toArray ? m.toArray() : m;
    const satir = Array.isArray(a[0]) ? a : [a];
    return '<table class="mat">' + satir.map(r => '<tr>' + r.map(v => `<td>${v && v.type === 'Complex' ? esc(M.format(v, { precision: 8 })) : fmtH(typeof v === 'number' ? v : M.number(v), 8)}</td>`).join('') + '</tr>').join('') + '</table>';
  }
  function matrisKartlari(m) {
    const bo = m.size();
    kart('Sonuç', matrisHtml(m), { duz: M.format(m, { precision: 12 }) });
    const r = [['Boyut', bo.join(' × ')]];
    if (bo.length === 2 && bo[0] === bo[1]) {
      try { r.push(['Determinant', fmtH(M.det(m))]); } catch (e) { }
      try { r.push(['İz (köşegen toplamı)', fmtH(M.trace(m))]); } catch (e) { }
    }
    kart('Özellikler', satirlar(r));
    if (bo.length === 2) kart('Devrik (transpoz)', matrisHtml(M.transpose(m)));
    if (bo.length === 2 && bo[0] === bo[1]) {
      try { const d = M.det(m); if (Math.abs(d) > 1e-12) kart('Tersi', matrisHtml(M.inv(m))); else kart('Tersi', 'Determinant 0 olduğu için tersi yoktur.'); } catch (e) { }
      try { const e = M.eigs(m); const v = (e.values.toArray ? e.values.toArray() : e.values); kart('Özdeğerler', v.map(x => x && x.type === 'Complex' ? esc(M.format(x, { precision: 8 })) : fmtH(x, 10)).join(', ')); } catch (e) { }
    }
  }

  /* ---------- 7. sayısal sonuç ---------- */
  async function sayiKartlari(s, node, deger) {
    const no = tur;
    if (deger && deger.type === 'Complex') {
      const bz = Math.hypot(deger.re, deger.im) * 1e-12;
      deger = M.complex(Math.abs(deger.re) < bz ? 0 : deger.re, Math.abs(deger.im) < bz ? 0 : deger.im);
      if (deger.im === 0) deger = deger.re;
    }
    if (deger && deger.type === 'Complex') {
      kart('Sonuç', `<div class="buyuk">${kmpH(deger)}</div>`, { duz: M.format(deger, { precision: 14 }) });
      kart('Kutupsal biçim', satirlar([['Büyüklük |z|', fmtH(M.abs(deger))], ['Açı (radyan)', fmtH(M.arg(deger))], ['Açı (derece)', fmtH(M.arg(deger) * 180 / Math.PI) + '°'], ['Eşleniği', kmpH({ re: deger.re, im: -deger.im })]]));
      return;
    }
    if (typeof deger === 'boolean') { kart('Sonuç', `<div class="buyuk">${deger ? 'Doğru' : 'Yanlış'}</div>`); return; }
    const v = typeof deger === 'number' ? deger : M.number(deger);
    if (typeof v !== 'number') { kart('Sonuç', esc(M.format(deger))); return; }
    /* büyük tam sayılar için kesin değer */
    let b = null; try { b = MB.evaluate(s); } catch (e) { }
    let tam = null;
    if (b && b.isBigNumber && b.isInteger() && b.abs().lt('1e200')) tam = BigInt(b.toFixed());
    else if (Number.isSafeInteger(v)) tam = BigInt(v);
    if (tam !== null) { tamSayiKartlari(tam); return; }
    const kesin = bekKart('Kesin sonuç');
    kart('Ondalık değer', `<div class="buyuk">${fmtH(v, 12)}</div>`, { duz: fmt(v, 15) });
    const digits = b && b.isBigNumber && b.isFinite() ? b.toSignificantDigits(50).toString() : null;
    const basK = digits && /\d{16,}/.test(digits.replace('.', '')) ? kart('Daha çok basamak', `<code class="uzun">${esc(digits)}</code>`, { duz: digits }) : null;
    if (isFinite(v) && (Math.abs(v) >= 1e5 || (Math.abs(v) < 1e-3 && v !== 0))) kart('Bilimsel gösterim', fmtH(+v.toPrecision(12)).replace(/^(?!.*10<sup>)(.*)$/, () => { const [m, e] = v.toExponential(10).split('e'); return esc(String(+m)) + ' × 10<sup>' + (+e) + '</sup>'; }));
    /* kesir ve açılım */
    let birimli = false; node.traverse(n => { if (n.type === 'SymbolNode' && !SABIT.has(n.name)) birimli = true; });
    const [ex] = birimli ? [null] : await cas([casYaz(node)]);
    const exS = ex ? casSayi(ex) : NaN;
    if (ex && !/\.\.\./.test(ex) && ex.replace(/\s/g, '') !== String(v) && ex.replace(/\s/g, '') !== casYaz(node) && guzel(ex) !== guzel(node) && typeof exS === 'number' && Math.abs(exS - v) <= 1e-9 * Math.max(1, Math.abs(v))) {
      const fm = ex.match(/^(-?\d+)\/(\d+)$/);
      if (fm) {
        const p = BigInt(fm[1]), q = BigInt(fm[2]);
        const tm = p / q, kalan = babs(p % q);
        const dv = devirli(p, q);
        kesin.doldur(`<div class="buyuk">${kesir(String(p).replace('-', '−'), String(q))}</div>`, ex);
        if (basK && no === tur) basK.remove();
        const r = [];
        if (dv) r.push(['Ondalık açılım', dv]);
        if (tm !== 0n) r.push(['Tam sayılı kesir', `${tm} ${kesir(String(kalan), String(q))}`]);
        r.push(['Yüzde', fmtH(v * 100, 10) + ' %']);
        kart('Başka biçimler', satirlar(r));
      } else if (ex.length < 160) kesin.doldur(`<div class="buyuk">${guzel(ex)}</div>`, ex);
      else kesin.sil();
    } else kesin.sil();
  }

  /* ---------- 8. fonksiyon / ifade ---------- */
  async function fonksiyonKartlari(node, vars, o = {}) {
    const v = vars[0];
    if (vars.length > 1) return cokDegisken(node, vars);
    const f = derle(node, v);
    /* polinomsa kökler */
    const kat = polKatsayi(node, v);
    let kokler = [], karmasik = [];
    if (kat && kat.length > 1) { const z = polKok(kat); kokler = z.filter(r => r.im === 0).map(r => r.re); karmasik = z.filter(r => r.im !== 0); }
    else kokler = kokBul(f, -20, 20);
    /* türev ve kritik noktalar (grafik aralığına da girer) */
    let tur1 = null, kritik = [];
    try { tur1 = M.simplify(M.derivative(node, v)); } catch (e) { }
    const fp = tur1 ? derle(tur1, v) : null;
    if (fp) kritik = kokBul(fp, -20, 20, 4000).filter(x => isFinite(f(x)));
    if (kritik.length > 12) kritik = [];
    const [xa, xb] = aralik(kokler.concat(kritik).filter(x => Math.abs(x) < 1e6));
    grafik([{ f, ad: guzel(node) }], { x: [xa, xb], noktalar: kokler.map(x => [x, 0]).concat(kritik.map(x => [x, f(x), RENK[1]])) });
    const kokK = kart('Kökler', '', {});
    if (tur1) kart('Türev', `<span class="fn">d</span>/<span class="fn">d</span><i>${esc(v)}</i> = ${guzel(tur1)}`, { duz: tur1.toString() });
    const intK = bekKart('Belirsiz integral');
    /* kökler kartı */
    const kokYaz = () => {
      const fazla = kokler.length > 10; if (fazla) kokler = kokler.slice().sort((p, q) => Math.abs(p) - Math.abs(q)).slice(0, 10).sort((p, q) => p - q);
      const r = kokler.map(x => fmtH(x, 10)).concat(fazla ? ['…'] : []), c = karmasik.map(kmpH);
      kokK.querySelector('.ic').innerHTML = (r.length ? `<i>${esc(v)}</i> = ` + r.join(', ') : 'Gerçek kök yok.') + (c.length ? '<br>Karmaşık: ' + c.join(', ') : '') + (!kat ? not('−20 ile 20 arasında sayısal olarak bulundu.') : '');
      kokK.dataset.duz = kokler.map(x => fmt(x, 12)).join(', ');
    };
    kokYaz();
    /* uç noktalar */
    if (tur1) {
      const kr = kritik;
      if (kr.length) {
        const satir = kr.map(x => { const h = Math.max(1e-4, Math.abs(x) * 1e-4); const s1 = fp(x - h), s2 = fp(x + h); const tur = s1 < 0 && s2 > 0 ? 'yerel en küçük' : s1 > 0 && s2 < 0 ? 'yerel en büyük' : 'büküm/eğer'; return [tur, `<i>${esc(v)}</i> = ${fmtH(x, 8)}, değer ${fmtH(f(x), 8)}`]; });
        kart('Yerel uç noktalar', satirlar(satir) + not('−20 ile 20 arasında.'));
      }
    }
    /* sembolik işler */
    const ifade = casYaz(node);
    const [integ, fak, ack, kokS, sad] = await cas([`integral(${ifade},${v})`, `factor(${ifade})`, `expand(${ifade})`, kat && kat.length <= 5 ? `roots(${ifade},${v})` : '0', `simplify(${ifade})`], 6000);
    if (integ && !/erf|\bi\b|integral/.test(integ) && integ.length < 300) intK.doldur(`∫ ${sar(node, 2)} d<i>${esc(v)}</i> = ${guzel(integ)} + <i>C</i>`, integ + ' + C');
    else intK.doldur('Kapalı biçimde bulunamadı.');
    const alt = [];
    const iz = x => [...String(x).replace(/[\s*()]/g, '')].sort().join('');
    const ayni = a => a && iz(a) !== iz(ifade) && guzel(a) !== guzel(node);
    if (sad && ayni(sad) && sad.length < ifade.length) alt.push(['Sadeleşmiş', guzel(sad)]);
    let carpim = false; try { const fn = ac(M.parse(casTers(fak))); carpim = fn.type === 'OperatorNode' && (fn.op === '*' || fn.op === '^' || (fn.op === '/' && ac(fn.args[0]).type === 'OperatorNode' && ac(fn.args[0]).op === '*')); } catch (e) { }
    if (carpim && ayni(fak) && fak.length < 200) alt.push(['Çarpanlara ayrılmış', guzel(fak)]);
    if (ayni(ack) && iz(ack) !== iz(fak) && ack.length < 300) alt.push(['Açılmış', guzel(ack)]);
    if (alt.length) kart('Başka biçimler', satirlar(alt), { once: kokK });
    if (kokS && kokS.length < 200 && !/\.\.\./.test(kokS) && !/\(-1\)\^/.test(kokS) && kokS !== '0') {
      const l = listeAc(kokS);
      if (l.some(x => /[\^/]|sqrt|i\b/.test(x)) && !l.every(x => /^-?\d+$/.test(x))) kokK.querySelector('.ic').insertAdjacentHTML('beforeend', '<div class="kesin">Kesin: ' + l.map(x => guzel(x)).join(', ') + '</div>');
    }
    if (kat) {
      const n = kat.length - 1;
      kart('Polinom', satirlar([['Derece', String(n)], ['Baş katsayı', fmtH(kat[n])], ['Sabit terim', fmtH(kat[0])], ['Kök sayısı (karmaşık dahil)', String(n)]]));
    }
  }
  function cokDegisken(node, vars) {
    kart('Değişkenler', vars.map(x => `<i>${esc(x)}</i>`).join(', '));
    const r = vars.slice(0, 4).map(x => { try { return [`∂/∂<i>${esc(x)}</i>`, guzel(M.simplify(M.derivative(node, x)))]; } catch (e) { return null; } }).filter(Boolean);
    if (r.length) kart('Kısmi türevler', satirlar(r));
    const ifade = casYaz(node);
    cas([`factor(${ifade})`, `expand(${ifade})`]).then(([fa, ac2]) => {
      const alt = [];
      if (fa && fa !== ifade && fa.length < 200) alt.push(['Çarpanlara ayrılmış', guzel(fa)]);
      if (ac2 && ac2 !== fa && ac2 !== ifade && ac2.length < 300) alt.push(['Açılmış', guzel(ac2)]);
      if (alt.length && kap.isConnected) kart('Başka biçimler', satirlar(alt));
    });
  }

  /* ---------- 9. denklem ---------- */
  async function denklemDene(s) {
    if (!/=/.test(s) || /==|<=|>=|!=/.test(s)) return false;
    const parca = ustBol(s.replace(/\s+(ve|and)\s+/gi, ';'), ';').flatMap(p => ustBol(p, ',')).map(x => x.trim()).filter(Boolean);
    if (parca.some(p => (p.match(/=/g) || []).length !== 1)) return false;
    const es = []; for (const p of parca) { const [a, b] = p.split('='); try { es.push({ a: M.parse(a), b: M.parse(b) }); } catch (e) { return false; } }
    if (es.length > 1) return sistem(es);
    const { a, b } = es[0];
    const fark = new M.OperatorNode('-', 'subtract', [a, new M.ParenthesisNode(b)]);
    const vars = degiskenler(fark);
    kart('Girdi yorumu', guzel(a) + ' = ' + guzel(b));
    if (!vars.length) {
      try { const x = M.evaluate(a.toString()), y = M.evaluate(b.toString()); const d = M.equal(x, y); kart('Sonuç', `<div class="buyuk">${d ? 'Doğru' : 'Yanlış'}</div>` + not(`Sol: ${fmtH(M.number(x))} · Sağ: ${fmtH(M.number(y))}`)); } catch (e) { kart('Sonuç', 'Hesaplanamadı.'); }
      return true;
    }
    /* y = f(x) → fonksiyon olarak çiz */
    if (ac(a).type === 'SymbolNode' && vars.length === 2 && degiskenler(b).length === 1 && !degiskenler(b).includes(ac(a).name)) {
      await fonksiyonKartlari(b, degiskenler(b)); return true;
    }
    const v = vars.includes('x') ? 'x' : vars[0];
    if (vars.length > 1) {
      const ifade = casYaz(fark);
      const [r] = await cas([`roots(${ifade},${v})`]);
      kart(`${v} için çözüm`, r ? listeAc(r).map(x => `<i>${esc(v)}</i> = ${guzel(x)}`).join('<br>') : 'Kapalı biçimde bulunamadı.');
      return true;
    }
    const f = derle(fark, v);
    const kat = polKatsayi(fark, v);
    let kokler, karmasik = [];
    if (kat && kat.length > 1) { const z = polKok(kat); kokler = z.filter(r => r.im === 0).map(r => r.re); karmasik = z.filter(r => r.im !== 0); }
    else kokler = kokBul(f, -50, 50, 8000);
    const cokKok = kokler.length > 10; if (cokKok) kokler = kokler.slice().sort((p, q) => Math.abs(p) - Math.abs(q)).slice(0, 10).sort((p, q) => p - q);
    const cK = kart('Çözüm', (kokler.length ? kokler.map(x => Math.abs(x - Math.round(x)) < 1e-9 ? `<i>${esc(v)}</i> = ${fmtH(Math.round(x))}` : `<i>${esc(v)}</i> ≈ ${fmtH(x, 12)}`).join('<br>') : (karmasik.length ? 'Gerçek çözüm yok. Karmaşık çözümler:' : 'Gerçek çözüm bulunamadı.')) + (karmasik.length ? '<br>' + karmasik.map(r => `<i>${esc(v)}</i> ≈ ${kmpH(r)}`).join('<br>') : '') + (!kat ? not(cokKok ? 'Çok sayıda çözüm var; sıfıra en yakın 10 tanesi.' : '−50 ile 50 arasında sayısal olarak arandı.') : ''), { duz: kokler.map(x => v + ' = ' + fmt(x, 12)).join(', ') });
    const fa = derle(a, v), fb = derle(b, v);
    const [xa, xb] = aralik(kokler.filter(x => Math.abs(x) < 1e6));
    grafik([{ f: fa, ad: 'sol taraf: ' + guzel(a), kisa: 'sol' }, { f: fb, ad: 'sağ taraf: ' + guzel(b), kisa: 'sağ' }], { x: [xa, xb], noktalar: kokler.map(x => [x, fa(x), RENK[2]]), baslik: 'Grafik (kesişim = çözüm)' });
    if (kat && kat.length <= 5) {
      const [r] = await cas([`roots(${casYaz(fark)},${v})`]);
      if (r && r.length < 220 && !/\.\.\./.test(r) && !/\(-1\)\^/.test(r)) {
        const l = listeAc(r);
        const ust2 = '<div class="kesin buyuk2">' + l.map(x => `<i>${esc(v)}</i> = ${guzel(x)}`).join(', &nbsp; ') + '</div>';
        if (l.every(x => /^-?\d+$/.test(x)) && !karmasik.length) cK.querySelector('.ic').innerHTML = ust2;
        else cK.querySelector('.ic').insertAdjacentHTML('afterbegin', ust2);
      }
    }
    return true;
  }
  function sistem(es) {
    const nodes = es.map(({ a, b }) => new M.OperatorNode('-', 'subtract', [a, new M.ParenthesisNode(b)]));
    const vars = [...new Set(nodes.flatMap(degiskenler))].sort();
    kart('Girdi yorumu', es.map(({ a, b }) => guzel(a) + ' = ' + guzel(b)).join('<br>'));
    if (vars.length !== es.length) { kart('Sonuç', `${es.length} denklem, ${vars.length} bilinmeyen: tek çözüm için sayılar eşit olmalı.`); return true; }
    const fs = nodes.map(n => n.compile()), sc = o => Object.fromEntries(vars.map((x, i) => [x, o[i]]));
    const sifir = vars.map(() => 0);
    const A = [], B = [];
    for (const f of fs) {
      const c0 = M.number(f.evaluate(sc(sifir)));
      A.push(vars.map((_, j) => { const e = sifir.slice(); e[j] = 1; return M.number(f.evaluate(sc(e))) - c0; })); B.push(-c0);
      /* doğrusal mı */
      const dn = vars.map(() => Math.random() * 3 - 1.5);
      const lin = A[A.length - 1].reduce((t, a, j) => t + a * dn[j], c0);
      if (Math.abs(lin - M.number(f.evaluate(sc(dn)))) > 1e-8) { kart('Sonuç', 'Doğrusal olmayan denklem sistemleri henüz çözülmüyor.'); return true; }
    }
    try {
      const x = M.lusolve(A, B).map(r => r[0]);
      kart('Çözüm', '<div class="buyuk2">' + vars.map((v, i) => `<i>${esc(v)}</i> = ${kesirYaz(x[i])}`).join(', &nbsp; ') + '</div>', { duz: vars.map((v, i) => v + ' = ' + fmt(x[i])).join(', ') });
      if (vars.length === 2) {
        const fn = es.map((_, k) => { const [a, b] = A[k]; return b ? (t => (B[k] - a * t) / b) : null; });
        if (fn.every(Boolean)) grafik(fn.map((f, k) => ({ f, ad: guzel(es[k].a) + ' = ' + guzel(es[k].b), kisa: (k + 1) + '. denklem' })), { x: [x[0] - 8, x[0] + 8], noktalar: [[x[0], x[1], RENK[2]]], lejant: true, baslik: 'Doğrular (kesişim = çözüm)' });
      }
    } catch (e) { kart('Sonuç', 'Sistemin tek bir çözümü yok (doğrular paralel ya da çakışık olabilir).'); }
    return true;
  }
  /* 0.3333333 → 1/3 */
  function kesirYaz(x) {
    if (Number.isInteger(x) || Math.abs(x - Math.round(x)) < 1e-10) return fmtH(Math.round(x));
    try { const f = M.fraction(x); if (Number(f.d) < 10000) return kesir((f.s < 0 ? '−' : '') + f.n, String(f.d)) + ` <span class="soluk">≈ ${fmtH(x, 8)}</span>`; } catch (e) { }
    return fmtH(x);
  }

  /* ---------- 10. komutlar ---------- */
  function ifadeAl(s) { try { const n = M.parse(duzelt(s)); return n; } catch (e) { return null; } }
  async function komutDene(ham) {
    const t = ham.trim().replace(/\s+/g, ' ');
    const k = kucuk(t);
    let m;
    /* türev */
    if ((m = t.match(/^(?:türev(?:i)?|turev|türevini al|derivative(?: of)?|diff|d\/d([a-z]))\s*(.+)$/i)) || (m = t.match(/^(.+?)\s*(?:['’]?(?:n[ıiuü]n|[ıiuü]n))?\s+(?:türevi|turevi)$/i)) && (m = [m[0], undefined, m[1]])) {
      const n = ifadeAl(m[2]); if (!n) return false;
      const vars = degiskenler(n); const v = m[1] || (vars.includes('x') ? 'x' : vars[0] || 'x');
      kart('Girdi yorumu', `<span class="fn">d</span>/<span class="fn">d</span><i>${esc(v)}</i> ( ${guzel(n)} )`);
      let d1; try { d1 = M.simplify(M.derivative(n, v)); } catch (e) { kart('Sonuç', 'Türev alınamadı.'); return true; }
      kart('Türev', `<div class="buyuk2">${guzel(d1)}</div>`, { duz: d1.toString() });
      try { const d2 = M.simplify(M.derivative(d1, v)); kart('İkinci türev', guzel(d2), { duz: d2.toString() }); } catch (e) { }
      if (vars.length <= 1) grafik([{ f: derle(n, v), ad: guzel(n), kisa: 'f' }, { f: derle(d1, v), ad: "türev: " + guzel(d1), kisa: "f′" }], { lejant: true });
      return true;
    }
    /* integral */
    if ((m = t.match(/^(?:∫|integral(?:i)?|integrate|int)\s*(.+)$/i)) || (m = t.match(/^(.+?)\s+(?:integrali|integralini al)$/i))) {
      let govde = m[1].trim(), a = null, b = null;
      /* sınırlar */
      let g2 = govde.replace(/(-?[\d.,]+|pi|-?inf(?:inity)?)\s*['’]?\s*(?:dan|den|tan|ten)\s+(-?[\d.,]+|pi|inf(?:inity)?)\s*['’]?\s*(?:a|e|ya|ye)\b(?:\s*kadar)?/i, '$1 to $2').replace(/\s+(?:ile|ila|\.\.)\s+|\.\./g, ' to ').replace(/\s+arası(?:nda)?$/i, '').replace(/\bfrom\s+/i, '');
      let mm = g2.match(/^(.+?)\s*(?:,|\s)\s*(-?[\d.]+|-?pi|-?inf(?:inity)?)\s*(?:to|,)\s*(-?[\d.]+|pi|inf(?:inity)?)\s*$/i);
      if (mm) { govde = mm[1]; a = mm[2]; b = mm[3]; }
      let v = null;
      govde = govde.replace(/\s*\bd([a-z])\s*$/i, (_, x) => { v = x; return ''; }).replace(/^\((.*)\)$/, '$1').replace(/\s*(?:n[ıiuü]n|[ıiuü]n)$/i, '');
      const n = ifadeAl(govde); if (!n) return false;
      const vars = degiskenler(n); v = v || (vars.includes('x') ? 'x' : vars[0] || 'x');
      const ifade = casYaz(n), f = derle(n, v);
      if (a !== null) {
        const sayi = s => /inf/i.test(s) ? (s.startsWith('-') ? -Infinity : Infinity) : M.evaluate(s.replace(',', '.'));
        const A = sayi(a), B = sayi(b);
        kart('Girdi yorumu', `∫<sub>${fmtH(A)}</sub><sup>${fmtH(B)}</sup> ${sar(n, 2)} d<i>${esc(v)}</i>`);
        const sK = bekKart('Sonuç');
        /* Simpson (sonsuz sınırda dönüşüm) */
        let say = NaN;
        if (isFinite(A) && isFinite(B)) { const N = 2000, h = (B - A) / N; let s = f(A) + f(B); for (let i = 1; i < N; i++) s += f(A + i * h) * (i % 2 ? 4 : 2); say = s * h / 3; }
        else { const g3 = u => { const x = isFinite(A) && !isFinite(B) ? A + u / (1 - u) : !isFinite(A) && isFinite(B) ? B - (1 - u) / u : u / (1 - u * u); const dx = isFinite(A) && !isFinite(B) ? 1 / (1 - u) ** 2 : !isFinite(A) && isFinite(B) ? 1 / (u * u) : (1 + u * u) / (1 - u * u) ** 2; return f(x) * dx; }; const lo = !isFinite(A) && !isFinite(B) ? -1 : 0, hi = 1, N = 4000, h = (hi - lo) / N; let s = 0; for (let i = 1; i < N; i++) { const y = g3(lo + i * h); if (isFinite(y)) s += y * (i % 2 ? 4 : 2); } say = s * h / 3; }
        const [ex] = isFinite(A) && isFinite(B) ? await cas([`defint(${ifade},${v},${casYaz(M.parse(String(a).replace(',', '.')))},${casYaz(M.parse(String(b).replace(',', '.')))})`], 6000) : [null];
        const exOk = ex && !/\.\.\.|integral|erf|defint/.test(ex) && ex.length < 160;
        sK.doldur(`<div class="buyuk">${exOk && !/^-?\d+$/.test(ex) ? guzel(ex) + ' ≈ ' : ''}${fmtH(exOk && /^-?\d+$/.test(ex) ? +ex : say, 12)}</div>` + (exOk ? '' : not('Sayısal (Simpson) yöntemle.')), fmt(say, 14));
        if (isFinite(A) && isFinite(B)) { const sp = B - A; grafik([{ f, ad: guzel(n) }], { x: [A - sp * .4, B + sp * .4], alan: { f, a: A, b: B }, baslik: 'Grafik (taralı alan = integral)' }); }
        const [bel] = await cas([`integral(${ifade},${v})`]);
        if (bel && !/erf|\bi\b|integral/.test(bel) && bel.length < 300) kart('Belirsiz integral', `∫ ${sar(n, 2)} d<i>${esc(v)}</i> = ${guzel(bel)} + <i>C</i>`, { duz: bel + ' + C' });
        return true;
      }
      kart('Girdi yorumu', `∫ ${sar(n, 2)} d<i>${esc(v)}</i>`);
      const sK = bekKart('Belirsiz integral');
      const [bel] = await cas([`integral(${ifade},${v})`], 7000);
      if (bel && !/erf|\bi\b|integral/.test(bel) && bel.length < 400) {
        sK.doldur(`<div class="buyuk2">${guzel(bel)} + <i>C</i></div>`, bel + ' + C');
        try { const F = M.parse(casTers(bel)); if (degiskenler(F).length <= 1) grafik([{ f, ad: 'f: ' + guzel(n), kisa: 'f' }, { f: derle(F, v), ad: 'integral (C = 0): ' + guzel(bel), kisa: 'F' }], { lejant: true }); } catch (e) { }
      } else sK.doldur('Kapalı biçimde (temel fonksiyonlarla) bulunamadı. Sınır vererek sayısal değerini alabilirsin: <code>integral … 0 ile 1</code>');
      return true;
    }
    /* çöz */
    if ((m = t.match(/^(?:çöz|coz|solve|çözüm)\s*:?\s*(.+)$/i)) || (m = t.match(/^(.+?)\s+(?:çöz|coz)$/i))) {
      const s = duzelt(m[1]);
      if (/=/.test(s)) return denklemDene(s);
      return denklemDene(s + '=0');
    }
    /* çarpanlara ayır */
    if ((m = t.match(/^(?:çarpanlara ayır|çarpanlarına ayır|carpanlara ayir|factor(?:ize)?|faktör|çarpanlar)\s+(.+)$/i)) || (m = t.match(/^(.+?)\s+(?:çarpanlara ayır|çarpanları|carpanlari|asal çarpanları)$/i))) {
      const n = ifadeAl(m[1]); if (!n) return false;
      if (!degiskenler(n).length) return false;
      kart('Girdi yorumu', 'çarpanlara ayır: ' + guzel(n));
      const sK = bekKart('Sonuç');
      const [r] = await cas([`factor(${casYaz(n)})`]);
      r ? sK.doldur(`<div class="buyuk2">${guzel(r)}</div>`, r) : sK.doldur('Ayrılamadı.');
      return true;
    }
    /* aç / sadeleştir */
    if ((m = t.match(/^(genişlet|aç|ac|expand|sadeleştir|sadelestir|simplify|basitleştir)\s+(.+)$/i))) {
      const n = ifadeAl(m[2]); if (!n) return false;
      const ac2 = /^(genişlet|aç|ac|expand)$/i.test(m[1]);
      kart('Girdi yorumu', (ac2 ? 'aç: ' : 'sadeleştir: ') + guzel(n));
      const sK = bekKart('Sonuç');
      if (!ac2) { try { const r = M.simplify(n); sK.doldur(`<div class="buyuk2">${guzel(r)}</div>`, r.toString()); } catch (e) { } }
      const [r] = await cas([ac2 ? `expand(${casYaz(n)})` : `simplify(${casYaz(n)})`]);
      if (r) { if (ac2) sK.doldur(`<div class="buyuk2">${guzel(r)}</div>`, r); else kart('Başka sadeleştirme', guzel(r), { duz: r }); }
      else if (ac2) sK.doldur('Açılamadı.');
      return true;
    }
    /* limit */
    if ((m = t.match(/^(?:limit|lim)\s*\(?\s*(.+?)\s*(?:,|as|when|için|iken)?\s*([a-z])\s*(?:->|→|=>|to|yaklaşırken|giderken|=)\s*(\S+?)\s*\)?$/i)) || (m = t.match(/^(?:limit|lim)\s*([a-z])\s*(?:->|→|to)\s*(\S+)\s+(.+)$/i)) && (m = [m[0], m[3], m[1], m[2]])) {
      const n = ifadeAl(m[1]); if (!n) return false;
      const v = m[2], hedefS = m[3].replace(/^\+?(inf|infinity|sonsuz)$/i, 'Infinity').replace(/^-(inf|infinity|sonsuz)$/i, '-Infinity');
      let a; try { a = M.evaluate(hedefS); } catch (e) { return false; }
      const f = derle(n, v);
      kart('Girdi yorumu', `lim<sub><i>${esc(v)}</i>→${fmtH(a)}</sub> ${guzel(n)}`);
      const yakin = yon => { const ds = []; for (let k = 2; k <= 9; k++) { const h = 10 ** -k; ds.push(f(isFinite(a) ? a + yon * h * Math.max(1, Math.abs(a)) : yon * 10 ** (k + 2))); } return ds; };
      const deger = ds => { const s = ds.filter(isFinite); if (s.length < 3) return NaN; const son = s[s.length - 1], onc2 = s[s.length - 2]; if (Math.abs(son) > 1e12) return son > 0 ? Infinity : -Infinity; return Math.abs(son - onc2) < 1e-5 * Math.max(1, Math.abs(son)) ? son : (Math.abs(son) > 1e6 ? (son > 0 ? Infinity : -Infinity) : NaN); };
      let sag, sol;
      if (isFinite(a)) { sag = deger(yakin(1)); sol = deger(yakin(-1)); } else { sag = sol = deger(yakin(a > 0 ? 1 : -1)); }
      const tem = x => { if (!isFinite(x)) return isNaN(x) ? 'belirsiz' : (x > 0 ? '∞' : '−∞'); const r = Math.round(x * 1e6) / 1e6; return kesirYaz(Math.abs(r - Math.round(r)) < 1e-9 ? Math.round(r) : r); };
      if (isFinite(a) && isNaN(sol) && !isNaN(sag)) kart('Sonuç', `<div class="buyuk">${tem(sag)}</div>` + not('Fonksiyon yalnız sağ tarafta tanımlı; sağdan limit.'));
      else if (isFinite(a) && isNaN(sag) && !isNaN(sol)) kart('Sonuç', `<div class="buyuk">${tem(sol)}</div>` + not('Fonksiyon yalnız sol tarafta tanımlı; soldan limit.'));
      else if (isFinite(a) && (sag !== sol && !(Math.abs(sag - sol) < 1e-6))) kart('Sonuç', 'Limit yok: sağdan ve soldan farklı.' + satirlar([['Sağdan', tem(sag)], ['Soldan', tem(sol)]]));
      else kart('Sonuç', `<div class="buyuk">${tem(sag)}</div>` + not('Sayısal yaklaşımla bulundu.'));
      if (isFinite(a)) grafik([{ f, ad: guzel(n) }], { x: [a - 5, a + 5], noktalar: isFinite(sag) ? [[a, sag, RENK[1]]] : [] });
      return true;
    }
    /* Taylor serisi */
    if ((m = t.match(/^(?:taylor|seri|series|maclaurin)\s+(.+?)(?:\s+(\d+))?(?:\s+(?:at|noktasında|etrafında)\s+(-?[\d.]+))?$/i))) {
      const n = ifadeAl(m[1]); if (!n) return false;
      const vars = degiskenler(n); const v = vars.includes('x') ? 'x' : vars[0] || 'x';
      const der = Math.min(+(m[2] || 6), 15), a = m[3] || '0';
      kart('Girdi yorumu', `${guzel(n)} için ${esc(a)} çevresinde ${der}. dereceye kadar Taylor serisi`);
      const sK = bekKart('Seri');
      const [r] = await cas([`taylor(${casYaz(n)},${v},${der},${a})`], 7000);
      if (r) {
        sK.doldur(`<div class="buyuk2">${guzel(r)} + …</div>`, r);
        try { grafik([{ f: derle(n, v), ad: guzel(n), kisa: 'f' }, { f: derle(M.parse(casTers(r)), v), ad: 'seri', kisa: 'seri' }], { x: [+a - 6, +a + 6], lejant: true }); } catch (e) { }
      } else sK.doldur('Hesaplanamadı.');
      return true;
    }
    /* toplam */
    if ((m = t.match(/^(?:toplam|sum|Σ)\s*\(?\s*(.+?)\s*[,;]?\s*([a-z])\s*=\s*(-?\d+)\s*(?:\.\.|to|ile|,|…)\s*(-?\d+|inf|sonsuz)\s*\)?$/i))) {
      const n = ifadeAl(m[1]); if (!n) return false;
      const v = m[2], a = +m[3], sonsuz = /inf|sonsuz/i.test(m[4]), b = sonsuz ? Infinity : +m[4];
      kart('Girdi yorumu', `Σ<sub><i>${esc(v)}</i>=${a}</sub><sup>${sonsuz ? '∞' : b}</sup> ${guzel(n)}`);
      const f = derle(n, v);
      if (!sonsuz && b - a <= 1e6) {
        let s = 0; for (let i = a; i <= b; i++) s += f(i);
        const sK = kart('Sonuç', `<div class="buyuk">${fmtH(s, 14)}</div>`, { duz: fmt(s, 15) });
        if (b - a <= 2000) cas([`sum(${casYaz(n)},${v},${a},${b})`]).then(([r]) => { if (r && /^-?\d+(\/\d+)?$/.test(r) && r !== String(s)) sK.querySelector('.ic').insertAdjacentHTML('beforeend', '<div class="kesin">Kesin: ' + guzel(r) + '</div>'); });
      } else {
        let s = 0, son = 0; for (let i = a; i <= a + 2e6; i++) { const y = f(i); if (!isFinite(y)) break; s += y; son = y; }
        kart('Sonuç', Math.abs(son) < 1e-9 ? `<div class="buyuk">≈ ${fmtH(s, 10)}</div>` + not('İlk iki milyon terimle sayısal yaklaşım.') : 'Seri yakınsamıyor gibi görünüyor.');
      }
      return true;
    }
    /* ebob/ekok boşlukla */
    if ((m = k.match(/^(ebob|ekok|gcd|lcm|obeb|okek)\s*\(?\s*([\d\s,;]+?)\s*\)?$/))) {
      const sy = m[2].split(/[\s,;]+/).filter(Boolean).map(BigInt); if (sy.length < 2) return false;
      const ebob = /ebob|gcd|obeb/.test(m[1]);
      let r = sy[0]; for (const x of sy.slice(1)) r = ebob ? gcdB(r, x) : babs(r * x) / gcdB(r, x);
      kart('Girdi yorumu', (ebob ? 'EBOB' : 'EKOK') + '(' + sy.join(', ') + ')');
      kart('Sonuç', `<div class="buyuk">${r}</div>`, { duz: String(r) });
      kart('Asal çarpanlar', satirlar(sy.map(x => [String(x), ustYaz(carpanla(x).c) || String(x)])));
      return true;
    }
    /* asal mı */
    if ((m = k.match(/^(?:asal mı|asal mi|is prime|prime)\s*(\d+)$/)) || (m = k.match(/^(\d+)\s*(?:asal mı|asal mi|asal mıdır|is prime|prime\??)$/))) {
      const n = BigInt(m[1]); kart('Girdi yorumu', `${n} asal mı?`);
      kart('Cevap', `<div class="buyuk">${asalMi(n) ? 'Evet, asal' : 'Hayır, asal değil'}</div>`);
      tamSayiKartlari(n, false); return true;
    }
    /* taban: 255 to hex, 1010 ikilikten */
    if ((m = k.match(/^(\d+)\s*(?:to|in|->|kaç|=)?\s*(hex|onaltılık|binary|ikilik|ikili|bin|octal|sekizlik|oct|roma|roman)(?:\s*(?:tabanında|sayı|rakamı|rakamıyla|ile))?$/))) {
      const n = BigInt(m[1]), tb = m[2];
      const r = /hex|onalt/.test(tb) ? n.toString(16).toUpperCase() : /bin|ikil/.test(tb) ? n.toString(2) : /oct|sekiz/.test(tb) ? n.toString(8) : roma(Number(n));
      kart('Girdi yorumu', `${n} → ${esc(tb)}`);
      kart('Sonuç', `<div class="buyuk"><code>${esc(r || 'yok (1–3999)')}</code></div>`, { duz: r || '' });
      tamSayiKartlari(n, false); return true;
    }
    if ((m = t.match(/^([01]+)\s*(?:ikilikten|binary|\(2\)|_2)$/i))) { kart('Girdi yorumu', `ikilik ${m[1]} → onluk`); tamSayiKartlari(BigInt('0b' + m[1])); return true; }
    if ((m = t.match(/^([0-9a-f]+)\s*(?:onaltılıktan|hex|\(16\)|_16)$/i))) { kart('Girdi yorumu', `on altılık ${esc(m[1].toUpperCase())} → onluk`); tamSayiKartlari(BigInt('0x' + m[1])); return true; }
    /* Roma rakamı */
    if (/^[MDCLXVI]+$/.test(t)) { const v = romaOku(t); if (v) { kart('Girdi yorumu', `Roma rakamı ${esc(t)}`); tamSayiKartlari(BigInt(v)); return true; } }
    /* sabitler */
    const SB = { 'ışık hızı|isik hizi|speed of light|c': 'speedOfLight', 'yerçekimi ivmesi|yercekimi ivmesi|g|gravity': 'gravity', 'avogadro|avogadro sayısı': 'avogadro', 'planck|planck sabiti': 'planckConstant', 'boltzmann|boltzmann sabiti': 'boltzmann', 'gaz sabiti|ideal gaz sabiti': 'gasConstant', 'gravitasyon sabiti|evrensel çekim sabiti|newton sabiti': 'gravitationConstant', 'elektron kütlesi|electron mass': 'electronMass', 'proton kütlesi|proton mass': 'protonMass', 'elektron yükü|temel yük|elementary charge': 'elementaryCharge' };
    for (const [ad, sab] of Object.entries(SB)) if (new RegExp('^(' + ad + ')$', 'i').test(k) && !(k === 'c' || k === 'g')) {
      const u = M.evaluate(sab); kart('Girdi yorumu', 'fizik sabiti: ' + esc(t)); kart('Değer', `<div class="buyuk">${birimYaz(u)}</div>`, { duz: u.format({ precision: 12 }) }); return true;
    }
    const SY = { 'pi': ['pi', 'π (pi)', 'Çemberin çevresinin çapına oranı.'], 'e': ['e', 'e (Euler sayısı)', 'Doğal logaritmanın tabanı.'], 'altın oran|golden ratio|phi|φ': ['phi', 'φ (altın oran)', '(1 + √5) / 2'], 'tau|τ': ['tau', 'τ (tau)', '2π'] };
    for (const [ad, [sym, baslik, ac2]] of Object.entries(SY)) if (new RegExp('^(' + ad + ')$', 'i').test(k)) {
      const v = MB.evaluate(sym).toSignificantDigits(60).toString();
      kart('Girdi yorumu', esc(baslik)); kart('Ondalık açılım', `<code class="uzun">${v}…</code>`, { duz: v }); kart('Tanım', esc(ac2)); return true;
    }
    return false;
  }

  /* ---------- 11. metin (son çare) ---------- */
  const MORS = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.', 'ç': '-.-..', 'ğ': '--.-.', 'ı': '..', 'ö': '---.', 'ş': '.--..', 'ü': '..--' };
  function metinKartlari(t) {
    kart('Girdi yorumu', 'metin: “' + esc(t) + '”' + not('Bunu bir hesap olarak anlayamadım; metin olarak inceledim. Aşağıdaki örneklerden birini deneyebilirsin.'));
    const harf = [...t].filter(c => /\p{L}/u.test(c)), sesli = harf.filter(c => /[aeıioöuüâîû]/i.test(c)).length, kel = t.split(/\s+/).filter(Boolean);
    kart('Sayımlar', satirlar([['Karakter', String([...t].length)], ['Boşluksuz karakter', String([...t].filter(c => !/\s/.test(c)).length)], ['Harf', String(harf.length)], ['Sesli / sessiz harf', `${sesli} / ${harf.length - sesli}`], ['Kelime', String(kel.length)], ['Hece (yaklaşık)', String(sesli)]]));
    const ters = [...t].reverse().join(''), pal = kucuk(t).replace(/[^\p{L}\d]/gu, '');
    kart('Dönüşümler', satirlar([['Tersten', esc(ters)], ['BÜYÜK HARF', esc(t.toLocaleUpperCase('tr'))], ['küçük harf', esc(kucuk(t))], ['Palindrom mu', pal.length > 1 && pal === [...pal].reverse().join('') ? 'evet' : 'hayır']]));
    const mors = [...kucuk(t)].map(c => c === ' ' ? '/' : MORS[c] || '').filter(Boolean).join(' ');
    const ikili = [...new TextEncoder().encode(t)].slice(0, 32).map(b => b.toString(2).padStart(8, '0')).join(' ');
    kart('Kodlamalar', satirlar([['Mors', `<code>${esc(mors)}</code>`], ['İkilik (UTF-8)', `<code>${esc(ikili)}${t.length > 32 ? ' …' : ''}</code>`], ['Base64', `<code>${esc(btoa(unescape(encodeURIComponent(t))))}</code>`]]));
    ornekGoster(true);
  }

  /* ---------------- ana akış ---------------- */
  async function coz(ham) {
    ham = String(ham || '').trim();
    tur++; kap.innerHTML = ''; D.body.classList.toggle('sonuclu', !!ham);
    if (!ham) { ornekGoster(true); return; }
    ornekGoster(false);
    const no = tur;
    try {
      if (renkDene(ham) || tarihDene(ham) || yuzdeDene(ham)) return;
      if (await komutDene(ham)) return;
      if (no !== tur) return;
      if (birimDene(ham)) return;
      let s = duzelt(ham).replace(/\s*=\s*\??\s*$/, '').replace(/\s+(kaç|kac|kaçtır|kactir|nedir|eder|hesapla|=)\s*\??$/i, '').replace(/^(hesapla|calculate|compute)\s+/i, '').trim();
      if (listeDene(s)) return;
      if (await denklemDene(s)) return;
      let node; try { node = M.parse(s); } catch (e) { node = null; }
      if (!node) { metinKartlari(ham); return; }
      const vars = degiskenler(node);
      let deger, hata = null;
      try { deger = node.evaluate(); } catch (e) { hata = e; }
      /* yalnız harflerden oluşan ve birim gibi görünen (h^2, m*g*h) ifadeler: değişken say */
      const birimGibi = deger && deger.type === 'Unit' && !/\d/.test(s);
      if (vars.length && (hata || birimGibi)) {
        if (vars.some(v => v.length > 2 && !/^(theta|alpha|beta|gamma|lambda|omega|sigma|delta|mu|phi)$/.test(v))) { metinKartlari(ham); return; }
        kart('Girdi yorumu', guzel(node) + (s !== ham && /log10/.test(s) && /log/i.test(ham) ? not('log: 10 tabanında, ln: doğal logaritma.') : ''));
        await fonksiyonKartlari(node, vars);
        return;
      }
      if (hata) { metinKartlari(ham); return; }
      if (typeof deger === 'function' || deger === undefined) { metinKartlari(ham); return; }
      kart('Girdi yorumu', guzel(node) + (/log10/.test(s) && /\blog\b/i.test(ham) ? not('log: 10 tabanında, ln: doğal logaritma.') : ''));
      if (deger && deger.type === 'Unit') { kart('Sonuç', `<div class="buyuk">${birimYaz(deger)}</div>`, { duz: deger.format({ precision: 12 }) }); birimKarti(deger, true); return; }
      if (deger && (deger.type === 'DenseMatrix' || deger.type === 'SparseMatrix')) { matrisKartlari(deger); return; }
      if (deger && deger.type === 'ResultSet') { kart('Sonuç', deger.entries.map(x => esc(M.format(x, { precision: 12 }))).join('<br>')); return; }
      await sayiKartlari(s, node, deger);
    } catch (e) {
      if (no === tur) { kap.innerHTML = ''; metinKartlari(ham); console.warn(e); }
    }
  }

  /* ---------------- arayüz ---------------- */
  const form = $('#form'), q = $('#q'), temizle = $('#temizle');
  const ORNEK = ['x^2 - 5x + 6', 'türev sin(x)^2', 'integral x^2 0 ile 3', 'x + y = 10, x - y = 2', '5 km kaç mil', '97 asal mı', '12.03.1990 ile bugün', '1500 + %20', '[[2,1],[1,3]]', 'lim x->0 sin(x)/x', '1, 4, 4, 7, 9, 12', '#5b4ee6'];
  const ornekKap = $('#ornek');
  ornekKap.innerHTML = '<span data-en="Try:">Dene:</span> ' + ORNEK.map(o => `<button type="button" class="orn">${esc(o)}</button>`).join('') + '<button type="button" id="tum-ac" aria-expanded="false" aria-controls="tum">Tüm örnekler <span class="ok">▾</span></button>';
  /* kategorili tüm örnekler */
  const tum = $('#tum'), KAT = window.MATAI_ORNEK || [];
  const toplamOrn = KAT.reduce((t, k) => t + k[2].length, 0);
  tum.innerHTML = `<div class="tum-ust"><input id="tum-ara" type="search" placeholder="${toplamOrn} örnekte ara…" aria-label="Örneklerde ara"><div class="tum-kat">${KAT.map((k, i) => `<button type="button" data-k="${i}">${k[0]} ${esc(k[1])}</button>`).join('')}</div></div>` +
    KAT.map((k, i) => `<section class="kat" id="kat-${i}"><h3>${k[0]} ${esc(k[1])} <small>${k[2].length}</small></h3><div>${k[2].map(o => `<button type="button" class="orn">${esc(o)}</button>`).join('')}</div></section>`).join('') + '<p class="tum-yok" hidden>Eşleşen örnek yok; aradığını doğrudan kutuya yazmayı dene.</p>';
  const tumAc = $('#tum-ac');
  const tumGoster = a => { tum.hidden = !a; tumAc.setAttribute('aria-expanded', a); tumAc.classList.toggle('acik', a); };
  tumAc.addEventListener('click', () => tumGoster(tum.hidden));
  const calis = b => { q.value = b.textContent; tumGoster(false); gonder(); scrollTo({ top: 0, behavior: 'smooth' }); };
  ornekKap.addEventListener('click', e => { const b = e.target.closest('button.orn'); if (b) calis(b); });
  tum.addEventListener('click', e => {
    const b = e.target.closest('button.orn'); if (b) return calis(b);
    const k = e.target.closest('.tum-kat button'); if (k) { const h = $('#kat-' + k.dataset.k); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
  const tumAra = $('#tum-ara');
  tumAra.addEventListener('input', () => {
    const t = kucuk(tumAra.value.trim()); let hic = true;
    tum.querySelectorAll('.kat').forEach(sec => {
      const baslikUy = kucuk(sec.querySelector('h3').textContent).includes(t); let gor = 0;
      sec.querySelectorAll('button.orn').forEach(b => { const u = !t || baslikUy || kucuk(b.textContent).includes(t); b.hidden = !u; if (u) gor++; });
      sec.hidden = !gor; if (gor) hic = false;
    });
    tum.querySelector('.tum-yok').hidden = !hic;
  });
  function ornekGoster() { ornekKap.hidden = false; }
  function gonder(gecmis = true) {
    const v = q.value.trim();
    const u = new URL(location.href); if (v) u.searchParams.set('q', v); else u.searchParams.delete('q');
    if (gecmis && u.href !== location.href) history.pushState({ q: v }, '', u);
    D.title = (v ? v + ' · ' : '') + 'Matai · erdevelop';
    temizle.hidden = !v;
    paylasBar.hidden = true;
    const p = coz(v); if (v) Promise.resolve(p).finally(() => { if (q.value.trim() === v) paylasBar.hidden = false; });
    if (v && matchMedia('(max-width: 700px)').matches) q.blur();
  }
  form.addEventListener('submit', e => { e.preventDefault(); gonder(); });
  q.addEventListener('input', () => { temizle.hidden = !q.value; });
  q.addEventListener('focus', () => isciKur(), { once: true });
  temizle.addEventListener('click', () => { q.value = ''; temizle.hidden = true; q.focus(); gonder(); });
  addEventListener('popstate', () => { q.value = new URLSearchParams(location.search).get('q') || ''; gonder(false); });
  /* sembol klavyesi */
  const kl = $('#klavye');
  $('#kl-ac').addEventListener('click', () => { kl.hidden = !kl.hidden; $('#kl-ac').setAttribute('aria-expanded', !kl.hidden); });
  kl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const ek = b.dataset.k || b.textContent, a = q.selectionStart ?? q.value.length, z = q.selectionEnd ?? a;
    q.value = q.value.slice(0, a) + ek + q.value.slice(z); const p = a + ek.length - (ek.endsWith('()') ? 1 : 0);
    q.focus(); q.setSelectionRange(p, p); temizle.hidden = false;
  });
  /* paylaş: bağlantı, PNG, PDF */
  const paylasBar = $('#paylas');
  let h2i = null;
  const h2iYukle = () => h2i || (h2i = new Promise((ok, no) => { const sc = D.createElement('script'); sc.src = 'lib/html-to-image.js?v=1.11.13'; sc.onload = () => ok(window.htmlToImage); sc.onerror = no; D.head.appendChild(sc); }));
  const dosyaAdi = uz => 'matai-' + (q.value.trim().replace(/[^\p{L}\d]+/gu, '-').replace(/^-|-$/g, '').slice(0, 40) || 'sonuc') + '.' + uz;
  const bildir = (b, m) => { const e = b.innerHTML; b.textContent = m; setTimeout(() => b.innerHTML = e, 1600); };
  paylasBar.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    const url = location.href, baslik = 'Matai: ' + q.value.trim();
    if (b.dataset.p === 'link') {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title: baslik, url }); } catch (x) { } return; }
      try { await navigator.clipboard.writeText(url); bildir(b, '✓ Bağlantı kopyalandı'); } catch (x) { prompt('Bağlantı', url); }
    } else if (b.dataset.p === 'png') {
      bildir(b, 'Hazırlanıyor…');
      try {
        const H = await h2iYukle(), alan = $('#rapor');
        D.body.classList.add('cekim');
        const bg = getComputedStyle(D.documentElement).getPropertyValue('--m-bg').trim() || '#fff';
        const blob = await H.toBlob(alan, { pixelRatio: 2, backgroundColor: bg, width: alan.offsetWidth, height: alan.offsetHeight, style: { margin: '0' }, filter: n => !(n.classList && (n.classList.contains('kopya') || n.classList.contains('gr-dg') || n.id === 'paylas' || n.id === 'klavye' || n.id === 'ornek' || n.id === 'tum' || n.id === 'temizle' || n.id === 'kl-ac' || n.id === 'git')) });
        D.body.classList.remove('cekim');
        const dosya = new File([blob], dosyaAdi('png'), { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [dosya] }) && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ files: [dosya], title: baslik }); } catch (x) { } }
        else { const a = D.createElement('a'); a.href = URL.createObjectURL(blob); a.download = dosya.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
      } catch (x) { D.body.classList.remove('cekim'); bildir(b, 'Resim oluşturulamadı'); console.warn(x); }
    } else if (b.dataset.p === 'pdf') {
      const t = D.title; D.title = dosyaAdi('pdf').replace(/\.pdf$/, ''); print(); setTimeout(() => D.title = t, 500);
    }
  });
  const ilk = new URLSearchParams(location.search).get('q');
  if (ilk) { q.value = ilk; gonder(false); } else ornekGoster(true);
  window.__matai = { coz, birimCevir, duzelt };
})();
