// Bütün sesler burada koddan üretilir; dosya indirilmez. `uret(ad)` düz Float32Array verir, Node'da da çalışır.
globalThis.Ses = (() => {
  const SR = 32000, PI2 = Math.PI * 2;
  let tohum = 1; const rnd = () => ((tohum = tohum * 16807 % 2147483647) / 2147483647) * 2 - 1;
  const ara = (a, b, p) => a + (b - a) * p;
  // [[an, değer], ...] noktaları arasında yumuşak geçiş
  const egri = N => t => { let i = 0; while (i < N.length - 2 && t > N[i + 1][0]) i++; const [a, b] = [N[i], N[i + 1]], p = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); return ara(a[1], b[1], p * p * (3 - 2 * p)); };
  const zarf = (t, sure, atak, sal, k) => Math.min(1, t / atak) * Math.min(1, Math.max(0, (sure - t) / sal)) * Math.exp(-k * t / sure);
  // Süzgeç: bir girişten alçak, bant ve tiz çıkışı birlikte verir
  const suzgec = () => { let a = 0, b = 0; return (x, f, q) => { const g = 2 * Math.sin(Math.PI * Math.min(f, SR / 6.5) / SR); a += g * b; const h = x - a - b / q; b += g * h; return { al: a, bant: b / q, tiz: h }; }; };
  const dolas = (b, t0, sure, f) => { const i0 = Math.round(t0 * SR), n = Math.min(b.length - i0, Math.round(sure * SR)); for (let i = 0; i < n; i++) b[i0 + i] += f(i / SR, i / SR / sure); };

  // Hışırtı: süzülmüş gürültü, f0'dan f1'e kayar
  const his = (b, t0, sure, { f0, f1 = f0, q = 1.2, ses = 1, tur = 'bant', atak = .004, sal = .02, k = 4 }) => { const S = suzgec(); dolas(b, t0, sure, (t, p) => S(rnd(), f0 * Math.pow(f1 / f0, p), q)[tur] * ses * zarf(t, sure, atak, sal, k)); };
  // Nefesli, boğaz ve kalın ton: dalga + titreme + ağız biçimi (form)
  const tel = (b, t0, sure, { f, dalga = 'testere', ses = 1, atak = .01, sal = .05, k = 0, tit = 0, titHz = 6, puruz = 0, form = null, kes = 0 }) => {
    const F = typeof f === 'number' ? () => f : egri(f), S = form && form.map(suzgec), L = suzgec(); let faz = 0, kay = 0;
    dolas(b, t0, sure, (t, p) => {
      kay = kay * .995 + rnd() * .005; const hz = F(p) * (1 + tit * Math.sin(PI2 * titHz * t) + puruz * kay * 6); faz = (faz + hz / SR) % 1;
      let x = dalga === 'sin' ? Math.sin(PI2 * faz) : dalga === 'ucgen' ? 1 - 4 * Math.abs(faz - .5) : 2 * faz - 1;
      if (puruz) x = x * (1 + rnd() * puruz) * (1 - puruz * .5 + puruz * .5 * Math.sin(PI2 * 31 * t));
      if (kes) x = L(x, kes * (.35 + .65 * Math.min(1, t / (atak * 2.5))), .8).al;
      if (S) x = form.reduce((a, [ff, q, g], i) => a + S[i](x, ff, q).bant * g, 0);
      return x * ses * zarf(t, sure, atak, sal, k);
    });
  };
  const metal = (b, t0, sure, f, ses = 1) => { [[1, 1, 5], [2.76, .7, 7], [4.07, .45, 9], [5.4, .5, 11], [7.2, .3, 15]].forEach(([o, g, k]) => { if (f * o < SR * .45) tel(b, t0, sure, { f: f * o, dalga: 'sin', ses: ses * g * .4, atak: .001, k }); }); his(b, t0, .03, { f0: 4200, q: .8, ses: ses * 1.1, atak: .001 }); };
  // Telefon hoparlörü 150 Hz altını pek veremez; bu yüzden gümbürtünün gövdesi üst sesler ve gürültüyle de kurulur
  const gum = (b, t0, sure, f, ses = 1) => { tel(b, t0, sure, { f: [[0, f * 2.2], [.12, f], [1, f * .7]], dalga: 'sin', ses: ses * .5, atak: .002, k: 5 }); tel(b, t0, sure * .7, { f: [[0, f * 8], [.15, f * 4.4], [1, f * 3.2]], dalga: 'ucgen', ses: ses * .5, atak: .002, k: 6 }); his(b, t0, Math.min(.22, sure), { f0: 620, f1: 260, q: .9, ses: ses * 1.3, atak: .002, k: 5 }); };
  const tahta = (b, t0, f, ses = 1) => { [[1, 1], [1.58, .6], [2.4, .35]].forEach(([o, g]) => tel(b, t0, .13, { f: f * o, dalga: 'sin', ses: ses * g * .6, atak: .001, k: 8 })); his(b, t0, .025, { f0: 1700, q: .8, ses: ses * .7, atak: .001 }); };
  const kiris = (b, t0, f, ses = 1) => { const n = Math.round(SR / f), h = Float32Array.from({ length: n }, rnd); let i = 0; dolas(b, t0, .35, t => { const x = h[i], j = (i + 1) % n; h[i] = (x + h[j]) * .491; i = j; return x * ses * Math.min(1, (.35 - t) / .05); }); };
  const boru = (b, t0, sure, f, ses = 1, kes = 1500) => { for (const d of [.997, 1, 1.004]) tel(b, t0, sure, { f: [[0, f * d * .97], [.08, f * d], [1, f * d]], ses: ses * .34, atak: .035, sal: .12, tit: .004, titHz: 5.5, kes }); };
  const can = (b, t0, sure, f, ses = 1) => [[1, 1, 4], [2, .5, 6], [3.01, .3, 8], [4.2, .16, 10]].forEach(([o, g, k]) => tel(b, t0, sure, { f: f * o, dalga: 'sin', ses: ses * g * .5, atak: .003, k }));
  const nara = (b, t0, sure, f, ses = 1) => { for (const d of [.86, 1, 1.13, 1.27]) tel(b, t0 + (d - .86) * .06, sure, { f: [[0, f * d * .9], [.25, f * d * 1.1], [1, f * d * .75]], ses: ses * .8, atak: .03, sal: .12, k: 1.2, puruz: .5, form: [[640, 6, 1], [1080, 8, .7], [2500, 9, .25]] }); };
  const nal = (b, t0, ses = 1) => { tel(b, t0, .07, { f: 780 + rnd() * 90, dalga: 'sin', ses: ses * .5, atak: .001, k: 7 }); his(b, t0, .05, { f0: 1250 + rnd() * 200, q: 2.5, ses: ses * 1.3, atak: .001 }); gum(b, t0, .09, 95, ses * .4); };
  const fil = (b, t0, sure, f, ses = 1) => tel(b, t0, sure, { f: [[0, f * .7], [.16, f * 1.25], [.45, f * 1.4], [.75, f * 1.2], [1, f * .75]], ses: ses * 1.5, atak: .05, sal: .2, tit: .02, titHz: 9, puruz: .6, form: [[820, 3, 1], [1650, 4, .9], [2900, 5, .5]] });
  const uluma = (b, t0, sure, f, ses = 1) => tel(b, t0, sure, { f: [[0, f * .62], [.22, f], [.6, f * 1.04], [1, f * .7]], dalga: 'ucgen', ses, atak: .08, sal: .25, tit: .012, titHz: 5.5, puruz: .06 });
  const doku = (b, t0, n, sure, ses) => { for (let i = 0; i < n; i++) his(b, t0 + (rnd() * .5 + .5) * sure, .05, { f0: 500 + (rnd() + 1) * 900, q: 2, ses: ses * (.4 + (rnd() + 1) * .4), atak: .001 }); };

  // ad: [süre, ses düzeyi, en sık kaç saniyede bir, üretim]
  const L = {
    // Sahaya inen kartlar
    kilic: [.95, .62, .1, b => { his(b, 0, .3, { f0: 2200, f1: 6500, q: 3, ses: .9, atak: .16, k: 0, sal: .05 }); metal(b, .27, .65, 1180); metal(b, .4, .5, 1420, .6); nara(b, .16, .4, 135, .35); }],
    mizrak: [.95, .85, .1, b => { [0, .17].forEach(t => { tahta(b, t, 230, 1); gum(b, t, .16, 92, .7); }); nara(b, .32, .5, 122, .8); }],
    ok: [.75, .6, .1, b => { tel(b, 0, .24, { f: [[0, 90], [1, 150]], ses: .16, atak: .1, puruz: .8, kes: 900 }); [[.25, 190], [.33, 214]].forEach(([t, f]) => { kiris(b, t, f, .8); his(b, t, .3, { f0: 3600, f1: 1300, q: 2, ses: .8, atak: .02, k: 3 }); }); }],
    atli: [1.35, .66, .1, b => { [0, .11, .2, .4, .51, .6, .8, .91, 1].forEach((t, i) => nal(b, t, .55 + i % 3 * .15)); tel(b, .12, .85, { f: [[0, 640], [.18, 1150], [.5, 900], [1, 430]], ses: .85, atak: .04, sal: .22, tit: .07, titHz: 13, puruz: .35, form: [[1100, 3, 1], [2300, 4, .7]] }); }],
    kurt: [1.5, .6, .1, b => { uluma(b, 0, 1.15, 520, .7); uluma(b, .2, 1.1, 640, .45); uluma(b, .32, 1.1, 455, .4); tel(b, 0, .35, { f: [[0, 95], [1, 70]], ses: .5, puruz: .9, sal: .15, form: [[480, 3, 1], [1100, 4, .5]] }); }],
    mamut: [1.5, .8, .1, b => { gum(b, 0, .4, 46, 1); fil(b, .12, 1.05, 330, .9); gum(b, .55, .4, 42, .9); gum(b, 1.05, .4, 44, .8); }],
    mancinik: [1.05, 1, .1, b => { for (let i = 0; i < 9; i++) his(b, i * .05 + rnd() * .006, .035, { f0: 620 + i * 60, q: 7, ses: 2, atak: .002 }); tel(b, 0, .46, { f: [[0, 68], [1, 118]], ses: .4, atak: .08, puruz: .9, form: [[540, 7, 1], [1250, 8, .6]] }); tahta(b, .5, 150, 1.2); gum(b, .5, .4, 66, 1); his(b, .53, .4, { f0: 900, f1: 260, q: 1.3, ses: .7, atak: .06 }); }],
    buyucu: [1.35, .5, .1, b => { [523, 659, 784, 1047, 1319].forEach((f, i) => can(b, i * .075, .8, f, .6)); his(b, 0, .75, { f0: 1200, f1: 6000, q: 3, ses: .45, atak: .35, k: 0, sal: .3 }); tel(b, 0, .9, { f: [[0, 130], [.5, 262], [1, 262]], dalga: 'sin', ses: .45, atak: .2, sal: .4, tit: .02 }); }],
    richard: [1.5, .7, .1, b => { boru(b, 0, .2, 294); boru(b, .2, .2, 294); boru(b, .4, .85, 440, 1.1, 2100); boru(b, .4, .85, 294, .7); metal(b, .42, .8, 1320, .35); }],
    scipio: [1.5, .7, .1, b => { [0, .16, .32].forEach(t => gum(b, t, .3, 78, .9)); boru(b, .32, .28, 262); boru(b, .6, .75, 392, 1.1, 1900); boru(b, .6, .75, 330, .7); }],
    hannibal: [1.6, .72, .1, b => { boru(b, 0, .5, 147, 1.1, 1100); boru(b, .5, .85, 220, 1.1, 1300); gum(b, 0, .4, 60); gum(b, .5, .4, 60); nal(b, .72, .5); nal(b, .83, .5); nal(b, .92, .6); }],
    // Savaş
    vur: [.3, .2, .07, b => metal(b, 0, .28, 1650, .8)],
    kes: [.2, .3, .07, b => { tahta(b, 0, 310, .8); his(b, 0, .1, { f0: 1500, f1: 600, ses: .8 }); }],
    okat: [.32, .17, .08, b => { kiris(b, 0, 220, .5); his(b, 0, .24, { f0: 3400, f1: 1500, q: 2, ses: .8, atak: .015 }); }],
    oksap: [.14, .2, .08, b => { tahta(b, 0, 420, .7); }],
    tasat: [.5, .4, .1, b => { tahta(b, 0, 140, 1); his(b, .02, .4, { f0: 800, f1: 300, q: 1.4, ses: .7, atak: .05 }); }],
    tasin: [.8, .85, .1, b => { gum(b, 0, .6, 52, 1.1); his(b, 0, .4, { f0: 900, f1: 180, q: .8, ses: 1, atak: .002 }); doku(b, .05, 9, .5, .7); }],
    buyuat: [.45, .2, .1, b => tel(b, 0, .4, { f: [[0, 420], [1, 980]], dalga: 'sin', ses: .6, atak: .04, sal: .15, tit: .06, titHz: 17 })],
    buyuin: [.65, .36, .1, b => { tel(b, 0, .4, { f: [[0, 900], [.3, 260], [1, 110]], dalga: 'ucgen', ses: .8, k: 3 }); can(b, .02, .6, 1175, .5); his(b, 0, .35, { f0: 3000, f1: 700, q: 1.5, ses: .6 }); }],
    olum: [.4, .3, .09, b => { gum(b, 0, .3, 74, .9); his(b, .02, .25, { f0: 700, f1: 260, q: .9, ses: .7 }); }],
    yikim: [1.9, 1.3, .2, b => { gum(b, 0, 1.2, 38, 1.2); his(b, 0, 1.6, { f0: 1100, f1: 260, q: .7, ses: 1.5, tur: 'bant', atak: .01, k: 3, sal: .4 }); doku(b, .04, 34, 1.4, .9); [0, .22, .5].forEach(t => gum(b, t, .4, 55, .6)); }],
    // Oyun
    basla: [1.6, .6, .5, b => { boru(b, 0, .3, 220); boru(b, .3, 1, 330, 1.1, 1900); boru(b, .3, 1, 220, .7); gum(b, .3, .5, 58, .8); }],
    hizlan: [1.7, .7, .5, b => { tel(b, 0, .62, { f: [[0, 180], [1, 720]], ses: .4, atak: .3, sal: .04, kes: 2600 }); his(b, 0, .62, { f0: 700, f1: 6500, q: 2.5, ses: .7, atak: .5, k: 0, sal: .04 }); gum(b, .6, .6, 62, 1); [587, 740, 880, 1175].forEach((f, i) => can(b, .6 + i * .07, .85, f, .7)); }],
    yetenek: [1.2, .6, .3, b => { his(b, 0, .35, { f0: 500, f1: 4000, q: 2, ses: .7, atak: .3, k: 0 }); boru(b, .3, .75, 392, 1, 2300); boru(b, .3, .75, 587, .6, 2300); gum(b, .3, .5, 70, .9); }],
    orta: [1.3, 1.1, .5, b => { gum(b, 0, .9, 44, 1); doku(b, 0, 24, 1, 1); his(b, 0, 1, { f0: 900, f1: 300, q: .8, ses: 1.2, tur: 'bant', k: 3 }); }],
    sec: [.09, .22, .03, b => tahta(b, 0, 620, .8)],
    olmaz: [.24, .3, .2, b => { tel(b, 0, .1, { f: 165, ses: .5, kes: 700 }); tel(b, .11, .12, { f: 139, ses: .5, kes: 700 }); }],
    altin: [.7, .4, .05, b => { can(b, 0, .3, 1568, .7); can(b, .08, .6, 2093, .8); metal(b, 0, .2, 2400, .2); }],
    zafer: [2.5, .72, .5, b => { [[0, .16, 392], [.17, .16, 392], [.34, .16, 392], [.51, .42, 523], [.95, .22, 466], [1.18, 1.15, 587]].forEach(([t, d, f]) => { boru(b, t, d, f, 1, 2300); boru(b, t, d, f * .75, .55, 1800); }); gum(b, .51, .5, 62, .8); gum(b, 1.18, .9, 58, 1); [1175, 1480, 1760].forEach((f, i) => can(b, 1.2 + i * .09, 1, f, .4)); }],
    yenilgi: [2.3, .62, .5, b => { boru(b, 0, .5, 294, 1, 1100); boru(b, .5, .5, 262, 1, 1000); boru(b, 1, 1.15, 220, 1.1, 850); boru(b, 1, 1.15, 175, .7, 800); gum(b, 1, 1, 48, .9); }]
  };

  function uret(ad) {
    const [sure, , , f] = L[ad], b = new Float32Array(Math.round(sure * SR)); tohum = 7 + ad.length * 131 + ad.charCodeAt(0) * 17; f(b);
    let t = 0; for (let i = 0; i < b.length; i++) t = Math.max(t, Math.abs(b[i]));
    const g = 1.5 / (t || 1), son = Math.min(400, b.length); // hafif doyurma sesi dolgunlaştırır, son kısım çıtlamasın diye kısılır
    for (let i = 0; i < b.length; i++) b[i] = Math.tanh(b[i] * g) * .98 * Math.min(1, (b.length - i) / son);
    return b;
  }

  // ---------- çalma ----------
  let ac = null, cikis, yanki, acik = true; const TAMPON = {}, sonC = {}; let sesli = 0;
  const tampon = ad => { if (!TAMPON[ad]) { const d = uret(ad), t = ac.createBuffer(1, d.length, SR); t.getChannelData(0).set(d); TAMPON[ad] = t; } return TAMPON[ad]; };
  // Telefonlar sesi yalnız dokunma anında açar; bu yüzden her dokunuşta çağrılır
  function uyan() {
    if (!acik) return;
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)(); cikis = ac.createDynamicsCompressor(); cikis.threshold.value = -16; cikis.ratio.value = 5; cikis.connect(ac.destination);
        const n = Math.round(.9 * ac.sampleRate), ir = ac.createBuffer(2, n, ac.sampleRate); for (const k of [0, 1]) { const d = ir.getChannelData(k); let a = 0; for (let i = 0; i < n; i++) { a += (Math.random() * 2 - 1 - a) * .35; d[i] = a * Math.pow(1 - i / n, 3.2); } }
        const K = ac.createConvolver(), g = ac.createGain(); K.buffer = ir; g.gain.value = .22; K.connect(g).connect(cikis); yanki = K;
        const sira = Object.keys(L); (function hazirla() { const ad = sira.shift(); if (ad) { tampon(ad); setTimeout(hazirla, 25); } })();
      }
      if (ac.state !== 'running') ac.resume();
    } catch (e) { }
  }
  function cal(ad, { ses = 1, x = 0 } = {}) {
    if (!acik || !ac || sesli > 22) return false;
    const [, duzey, sik] = L[ad];
    // İlk dokunuşta ses henüz açılıyordur; büyük sesler açılışı bekler, küçükler atlanır
    if (ac.state !== 'running') { if (sik >= .5) { const b = Date.now(); ac.resume().then(() => { if (Date.now() - b < 800 && ac.state === 'running') cal(ad, { ses, x }); }, () => { }); } return false; }
    const t = ac.currentTime; if (t - (sonC[ad] ?? -9) < sik) return false; sonC[ad] = t;
    const k = ac.createBufferSource(), g = ac.createGain(); k.buffer = tampon(ad); k.playbackRate.value = sik < .3 ? .94 + Math.random() * .12 : 1; g.gain.value = duzey * ses; k.connect(g);
    let u = g; if (ac.createStereoPanner) { u = ac.createStereoPanner(); u.pan.value = Math.max(-.6, Math.min(.6, x)); g.connect(u); }
    u.connect(cikis); u.connect(yanki); sesli++; k.onended = () => { sesli--; u.disconnect(); }; k.start(); return true;
  }
  return { SR, LISTE: L, uret, uyan, cal, ayarla: v => { acik = v; if (v) uyan(); }, get durum() { return ac ? ac.state : 'yok'; } };
})();
