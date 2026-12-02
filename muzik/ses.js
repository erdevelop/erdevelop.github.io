/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* erdevelop müzik · ortak ses motoru (Web Audio, dış ses dosyası yok)
   window.Muzik: ses bağlamı, nota ↔ frekans, Do-Re-Mi adları, piyano, tel (Karplus-Strong), davul sesleri,
   metronom tıkı, perde algılama (NSDF) ve porte çizimi. */
(function () {
  'use strict';
  let AC = null, OUT = null;
  function ctx() {
    if (!AC) {
      const C = window.AudioContext || window.webkitAudioContext;
      AC = new C({ latencyHint: 'interactive' });
      const comp = AC.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 18; comp.ratio.value = 4; comp.attack.value = .004; comp.release.value = .18;
      OUT = AC.createGain(); OUT.gain.value = .9; OUT.connect(comp); comp.connect(AC.destination);
    }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }
  const out = () => (ctx(), OUT);
  /* ilk dokunuşta sesi aç (iOS) */
  const ac = () => { try { ctx(); } catch (e) { } };
  ['pointerdown', 'keydown', 'touchend'].forEach(t => addEventListener(t, ac, { once: true, capture: true }));

  /* ---- nota ---- */
  const TR = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
  const TRb = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];
  const EN = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  const ENb = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  let A4 = 440;
  const frek = (m, a4) => (a4 || A4) * Math.pow(2, (m - 69) / 12);
  const midi = (f, a4) => 69 + 12 * Math.log2(f / (a4 || A4));
  const ad = (m, o) => { o = o || {}; const n = ((Math.round(m) % 12) + 12) % 12, L = o.en ? (o.bemol ? ENb : EN) : (o.bemol ? TRb : TR); return L[n] + (o.oktav === false ? '' : (Math.floor(Math.round(m) / 12) - 1)); };
  const enDil = () => (window.erDil && erDil.lang === 'en');

  /* ---- sesler ---- */
  function piyano(f, t, sure, hiz, hedef) {
    const C = ctx(); t = t || C.currentTime; sure = sure || 1.6; hiz = hiz == null ? .8 : hiz; hedef = hedef || out();
    const g = C.createGain(), lp = C.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = Math.min(12000, 1200 + f * 6 * (.4 + hiz)); lp.Q.value = .3;
    g.connect(lp); lp.connect(hedef);
    const kat = [[1, 1], [2, .42], [3, .18], [4, .1], [5, .05], [6, .03]];
    const decay = Math.max(.6, 3.2 - Math.log2(f / 110) * .55);
    const oscs = kat.map(([k, a], i) => {
      const o = C.createOscillator(), og = C.createGain();
      o.type = i ? 'sine' : 'triangle'; o.frequency.value = f * k * (1 + .0004 * k * k); /* hafif inharmonik */
      og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(a * hiz * .28, t + .004);
      og.gain.exponentialRampToValueAtTime(a * hiz * .28 * .25, t + .08 + decay * .12 / k);
      og.gain.exponentialRampToValueAtTime(1e-4, t + decay / Math.sqrt(k));
      o.connect(og); og.connect(g); o.start(t); o.stop(t + decay + .1); return og;
    });
    g.gain.value = 1;
    return { dur(tt) { tt = tt || C.currentTime; g.gain.cancelScheduledValues(tt); g.gain.setValueAtTime(g.gain.value, tt); g.gain.setTargetAtTime(0, tt, .06); }, g };
  }
  const telTampon = new Map();
  function tel(f, t, hiz, hedef, parlak) {
    const C = ctx(); t = t || C.currentTime; hiz = hiz == null ? .8 : hiz; hedef = hedef || out();
    const anah = Math.round(f * 10) + ':' + (parlak || 0) + ':' + C.sampleRate;
    let buf = telTampon.get(anah);
    if (!buf) {
      const sr = C.sampleRate, N = Math.round(sr / f), L = Math.floor(sr * 2.6), d = new Float32Array(L), y = new Float32Array(N);
      for (let i = 0; i < N; i++) y[i] = Math.random() * 2 - 1;
      /* başlangıç gürültüsünü yumuşat (mızrap tonu) */
      for (let k = 0; k < (parlak ? 1 : 3); k++) for (let i = 1; i < N; i++) y[i] = (y[i] + y[i - 1]) * .5;
      const s = .996 - Math.max(0, Math.log2(f / 200)) * .002;
      let p = 0;
      for (let i = 0; i < L; i++) { const a = y[p], b = y[(p + 1) % N]; d[i] = a; y[p] = s * .5 * (a + b); p = (p + 1) % N; }
      buf = C.createBuffer(1, L, sr); buf.copyToChannel(d, 0); telTampon.set(anah, buf);
      if (telTampon.size > 120) telTampon.delete(telTampon.keys().next().value);
    }
    const s = C.createBufferSource(), g = C.createGain(); s.buffer = buf; g.gain.value = hiz * .55;
    s.connect(g); g.connect(hedef); s.start(t);
    return { dur(tt) { tt = tt || C.currentTime; g.gain.setTargetAtTime(0, tt, .05); }, g };
  }
  function ton(f, t, sure, tip, ses, hedef) {
    const C = ctx(); t = t || C.currentTime; sure = sure || .8;
    const o = C.createOscillator(), g = C.createGain(); o.type = tip || 'sine'; o.frequency.value = f;
    const v = ses == null ? .25 : ses;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.setValueAtTime(v, t + Math.max(.03, sure - .08)); g.gain.linearRampToValueAtTime(0, t + sure);
    o.connect(g); g.connect(hedef || out()); o.start(t); o.stop(t + sure + .05);
    return { dur(tt) { tt = tt || C.currentTime; g.gain.cancelScheduledValues(tt); g.gain.setTargetAtTime(0, tt, .03); try { o.stop(tt + .2); } catch (e) { } } };
  }
  let gurultuBuf = null;
  function gurultu(C) { if (gurultuBuf && gurultuBuf.sampleRate === C.sampleRate) return gurultuBuf; const L = C.sampleRate; gurultuBuf = C.createBuffer(1, L, L); const d = gurultuBuf.getChannelData(0); for (let i = 0; i < L; i++) d[i] = Math.random() * 2 - 1; return gurultuBuf; }
  function _noise(C, t, sure, hp, lp, ses, hedef, q) {
    const s = C.createBufferSource(); s.buffer = gurultu(C);
    let n = s; if (hp) { const f = C.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; n.connect(f); n = f; }
    if (lp) { const f = C.createBiquadFilter(); f.type = q ? 'bandpass' : 'lowpass'; f.frequency.value = lp; if (q) f.Q.value = q; n.connect(f); n = f; }
    const g = C.createGain(); g.gain.setValueAtTime(ses, t); g.gain.exponentialRampToValueAtTime(1e-4, t + sure);
    n.connect(g); g.connect(hedef); s.start(t, Math.random() * .5); s.stop(t + sure + .02);
  }
  function _osc(C, t, f0, f1, sure, ses, hedef, tip, egri) {
    const o = C.createOscillator(), g = C.createGain(); o.type = tip || 'sine';
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + (egri || sure * .5));
    g.gain.setValueAtTime(ses, t); g.gain.exponentialRampToValueAtTime(1e-4, t + sure);
    o.connect(g); g.connect(hedef); o.start(t); o.stop(t + sure + .02);
  }
  /* davul: ad, zaman, ses (0–1), hedef, bağlam (OfflineAudioContext için) */
  function davul(adi, t, v, hedef, C) {
    C = C || ctx(); hedef = hedef || (C === AC ? out() : C.destination); t = t == null ? C.currentTime : t; v = v == null ? 1 : v;
    switch (adi) {
      case 'kick': _osc(C, t, 150, 45, .42, v * .95, hedef, 'sine', .09); _noise(C, t, .015, 0, 3000, v * .25, hedef); break;
      case 'snare': _osc(C, t, 230, 160, .14, v * .35, hedef, 'triangle'); _noise(C, t, .2, 1200, 0, v * .55, hedef); break;
      case 'clap': for (let i = 0; i < 3; i++) _noise(C, t + i * .011, .03, 900, 2200, v * .5, hedef, 1.2); _noise(C, t + .033, .18, 900, 2000, v * .45, hedef, 1); break;
      case 'hat': _noise(C, t, .045, 7000, 0, v * .32, hedef); break;
      case 'ohat': _noise(C, t, .32, 6500, 0, v * .26, hedef); break;
      case 'tom': _osc(C, t, 190, 95, .32, v * .7, hedef, 'sine', .2); break;
      case 'tomL': _osc(C, t, 120, 65, .38, v * .75, hedef, 'sine', .22); break;
      case 'rim': _osc(C, t, 1700, 1500, .03, v * .35, hedef, 'square'); _noise(C, t, .02, 2000, 0, v * .2, hedef); break;
      case 'cow': _osc(C, t, 800, 800, .2, v * .18, hedef, 'square'); _osc(C, t, 540, 540, .2, v * .18, hedef, 'square'); break;
      case 'dum': _osc(C, t, 120, 70, .45, v * .9, hedef, 'sine', .12); _noise(C, t, .03, 0, 900, v * .3, hedef); break;     /* darbuka düm */
      case 'tek': _osc(C, t, 620, 540, .09, v * .3, hedef, 'sine'); _noise(C, t, .06, 2500, 0, v * .45, hedef); break;     /* darbuka tek */
      case 'ka': _noise(C, t, .05, 3000, 0, v * .3, hedef); break;
    }
  }
  /* metronom tıkı: 0 = normal, 1 = vurgulu (düm), 2 = alt bölüm */
  function tik(t, tur, ses, hedef) {
    const C = ctx(); t = t || C.currentTime; ses = ses == null ? 1 : ses; hedef = hedef || out();
    const f = tur === 1 ? 1760 : tur === 2 ? 660 : 1120, v = (tur === 2 ? .22 : tur === 1 ? .6 : .42) * ses;
    const o = C.createOscillator(), g = C.createGain(); o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(1e-4, t + .045);
    o.connect(g); g.connect(hedef); o.start(t); o.stop(t + .06);
  }

  /* ---- perde algılama (NSDF, McLeod) ---- */
  function perde(buf, sr, fmin, fmax) {
    const W = buf.length; let rms = 0; for (let i = 0; i < W; i++) rms += buf[i] * buf[i]; rms = Math.sqrt(rms / W);
    if (rms < .006) return { f: 0, net: 0, rms };
    const minL = Math.floor(sr / (fmax || 1400)), maxL = Math.min(W - 2, Math.ceil(sr / (fmin || 35)));
    const n = new Float32Array(maxL + 2);
    for (let l = minL; l <= maxL + 1; l++) { let a = 0, e = 0; for (let i = 0; i + l < W; i++) { a += buf[i] * buf[i + l]; e += buf[i] * buf[i] + buf[i + l] * buf[i + l]; } n[l] = e ? 2 * a / e : 0; }
    let g = 0; for (let l = minL; l <= maxL; l++) if (n[l] > g) g = n[l];
    let bl = 0, b = 0; for (let l = minL + 1; l <= maxL; l++) if (n[l] > n[l - 1] && n[l] >= n[l + 1] && n[l] > .88 * g) { bl = l; b = n[l]; break; }
    if (!bl || b < .55) return { f: 0, net: b, rms };
    const x = n[bl - 1], y = n[bl], z = n[bl + 1], d = (x - 2 * y + z) || 1, sh = Math.max(-.5, Math.min(.5, (x - z) / (2 * d)));
    return { f: sr / (bl + sh), net: b, rms };
  }

  /* ---- porte (SVG) ---- */
  const DIAT = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6]; /* yarım ses → do-re-mi basamağı (diyez yazım) */
  const DIATb = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6];
  const DIYEZ = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
  function basamak(m, bemol) { const n = ((m % 12) + 12) % 12, o = Math.floor(m / 12) - 1; return (o * 7) + (bemol ? DIATb : DIAT)[n]; }
  /* notalar: [{m, renk, bemol}] ya da midi sayıları; anahtar 'sol' | 'fa'; akor: true ise aynı x’te */
  function porte(notalar, o) {
    o = o || {}; const anah = o.anahtar || 'sol', W = o.w || 320, H = o.h || 150, ara = o.ara || 12;
    const ust = H / 2 - 2 * ara, ref = anah === 'sol' ? basamak(77) : basamak(57); /* en üst çizgi: Fa5 / La3 */
    const y = s => ust + (ref - s) * ara / 2;
    const ink = o.renk || 'currentColor';
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.aria || 'Porte'}" style="color:${ink}">`;
    for (let i = 0; i < 5; i++) s += `<line x1="8" x2="${W - 8}" y1="${ust + i * ara}" y2="${ust + i * ara}" stroke="currentColor" stroke-width="1.2" opacity=".75"/>`;
    s += anah === 'sol'
      ? `<text x="12" y="${ust + 4 * ara + ara * .9}" font-size="${ara * 5.4}" font-family="serif" fill="currentColor">𝄞</text>`
      : `<text x="14" y="${ust + 2.6 * ara}" font-size="${ara * 3.3}" font-family="serif" fill="currentColor">𝄢</text>`;
    const L = (notalar || []).map(n => typeof n === 'number' ? { m: n } : n);
    const x0 = o.x0 || 78, dx = L.length > 1 && !o.akor ? Math.min(46, (W - x0 - 24) / (L.length - 1 || 1)) : 0;
    L.forEach((n, i) => {
      const st = basamak(n.m, n.bemol), yy = y(st), x = x0 + i * dx + (o.akor && i && Math.abs(basamak(L[i - 1].m, L[i - 1].bemol) - st) === 1 && i % 2 ? 15 : 0);
      const ilk = y(ref), son = y(ref - 8);
      for (let ys = son + ara; ys <= yy + .1; ys += ara) s += `<line x1="${x - 11}" x2="${x + 11}" y1="${ys}" y2="${ys}" stroke="currentColor" stroke-width="1.2"/>`;
      for (let ys = ilk - ara; ys >= yy - .1; ys -= ara) s += `<line x1="${x - 11}" x2="${x + 11}" y1="${ys}" y2="${ys}" stroke="currentColor" stroke-width="1.2"/>`;
      const nn = ((n.m % 12) + 12) % 12;
      if (n.bemol ? [1, 3, 6, 8, 10].includes(nn) : DIYEZ[nn]) s += `<text x="${x - 22}" y="${yy + ara * .45}" font-size="${ara * 1.5}" fill="${n.renk || 'currentColor'}">${n.bemol ? '♭' : '♯'}</text>`;
      s += `<ellipse cx="${x}" cy="${yy}" rx="${ara * .62}" ry="${ara * .45}" transform="rotate(-18 ${x} ${yy})" fill="${n.renk || 'currentColor'}"/>`;
      if (o.sap !== false && !o.akor) { const up = st < ref - 4; s += `<line x1="${up ? x + ara * .58 : x - ara * .58}" x2="${up ? x + ara * .58 : x - ara * .58}" y1="${yy}" y2="${up ? yy - ara * 3.3 : yy + ara * 3.3}" stroke="${n.renk || 'currentColor'}" stroke-width="1.4"/>`; }
    });
    return s + '</svg>';
  }

  /* ---- WAV ---- */
  function wav(ab) {
    const ch = ab.numberOfChannels, sr = ab.sampleRate, n = ab.length, buf = new ArrayBuffer(44 + n * ch * 2), v = new DataView(buf);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * ch * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * ch * 2, true);
    const d = []; for (let c = 0; c < ch; c++) d.push(ab.getChannelData(c));
    let o = 44; for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const x = Math.max(-1, Math.min(1, d[c][i])); v.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7fff, true); o += 2; }
    return new Blob([buf], { type: 'audio/wav' });
  }

  /* ---- akorlar ve gamlar ---- */
  const AKOR = [
    { k: '', ad: 'majör', a: [0, 4, 7] }, { k: 'm', ad: 'minör', a: [0, 3, 7] }, { k: 'dim', ad: 'eksik', a: [0, 3, 6] }, { k: 'aug', ad: 'artık', a: [0, 4, 8] },
    { k: 'sus2', ad: 'sus2', a: [0, 2, 7] }, { k: 'sus4', ad: 'sus4', a: [0, 5, 7] }, { k: '5', ad: 'beşli (power)', a: [0, 7] },
    { k: '6', ad: 'majör altılı', a: [0, 4, 7, 9] }, { k: 'm6', ad: 'minör altılı', a: [0, 3, 7, 9] },
    { k: '7', ad: 'dominant yedili', a: [0, 4, 7, 10] }, { k: 'maj7', ad: 'majör yedili', a: [0, 4, 7, 11] }, { k: 'm7', ad: 'minör yedili', a: [0, 3, 7, 10] },
    { k: 'm(maj7)', ad: 'minör majör yedili', a: [0, 3, 7, 11] }, { k: 'm7♭5', ad: 'yarım eksik', a: [0, 3, 6, 10] }, { k: 'dim7', ad: 'eksik yedili', a: [0, 3, 6, 9] },
    { k: '7sus4', ad: 'yedili sus4', a: [0, 5, 7, 10] }, { k: 'add9', ad: 'add9', a: [0, 2, 4, 7] }, { k: 'madd9', ad: 'minör add9', a: [0, 2, 3, 7] },
    { k: '9', ad: 'dominant dokuzlu', a: [0, 2, 4, 7, 10] }, { k: 'maj9', ad: 'majör dokuzlu', a: [0, 2, 4, 7, 11] }, { k: 'm9', ad: 'minör dokuzlu', a: [0, 2, 3, 7, 10] },
  ];
  const GAM = [
    { id: 'major', ad: 'Majör (Do majör kalıbı)', a: [0, 2, 4, 5, 7, 9, 11] }, { id: 'minor', ad: 'Doğal minör', a: [0, 2, 3, 5, 7, 8, 10] },
    { id: 'harm', ad: 'Armonik minör', a: [0, 2, 3, 5, 7, 8, 11] }, { id: 'melod', ad: 'Melodik minör (çıkış)', a: [0, 2, 3, 5, 7, 9, 11] },
    { id: 'pmaj', ad: 'Majör pentatonik', a: [0, 2, 4, 7, 9] }, { id: 'pmin', ad: 'Minör pentatonik', a: [0, 3, 5, 7, 10] }, { id: 'blues', ad: 'Blues', a: [0, 3, 5, 6, 7, 10] },
    { id: 'dor', ad: 'Dorian', a: [0, 2, 3, 5, 7, 9, 10] }, { id: 'frig', ad: 'Frigyen', a: [0, 1, 3, 5, 7, 8, 10] }, { id: 'lid', ad: 'Lidyen', a: [0, 2, 4, 6, 7, 9, 11] },
    { id: 'miks', ad: 'Miksolidyen', a: [0, 2, 4, 5, 7, 9, 10] }, { id: 'lok', ad: 'Lokriyen', a: [0, 1, 3, 5, 6, 8, 10] },
    { id: 'hicaz', ad: 'Hicaz kalıbı (12 sesli yaklaşık)', a: [0, 1, 4, 5, 7, 8, 10] }, { id: 'krom', ad: 'Kromatik', a: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
  ];
  /* çalınan notalardan akor adı: [{kok, akor, bas}] en iyi eşleşmeler */
  function akorBul(midiler) {
    const pcs = [...new Set(midiler.map(m => ((Math.round(m) % 12) + 12) % 12))]; if (pcs.length < 2) return [];
    const bas = ((Math.round(Math.min(...midiler)) % 12) + 12) % 12, S = [];
    for (const kok of pcs) {
      const iv = pcs.map(p => (p - kok + 12) % 12).sort((a, b) => a - b).join(',');
      for (const A of AKOR) if (A.a.slice().sort((a, b) => a - b).join(',') === iv) S.push({ kok, akor: A, bas, puan: (kok === bas ? 2 : 0) + (A.a.length === 3 ? 1 : 0) });
    }
    return S.sort((a, b) => b.puan - a.puan);
  }
  /* "Do majör", "La minör", "Sol 7", "Re m7/Fa" · simge: "C", "Am", "G7" */
  const akorAdi = (r, en) => { const N = en ? EN : TR, k = r.akor.k; const g = en ? N[r.kok] + k : N[r.kok] + ' ' + (k === '' ? 'majör' : k === 'm' ? 'minör' : k); return g + (r.bas !== r.kok ? '/' + N[r.bas] : ''); };
  const akorSimge = (kok, k) => EN[kok] + k;

  window.Muzik = {
    AKOR, GAM, akorBul, akorAdi, akorSimge,
    ctx, out, frek, midi, ad, enDil, TR, EN, TRb, ENb, piyano, tel, ton, davul, tik, perde, porte, basamak, wav,
    get A4() { return A4; }, set A4(v) { A4 = +v || 440; },
  };
})();
