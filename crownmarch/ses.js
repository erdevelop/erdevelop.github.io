// Oyun sesleri: sesler.js'teki gerçek kayıtları çözer ve çalar. Sesleri kuran betik: arac/sesler.py
globalThis.Ses = (() => {
  // ad: [ses düzeyi, en sık kaç saniyede bir, tonu hafifçe değişsin mi]
  const L = {
    kilic: [.8, .1], mizrak: [.8, .1], ok: [.8, .1], atli: [.8, .1], kurt: [.75, .1], mamut: [.95, .1], mancinik: [.9, .1], buyucu: [.7, .1], richard: [.85, .1], scipio: [.85, .1], hannibal: [.85, .1],
    vur: [.2, .08, 1], kes: [.24, .08, 1], okat: [.2, .08, 1], oksap: [.16, .08, 1], tasat: [.4, .1, 1], tasin: [.75, .1, 1], buyuat: [.22, .1, 1], buyuin: [.38, .1, 1], olum: [.28, .12, 1], yikim: [1.2, .2],
    'emir-ilerle': [.5, .1], 'emir-tut': [.6, .1], 'emir-cekil': [.5, .1],
    basla: [.8, .5], hizlan: [.95, .5], yetenek: [.85, .3], orta: [1, .5], sec: [.3, .03, 1], olmaz: [.45, .2], altin: [.55, .05, 1], zafer: [.95, .5], yenilgi: [.85, .5]
  };
  let ac = null, cikis, yanki, acik = true, sesli = 0; const TAMPON = {}, sonC = {}, sonNo = {};
  const coz = b64 => { const s = atob(b64), d = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) d[i] = s.charCodeAt(i); return d.buffer; };
  // Eski Safari yalnız geri çağırmalı biçimi bilir; ikisiyle de çalışır
  const yukle = ad => { TAMPON[ad] = []; for (const b of SES_VERI[ad]) { const al = t => TAMPON[ad].push(t); try { const p = ac.decodeAudioData(coz(b), al, () => { }); if (p && p.catch) p.catch(() => { }); } catch (e) { } } };
  // Telefonlar sesi yalnız dokunma anında açar; bu yüzden her dokunuşta çağrılır
  function uyan() {
    if (!acik) return;
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)(); cikis = ac.createDynamicsCompressor(); cikis.threshold.value = -16; cikis.ratio.value = 5; cikis.connect(ac.destination);
        const n = Math.round(.9 * ac.sampleRate), ir = ac.createBuffer(2, n, ac.sampleRate); for (const k of [0, 1]) { const d = ir.getChannelData(k); let a = 0; for (let i = 0; i < n; i++) { a += (Math.random() * 2 - 1 - a) * .35; d[i] = a * Math.pow(1 - i / n, 3.2); } }
        const K = ac.createConvolver(), g = ac.createGain(); K.buffer = ir; g.gain.value = .22; K.connect(g).connect(cikis); yanki = K;
        for (const ad in L) yukle(ad);
      }
      if (ac.state !== 'running') ac.resume();
    } catch (e) { }
  }
  function cal(ad, { ses = 1, x = 0, bas = Date.now() } = {}) {
    if (!acik || !ac || sesli > 22) return false;
    const [duzey, sik, ton] = L[ad], T = TAMPON[ad];
    // İlk dokunuşta ses henüz açılıyordur; büyük sesler açılışı bekler, küçükler atlanır
    if (ac.state !== 'running' || !T.length) { if (sik >= .5 && Date.now() - bas < 900) setTimeout(() => cal(ad, { ses, x, bas }), 60); return false; }
    const t = ac.currentTime; if (t - (sonC[ad] ?? -9) < sik) return false; sonC[ad] = t;
    let no = Math.random() * T.length | 0; if (T.length > 1 && no === sonNo[ad]) no = (no + 1) % T.length; sonNo[ad] = no;
    const k = ac.createBufferSource(), g = ac.createGain(); k.buffer = T[no]; k.playbackRate.value = ton ? .94 + Math.random() * .12 : 1; g.gain.value = duzey * ses; k.connect(g);
    let u = g; if (ac.createStereoPanner) { u = ac.createStereoPanner(); u.pan.value = Math.max(-.6, Math.min(.6, x)); g.connect(u); }
    u.connect(cikis); u.connect(yanki); sesli++; k.onended = () => { sesli--; u.disconnect(); }; k.start(); return true;
  }
  return { LISTE: L, uyan, cal, ayarla: v => { acik = v; if (v) uyan(); }, get durum() { return ac ? ac.state : 'yok'; }, get hazir() { return Object.values(TAMPON).reduce((a, t) => a + t.length, 0); } };
})();
