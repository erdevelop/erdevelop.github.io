/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Bilardo — 8 top (amerikan). Dikey masa (en 1, boy 2), 6 cep. Önce düz (1–7) ya da çizgili (9–15) grubunu bitir, sonra 8'i sok.
   Fizik: sabit adımlı, yalnız + − × ÷ ve karekök kullanır (her tarayıcıda aynı sonucu verir: çevrimiçi ve tekrar izleme güvenli).
   Hamle: "ex,ey;dx,dy,g" — elde top varsa beyazın yeri, vuruş yönü ve gücü. Kurallar sadeleştirilmiş: faulde rakibe elde top. */
(function () {
'use strict';
const TW = 1, TH = 2, R = .028, CEP = [[0, 0, .062], [TW, 0, .062], [0, TH / 2, .052], [TW, TH / 2, .052], [0, TH, .062], [TW, TH, .062]];
const VMAX = 5.6, SURT = .85, DT = 1 / 300;
const grubu = i => i === 0 ? '' : i === 8 ? '8' : i < 8 ? 'd' : 'c';
const rnd = S => { S.rs = (S.rs * 1103515245 + 12345) & 0x7fffffff; return S.rs / 0x7fffffff; };
function dizilim(S) {
  const B = Array.from({ length: 16 }, () => [0, 0, 1]); B[0] = [.5, 1.55, 1];
  const yer = [], dy = R * 2 * .8661 + .0004; for (let r = 0; r < 5; r++) for (let k = 0; k <= r; k++) yer.push([.5 + (k - r / 2) * (R * 2 + .0004), .5 - r * dy]);
  /* 8 ortada (3. sıra orta), arka köşelerde bir düz bir çizgili */
  const top = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15]; for (let i = top.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1));[top[i], top[j]] = [top[j], top[i]]; }
  const sira = Array(15).fill(0); sira[4] = 8; const dz = top.find(x => x < 8), cz = top.find(x => x > 8); sira[10] = dz; sira[14] = cz;
  const kalan = top.filter(x => x !== dz && x !== cz); let q = 0; for (let i = 0; i < 15; i++) if (!sira[i]) sira[i] = kalan[q++];
  sira.forEach((b, i) => { B[b] = [yer[i][0], yer[i][1], 1]; }); return B;
}
/* atış simülasyonu: B (yerinde değiştirir). kayit: her n adımda konum kopyası */
function simule(B, dx, dy, g, kayit) {
  const n = B.length, V = B.map(() => [0, 0]); const m = Math.sqrt(dx * dx + dy * dy) || 1; V[0] = [dx / m * g * VMAX, dy / m * g * VMAX];
  let ilk = -1, dusen = [], bant = 0, adim = 0; const kare = [];
  for (; adim < 300 * 25; adim++) {
    let hareket = false;
    for (let i = 0; i < n; i++) { if (!B[i][2]) continue; const v = V[i]; const s = Math.sqrt(v[0] * v[0] + v[1] * v[1]); if (s < 1e-4) { v[0] = v[1] = 0; continue; } hareket = true;
      const yeni = Math.max(0, s - SURT * DT), k = yeni / s; v[0] *= k; v[1] *= k; B[i][0] += v[0] * DT; B[i][1] += v[1] * DT; }
    if (!hareket) break;
    /* top-top */
    for (let i = 0; i < n; i++) { if (!B[i][2]) continue; for (let j = i + 1; j < n; j++) { if (!B[j][2]) continue;
      const ex = B[j][0] - B[i][0], ey = B[j][1] - B[i][1], d2 = ex * ex + ey * ey; if (d2 >= 4 * R * R || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = ex / d, ny = ey / d, rv = (V[i][0] - V[j][0]) * nx + (V[i][1] - V[j][1]) * ny;
      const ort = (2 * R - d) / 2; B[i][0] -= nx * ort; B[i][1] -= ny * ort; B[j][0] += nx * ort; B[j][1] += ny * ort;
      if (rv > 0) { const im = rv * .975; V[i][0] -= im * nx; V[i][1] -= im * ny; V[j][0] += im * nx; V[j][1] += im * ny; if (ilk < 0 && (i === 0 || j === 0)) ilk = i === 0 ? j : i; } } }
    /* cepler ve bantlar */
    for (let i = 0; i < n; i++) { if (!B[i][2]) continue; const b = B[i];
      let cepte = false, agiz = false; for (const [px, py, pr] of CEP) { const ex = b[0] - px, ey = b[1] - py, d2 = ex * ex + ey * ey; if (d2 < pr * pr) { cepte = true; break; } if (d2 < pr * pr * 3.2) agiz = true; }
      if (cepte) { b[2] = 0; V[i] = [0, 0]; dusen.push(i); continue; }
      if (agiz) continue;
      if (b[0] < R) { b[0] = R; V[i][0] = -V[i][0] * .78; if (i === 0) bant++; } else if (b[0] > TW - R) { b[0] = TW - R; V[i][0] = -V[i][0] * .78; if (i === 0) bant++; }
      if (b[1] < R) { b[1] = R; V[i][1] = -V[i][1] * .78; } else if (b[1] > TH - R) { b[1] = TH - R; V[i][1] = -V[i][1] * .78; } }
    /* masadan taşanlar (ağızdan dışarı) cebe düştü say */
    for (let i = 0; i < n; i++) { const b = B[i]; if (b[2] && (b[0] < -R || b[0] > TW + R || b[1] < -R || b[1] > TH + R)) { b[2] = 0; V[i] = [0, 0]; dusen.push(i); } }
    if (kayit && adim % 5 === 0) kare.push(B.map(b => [b[0], b[1], b[2]]));
  }
  if (kayit) kare.push(B.map(b => [b[0], b[1], b[2]]));
  return { ilk, dusen, kare };
}
const yuvarla = x => Math.round(x * 1e4) / 1e4;
function coz(h) { const [a, b] = String(h).split(';'); const e = b != null ? a.split(',').map(Number) : null, v = (b != null ? b : a).split(',').map(Number); return { e: e && e.length === 2 && e.every(isFinite) ? e : null, dx: v[0], dy: v[1], g: v[2] }; }
const bos = (B, x, y) => x >= R && x <= TW - R && y >= R && y <= TH - R && B.every((b, i) => i === 0 || !b[2] || (b[0] - x) ** 2 + (b[1] - y) ** 2 >= 4 * R * R * 1.02);
const BL = {
  yeni({ ilk }) { const S = { rs: (Math.random() * 2 ** 31) | 0, s: ilk || 0, grup: [null, null], elde: false, atis: 0, son: null, kaz: -1, neden: '' }; S.B = dizilim(S); return S; },
  sira: S => S.s,
  bitti: S => S.kaz < 0 ? null : { k: S.kaz, neden: S.neden },
  uygula(S, p, h) {
    if (S.kaz >= 0 || p !== S.s) return false; const H = coz(h); if (!(isFinite(H.dx) && isFinite(H.dy) && isFinite(H.g)) || (H.dx === 0 && H.dy === 0)) return false;
    const g = Math.max(.05, Math.min(1, H.g)), B = S.B;
    if (H.e) { if (!S.elde || !bos(B, H.e[0], H.e[1])) return false; B[0] = [H.e[0], H.e[1], 1]; }
    const once = B.map(b => b.slice()), elde0 = S.elde; S.elde = false;
    const r = simule(B, H.dx, H.dy, g, false), dusen = r.dusen, kendi = S.grup[p];
    const benimKalan = () => B.some((b, i) => b[2] && kendi && grubu(i) === kendi);
    let faul = '';
    if (r.ilk < 0) faul = 'Hiçbir topa değmedi';
    else if (dusen.includes(0)) faul = 'Beyaz top cebe düştü';
    else if (kendi && grubu(r.ilk) !== kendi && !(r.ilk === 8 && !once.some((b, i) => b[2] && grubu(i) === kendi))) faul = 'Önce kendi topuna vurmalıydın';
    else if (!kendi && r.ilk === 8 && S.atis > 0) faul = 'Önce siyah 8’e vurulmaz';
    const sekiz = dusen.includes(8), kendiOnce = kendi ? once.some((b, i) => b[2] && grubu(i) === kendi) : true;
    S.son = { p, h, dusen, faul, once: elde0 ? null : null };
    S.atis++;
    if (sekiz) { if (S.atis === 1 && !faul) { /* açılışta 8: geri koy */ B[8] = [.5, .5, 1]; }
      else { S.kaz = (!faul && kendi && !kendiOnce) ? p : 1 - p; S.neden = S.kaz === p ? 'Siyah 8 cebe girdi' : faul ? '8 faulle girdi' : '8 erken girdi'; return true; } }
    if (dusen.includes(0)) B[0] = [.5, 1.55, 1];
    if (dusen.includes(0) && !bos(B, .5, 1.55)) { for (let y = 1.55; y < TH - R; y += .02) if (bos(B, .5, y)) { B[0] = [.5, y, 1]; break; } }
    const toplar = dusen.filter(i => i !== 0 && i !== 8);
    if (!faul && !kendi && toplar.length && S.atis > 1) { const gr = grubu(toplar[0]); S.grup[p] = gr; S.grup[1 - p] = gr === 'd' ? 'c' : 'd'; }
    const kendiGirdi = toplar.some(i => S.grup[p] ? grubu(i) === S.grup[p] : true);
    if (faul) { S.s = 1 - p; S.elde = true; }
    else if (!kendiGirdi) S.s = 1 - p;
    S.son.devam = S.s === p; void benimKalan;
    return true;
  },
  bot(S, p, sev) {
    const B = S.B.map(b => b.slice());
    if (S.atis === 0) { const g = .85 + Math.random() * .15; return `${yuvarla((Math.random() - .5) * .02)},${-1},${g.toFixed(3)}`; }
    const kendi = S.grup[p], hedefler = [];
    for (let i = 1; i < 16; i++) { if (!B[i][2]) continue; const gr = grubu(i); if (kendi ? (gr === kendi) : gr !== '8') hedefler.push(i); }
    if (!hedefler.length && B[8][2]) hedefler.push(8);
    const aday = [];
    const yolTemiz = (ax, ay, bx, by, haric) => B.every((b, i) => { if (!b[2] || haric.includes(i)) return true; const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((b[0] - ax) * vx + (b[1] - ay) * vy) / L)); const qx = ax + vx * t - b[0], qy = ay + vy * t - b[1]; return qx * qx + qy * qy > 4 * R * R * .97; });
    const cepYer = ([px, py]) => [px === 0 ? R * .6 : px === TW ? TW - R * .6 : px, py === 0 ? R * .6 : py === TH ? TH - R * .6 : py];
    const atislar = (cx, cy) => { const L = []; for (const t of hedefler) for (const c of CEP) { const [px, py] = cepYer(c); const T = B[t], ux = px - T[0], uy = py - T[1], ud = Math.sqrt(ux * ux + uy * uy); if (ud < 1e-6) continue;
        const gx = T[0] - ux / ud * 2 * R, gy = T[1] - uy / ud * 2 * R, ax = gx - cx, ay = gy - cy, ad = Math.sqrt(ax * ax + ay * ay); if (ad < 1e-6) continue;
        const kes = (ax * ux + ay * uy) / (ad * ud); if (kes < .25) continue;
        if (!yolTemiz(cx, cy, gx, gy, [0, t]) || !yolTemiz(T[0], T[1], px, py, [t])) continue;
        L.push({ t, dx: ax / ad, dy: ay / ad, puan: kes * 2 - (ad + ud) * .35, mesafe: ad + ud }); } return L.sort((a, b) => b.puan - a.puan); };
    let yer = null;
    if (S.elde) { /* elde top: iyi bir atış verecek konum ara */ let en = null;
      for (const t of hedefler) for (const c of CEP) { const [px, py] = cepYer(c), T = B[t], ux = px - T[0], uy = py - T[1], ud = Math.sqrt(ux * ux + uy * uy) || 1;
        for (const uz of [.18, .3, .45]) { const x = T[0] - ux / ud * (2 * R + uz), y = T[1] - uy / ud * (2 * R + uz); if (!bos(B, x, y)) continue; const A = atislar(x, y); if (A.length && (!en || A[0].puan > en.p)) en = { x, y, p: A[0].puan }; } }
      if (!en) { for (let k = 0; k < 40 && !en; k++) { const x = R + Math.random() * (TW - 2 * R), y = R + Math.random() * (TH - 2 * R); if (bos(B, x, y)) en = { x, y }; } }
      yer = en; B[0] = [yer.x, yer.y, 1]; }
    const cx = B[0][0], cy = B[0][1], A = atislar(cx, cy).slice(0, 6), gurultu = [.05, .02, .005][sev];
    let en = null, ep = -1e9;
    for (const a of A) for (const g of [.45, .65, .85]) { const C = B.map(b => b.slice()), r = simule(C, a.dx, a.dy, g, false);
      let pu = 0; const kendiGr = S.grup[p]; if (r.dusen.includes(0)) pu -= 40; if (r.ilk < 0) pu -= 40;
      r.dusen.forEach(i => { if (i === 8) pu += (kendiGr && !B.some((b, j) => b[2] && grubu(j) === kendiGr) && !r.dusen.includes(0)) ? 500 : -500; else if (i && (!kendiGr || grubu(i) === kendiGr)) pu += 25; else if (i) pu -= 8; });
      pu += a.puan * 3 - Math.abs(g - .6) * 2; if (pu > ep) { ep = pu; en = { dx: a.dx, dy: a.dy, g }; } }
    if (!en) { /* güvenlik: en yakın kendi topuna hafifçe vur */ let t = hedefler[0], md = 1e9; hedefler.forEach(i => { const d = (B[i][0] - cx) ** 2 + (B[i][1] - cy) ** 2; if (d < md) { md = d; t = i; } }); const T = B[t] || [.5, .5]; en = { dx: T[0] - cx, dy: T[1] - cy, g: .45 }; }
    const aci = (Math.random() - .5) * 2 * gurultu, co = Math.cos(aci), si = Math.sin(aci); const dx = en.dx * co - en.dy * si, dy = en.dx * si + en.dy * co;
    const g = Math.max(.1, Math.min(1, en.g + (Math.random() - .5) * [.15, .08, .03][sev]));
    return `${yer ? yuvarla(yer.x) + ',' + yuvarla(yer.y) + ';' : ''}${yuvarla(dx)},${yuvarla(dy)},${g.toFixed(3)}`;
  }
};
if (typeof module !== 'undefined' && module.exports) { module.exports = Object.assign({ simule, dizilim, coz, R, TW, TH }, BL); return; }
if (!window.registerGame) return;
const RENK = ['#fff', '#facc15', '#2563eb', '#dc2626', '#7c3aed', '#f97316', '#16a34a', '#7f1d1d', '#111827'];
const CSS = `
.bl{display:flex;flex-direction:column;gap:8px;align-items:center}
.bl canvas{display:block;border-radius:16px;touch-action:none;box-shadow:0 10px 26px rgba(0,0,0,.3)}
.bl-alt{display:flex;gap:6px;align-items:center;width:100%}
.bl-alt input{flex:1;accent-color:#16a34a;height:26px}
.bl-alt button{padding:11px 14px;border-radius:12px;background:var(--bg2);font-weight:900;color:var(--ink);font-size:14px}.bl-alt button.vur{background:#16a34a;color:#fff;padding:11px 20px}
.bl-alt button:disabled{opacity:.4}
.bl-bilgi{display:flex;justify-content:space-between;width:100%;font-weight:800;font-size:12.5px;color:var(--ink-soft);gap:8px}
.bl-bilgi span{display:flex;align-items:center;gap:4px;flex-wrap:wrap}.bl-bilgi i{width:12px;height:12px;border-radius:50%;display:inline-block;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)}
.bl-olay{font-weight:800;font-size:13px;color:var(--ink-soft);text-align:center;min-height:18px}
`;
registerGame({
  id: 'bilardo', title: 'Bilardo', category: 'Masa', noRestart: true,
  tags: 'bilardo 8 top amerikan bilardo pool snooker isteka cep iki kişilik çevrimiçi bilgisayara karşı',
  aciklama: '8 toplu amerikan bilardosu: düzleri ya da çizgilileri cebe sok, sonra siyah 8’i gir. Gerçekçi fizik, nişan çizgisi; bilgisayara karşı ya da çevrimiçi.',
  cover: '<svg viewBox="0 0 90 90" xmlns="http://www.w3.org/2000/svg"><rect x="16" y="4" width="58" height="82" rx="8" fill="#6b3f1a"/><rect x="22" y="10" width="46" height="70" rx="3" fill="#15803d"/>' + [[22, 10], [68, 10], [22, 45], [68, 45], [22, 80], [68, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#0b1f10"/>`).join('') + [[45, 26, '#facc15'], [41, 21, '#dc2626'], [49, 21, '#2563eb'], [45, 21, '#111827'], [37, 16, '#16a34a'], [53, 16, '#f97316']].map(([x, y, f]) => `<circle cx="${x}" cy="${y}" r="3.700" fill="${f}"/>`).join('') + '<circle cx="45" cy="62" r="3.700" fill="#fff"/><path d="M45 66 52 86" stroke="#d6a96c" stroke-width="2.500" stroke-linecap="round"/><path d="M45 58 45 30" stroke="#fff" stroke-dasharray="2 2" stroke-width="1"/></svg>',
  icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="9" r="5"/><circle cx="9" cy="9" r="2"/><path d="M13 13l8 8"/></svg>',
  shareText() { return (this._k && this._k.paylas()) || 'Bilardo: 8 topu cebe sok!'; },
  render(root, api) {
    const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
    let aci = { x: 0, y: -1 }, guc = .6, kuyruk = [], oynuyor = false, son = null, yerlesim = null, cv = null, cx = null, olcek = 200, aktifC = null, aktifS = null, kare = null, sonH = '';
    const M = .06; /* bant payı */
    function boyut(alan) { const W = Math.min(alan.clientWidth || 340, 460), ust = alan.getBoundingClientRect().top, H = Math.max(380, innerHeight - Math.max(80, ust) - 150);
      olcek = Math.floor(Math.min(W / (TW + 2 * M), H / (TH + 2 * M))); const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = (TW + 2 * M) * olcek * dpr; cv.height = (TH + 2 * M) * olcek * dpr; cv.style.width = (TW + 2 * M) * olcek + 'px'; cv.style.height = (TH + 2 * M) * olcek + 'px'; cx.setTransform(olcek * dpr, 0, 0, olcek * dpr, M * olcek * dpr, M * olcek * dpr); }
    function topCiz(i, x, y) { const c = cx; if (i === 0) { c.fillStyle = '#fbfbf5'; } else c.fillStyle = i > 8 ? '#fbfbf5' : RENK[i];
      c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
      if (i > 8) { c.save(); c.beginPath(); c.arc(x, y, R, 0, 7); c.clip(); c.fillStyle = RENK[i - 8]; c.fillRect(x - R, y - R * .55, R * 2, R * 1.1); c.restore(); }
      if (i) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, R * .48, 0, 7); c.fill(); c.fillStyle = '#111'; c.font = `900 ${R * .62}px system-ui`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i, x, y + R * .03); }
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(x - R * .35, y - R * .4, R * .22, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = .002; c.beginPath(); c.arc(x, y, R, 0, 7); c.stroke(); }
    function masaCiz(B, kilavuz) {
      const c = cx; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.restore();
      c.fillStyle = '#5b3416'; yuvarlak(-M, -M, TW + 2 * M, TH + 2 * M, .05); c.fill(); c.fillStyle = '#0f6b35'; c.fillRect(-.012, -.012, TW + .024, TH + .024);
      const g = c.createRadialGradient(TW / 2, TH / 2, .1, TW / 2, TH / 2, 1.2); g.addColorStop(0, '#1a9a4e'); g.addColorStop(1, '#127a3c'); c.fillStyle = g; c.fillRect(0, 0, TW, TH);
      c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = .004; c.beginPath(); c.moveTo(0, 1.55); c.lineTo(TW, 1.55); c.stroke(); c.beginPath(); c.arc(.5, .5, .008, 0, 7); c.fillStyle = 'rgba(255,255,255,.4)'; c.fill();
      c.fillStyle = '#e7c48f'; for (const k of [.25, .5, .75]) { c.fillRect(k * TW - .006, -M * .55, .012, .012); c.fillRect(k * TW - .006, TH + M * .45, .012, .012); } for (const k of [.25, .75, 1.25, 1.75]) { c.fillRect(-M * .55, k - .006, .012, .012); c.fillRect(TW + M * .45, k - .006, .012, .012); }
      CEP.forEach(([x, y, r]) => { c.fillStyle = '#071209'; c.beginPath(); c.arc(x, y, r * .95, 0, 7); c.fill(); });
      if (kilavuz) kilavuzCiz(B);
      B.forEach((b, i) => { if (!b[2]) return; c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(b[0] + .006, b[1] + .008, R, 0, 7); c.fill(); });
      B.forEach((b, i) => { if (b[2]) topCiz(i, b[0], b[1]); });
      function yuvarlak(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    }
    function kilavuzCiz(B) {
      const c = cx, b0 = B[0]; if (!b0[2]) return; const dx = aci.x, dy = aci.y;
      /* ilk çarpma: toplar ya da bant */
      let tMin = 5, hedef = -1;
      B.forEach((b, i) => { if (!i || !b[2]) return; const fx = b0[0] - b[0], fy = b0[1] - b[1], bb = fx * dx + fy * dy, cc = fx * fx + fy * fy - 4 * R * R, D = bb * bb - cc; if (D < 0) return; const t = -bb - Math.sqrt(D); if (t > 0 && t < tMin) { tMin = t; hedef = i; } });
      for (const [lim, k, v] of [[R, 0, dx], [TW - R, 0, dx], [R, 1, dy], [TH - R, 1, dy]]) { if (!v) continue; const t = (lim - b0[k]) / v; if (t > 0 && t < tMin) { tMin = t; hedef = -1; } }
      const gx = b0[0] + dx * tMin, gy = b0[1] + dy * tMin;
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = .005; c.setLineDash([.02, .015]); c.beginPath(); c.moveTo(b0[0], b0[1]); c.lineTo(gx, gy); c.stroke(); c.setLineDash([]);
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(gx, gy, R, 0, 7); c.stroke();
      if (hedef > 0) { const T = B[hedef], nx = T[0] - gx, ny = T[1] - gy, n = Math.sqrt(nx * nx + ny * ny) || 1; c.strokeStyle = 'rgba(255,235,150,.9)'; c.beginPath(); c.moveTo(T[0], T[1]); c.lineTo(T[0] + nx / n * .25, T[1] + ny / n * .25); c.stroke(); }
      /* ıstaka */
      const uz = .9, geri = .04 + guc * .12; c.strokeStyle = '#d6a96c'; c.lineWidth = .016; c.lineCap = 'round'; c.beginPath(); c.moveTo(b0[0] - dx * (R + geri), b0[1] - dy * (R + geri)); c.lineTo(b0[0] - dx * (R + geri + uz), b0[1] - dy * (R + geri + uz)); c.stroke();
      c.strokeStyle = '#f5f5f4'; c.lineWidth = .016; c.beginPath(); c.moveTo(b0[0] - dx * (R + geri), b0[1] - dy * (R + geri)); c.lineTo(b0[0] - dx * (R + geri + .03), b0[1] - dy * (R + geri + .03)); c.stroke(); c.lineCap = 'butt';
    }
    function bilgi(S, c) {
      const el = aktifAlan && aktifAlan.querySelector('#bl-b'); if (!el) return;
      const gr = p => S.grup[p] ? (S.grup[p] === 'd' ? 'Düzler' : 'Çizgililer') : 'Açık masa', kal = p => S.grup[p] ? [...Array(16).keys()].filter(i => S.B[i][2] && grubu(i) === S.grup[p]) : [];
      el.innerHTML = [0, 1].map(p => `<span><b>${c.ad(p)}</b>: ${gr(p)} ${kal(p).map(i => `<i style="background:${i > 8 ? `linear-gradient(#fff 25%,${RENK[i - 8]} 25% 75%,#fff 75%)` : RENK[i]}"></i>`).join('')}</span>`).join('');
    }
    let aktifAlan = null;
    function olay(S, c) { const s = S.son; if (!s) return S.atis === 0 ? `${c.ad(S.s)} açılış atışını yapıyor.` : ''; const ad = c.ad(s.p);
      if (s.faul) return `⚠️ ${ad}: ${s.faul}. Beyaz top elde, sıra ${c.ad(S.s)}${S.s === c.ben ? 'de' : 'da'}.`;
      const d = s.dusen.filter(i => i && i !== 8); return d.length ? `${ad} ${d.join(', ')} numarayı soktu${s.devam ? ', devam ediyor.' : '.'}` : `${ad} top sokamadı.`; }
    function ciz(alan, S, c) {
      aktifC = c; aktifS = S; aktifAlan = alan;
      if (!alan.querySelector('.bl')) { alan.innerHTML = `<div class="bl"><div class="bl-bilgi" id="bl-b"></div><canvas></canvas><div class="bl-olay" id="bl-o"></div><div class="bl-alt"><button data-k="-1" aria-label="Sola">⟲</button><input type="range" min="5" max="100" value="60" id="bl-g" aria-label="Güç"><button data-k="1" aria-label="Sağa">⟳</button><button class="vur" id="bl-v">Vur</button></div></div>`;
        cv = alan.querySelector('canvas'); cx = cv.getContext('2d'); boyut(alan); baglan(alan); }
      bilgi(S, c);
      const hk = S.atis + ':' + (S.son ? S.son.h : '');
      if (hk !== sonH && S.son && c.onceki && c.onceki.B) { sonH = hk; kuyruk.push({ once: c.onceki, son: S }); if (!oynuyor) oynat(); }
      else if (!oynuyor) { sonH = hk; masaCiz(S.B, c.oynayabilir && !S.elde || (c.oynayabilir && yerlesim)); }
      if (!oynuyor) arayuz();
    }
    function arayuz() { const S = aktifS, c = aktifC; if (!S || !aktifAlan) return; const o = aktifAlan.querySelector('#bl-o'); if (o) o.textContent = olay(S, c);
      const izin = c.oynayabilir && !oynuyor && (!S.elde || yerlesim); aktifAlan.querySelectorAll('.bl-alt button,.bl-alt input').forEach(b => b.disabled = !izin);
      if (c.oynayabilir && S.elde && !yerlesim) c.mesaj('Beyaz topu koymak istediğin yere dokun.', 2600); }
    function oynat() {
      const is = kuyruk.shift(); if (!is) { oynuyor = false; yerlesim = null; if (aktifS) masaCiz(aktifS.B, aktifC && aktifC.oynayabilir && !aktifS.elde); arayuz(); return; }
      oynuyor = true; const H = coz(is.son.son.h), B = is.once.B.map(b => b.slice()); if (H.e) B[0] = [H.e[0], H.e[1], 1];
      const r = simule(B, H.dx, H.dy, Math.max(.05, Math.min(1, H.g)), true); let i = 0, oncekiCarp = 0;
      ses('tap'); arayuz();
      const t0 = performance.now(); const adimla = () => { if (!cv || !document.body.contains(cv)) { oynuyor = false; return; } i = Math.min(r.kare.length - 1, Math.floor((performance.now() - t0) / (1000 / 60)));
        masaCiz(r.kare[i], false); const dus = r.kare[i].filter((b, k) => !b[2] && is.once.B[k][2]).length; if (dus > oncekiCarp) { oncekiCarp = dus; ses('score'); }
        if (i < r.kare.length - 1) requestAnimationFrame(adimla); else setTimeout(oynat, 250); };
      requestAnimationFrame(adimla);
    }
    function baglan(alan) {
      const nokta = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * (TW + 2 * M) - M, (e.clientY - r.top) / r.height * (TH + 2 * M) - M]; };
      let surukle = false;
      const nisan = e => { const S = aktifS; if (!S) return; const [x, y] = nokta(e), b0 = yerlesim ? [yerlesim[0], yerlesim[1]] : S.B[0]; const dx = x - b0[0], dy = y - b0[1], m = Math.sqrt(dx * dx + dy * dy); if (m < .01) return; aci = { x: dx / m, y: dy / m }; ciz2(); };
      const ciz2 = () => { const S = aktifS; if (!S || oynuyor) return; const B = S.B.map(b => b.slice()); if (yerlesim) B[0] = [yerlesim[0], yerlesim[1], 1]; masaCiz(B, aktifC.oynayabilir && (!S.elde || yerlesim)); };
      cv.addEventListener('pointerdown', e => { const S = aktifS, c = aktifC; if (!S || !c || !c.oynayabilir || oynuyor) return; e.preventDefault();
        if (S.elde && !yerlesim) { const [x, y] = nokta(e); if (bos(S.B, x, y)) { yerlesim = [yuvarla(x), yuvarla(y)]; ses('click'); ciz2(); arayuz(); c.mesaj('Şimdi nişan al ve vur. Yeri değiştirmek için topa dokun.', 2600); } else c.mesaj('Oraya konamaz: masanın içinde ve toplardan uzak bir yer seç.'); return; }
        if (S.elde && yerlesim) { const [x, y] = nokta(e); if ((x - yerlesim[0]) ** 2 + (y - yerlesim[1]) ** 2 < (R * 2.2) ** 2) { yerlesim = null; ciz2(); arayuz(); return; } }
        surukle = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { } nisan(e); });
      cv.addEventListener('pointermove', e => { if (surukle) nisan(e); });
      const bitir = () => { surukle = false; }; cv.addEventListener('pointerup', bitir); cv.addEventListener('pointercancel', bitir);
      alan.querySelector('#bl-g').addEventListener('input', e => { guc = +e.target.value / 100; ciz2(); });
      alan.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { const a = +b.dataset.k * .0035, co = Math.cos(a), si = Math.sin(a); aci = { x: aci.x * co - aci.y * si, y: aci.x * si + aci.y * co }; ciz2(); }));
      alan.querySelector('#bl-v').addEventListener('click', () => { const S = aktifS, c = aktifC; if (!S || !c || !c.oynayabilir || oynuyor) return; if (S.elde && !yerlesim) return c.mesaj('Önce beyaz topu yerleştir.');
        const h = `${yerlesim ? yerlesim[0] + ',' + yerlesim[1] + ';' : ''}${yuvarla(aci.x)},${yuvarla(aci.y)},${guc.toFixed(3)}`; if (!c.hamle(h)) { c.mesaj('Bu atış yapılamadı.'); } });
      addEventListener('resize', () => { if (cv && document.body.contains(cv)) { boyut(alan); ciz2(); } });
    }
    const k = Ikili.kur(root, api, { id: 'bilardo', baslik: 'Bilardo', emoji: '🎱', renk: '#15803d', motor: BL, css: CSS, zor: true, botBekle: 1100,
      giris: 'Düzleri (1–7) ya da çizgilileri (9–15) cebe sok, sonra siyah 8’i gir. Önce 8’i sokan kaybeder!',
      tasRenk: x => x ? '#dc2626' : '#2563eb',
      nasil: `<p>• <b>Nişan:</b> masada parmağını sürükle; beyaz top parmağının yönüne vurulur. ⟲ ⟳ ile ince ayar, kaydırıcıyla güç, <b>Vur</b> ile atış.</p>
        <p>• Masa önce açıktır; ilk soktuğun topun grubu (düzler 1–7 ya da çizgililer 9–15) senin olur.</p>
        <p>• Kendi grubundan top sokarsan sıra sende kalır. Bütün grubun bitince siyah 8’i sokan kazanır.</p>
        <p>• <b>Faul:</b> beyazı cebe sokmak, hiçbir topa değmemek ya da önce rakibin topuna vurmak. Faulde rakip beyaz topu istediği yere koyar.</p>
        <p>• 8’i erken ya da faulle sokan oyunu kaybeder.</p>`,
      ciz });
    this._k = k; if (/[?&]bltest/.test(location.search)) window.__bl = k;
  }
});
})();
