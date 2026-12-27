// Oyun sesleri: sesler.js'teki gerçek kayıtları ve muzik/ klasöründeki parçaları çözer ve çalar. Kuran betikler: arac/sesler.py, arac/muzik.py
globalThis.Ses = (() => {
  // ad: [ses düzeyi, en sık kaç saniyede bir, tonu hafifçe değişsin mi]
  const L = {
    kilic: [.8, .1], mizrak: [.8, .1], ok: [.8, .1], atli: [.8, .1], kurt: [.75, .1], mamut: [.95, .1], mancinik: [.9, .1], buyucu: [.7, .1], richard: [.85, .1], scipio: [.85, .1], hannibal: [.85, .1],
    kalkan: [.9, .1], domuz: [.8, .1], sifa: [.7, .1], balta: [.8, .1], casus: [.7, .1], avci: [.8, .1], balyoz: [.85, .1], ayi: [.9, .1], jeanne: [.85, .1], boudica: [.85, .1], sezar: [.85, .1], kirik: [.6, .2], iyiles: [.22, .5, 1], hucum: [.5, .1, 1],
    vur: [.2, .08, 1], kes: [.24, .08, 1], okat: [.2, .08, 1], oksap: [.16, .08, 1], tasat: [.4, .1, 1], tasin: [.75, .1, 1], buyuat: [.22, .1, 1], buyuin: [.38, .1, 1], olum: [.28, .12, 1], yikim: [1.2, .2],
    'emir-ilerle': [.5, .1], 'emir-tut': [.6, .1], 'emir-cekil': [.5, .1],
    basla: [.8, .5], hizlan: [.95, .5], yetenek: [.85, .3], orta: [1, .5], sec: [.3, .03, 1], olmaz: [.45, .2], altin: [.55, .05, 1], zafer: [.95, .5], yenilgi: [.85, .5]
  };
  let ac = null, cikis, yanki, efektG, muzikG, efektD = 1, muzikD = 1, acik = true, muzikAcik = true, sesli = 0; const TAMPON = {}, sonC = {}, sonNo = {};
  const coz = b64 => { const s = atob(b64), d = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) d[i] = s.charCodeAt(i); return d.buffer; };
  // Eski Safari yalnız geri çağırmalı biçimi bilir; ikisiyle de çalışır
  const yukle = ad => { TAMPON[ad] = []; for (const b of SES_VERI[ad]) { const al = t => TAMPON[ad].push(t); try { const p = ac.decodeAudioData(coz(b), al, () => { }); if (p && p.catch) p.catch(() => { }); } catch (e) { } } };
  // Telefonlar sesi yalnız dokunma anında açar; bu yüzden her dokunuşta çağrılır
  function uyan() {
    if (!acik && !muzikAcik || document.hidden) return;
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)(); cikis = ac.createDynamicsCompressor(); cikis.threshold.value = -16; cikis.ratio.value = 5; efektG = ac.createGain(); efektG.gain.value = efektD; cikis.connect(efektG).connect(ac.destination); muzikG = ac.createGain(); muzikG.gain.value = muzikD; muzikG.connect(ac.destination);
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
  // ---------- müzik ----------
  // Parça ilk gerektiğinde iner; bellek dolmasın diye yalnız çalan parça çözülmüş tutulur
  const PAY = .2, KAYIT = {}, surum = (document.currentScript && document.currentScript.src.split('?')[1]) || '';
  let istek = { ad: null, duzey: 0, hiz: 1 }, calan = null, cozulen = null;
  function muzikGeldi(ad, uz, veri) { KAYIT[ad] = { uz, veri }; isle(); }
  const kus = (c, sure) => { const t = ac.currentTime; c.g.gain.cancelScheduledValues(t); c.g.gain.setTargetAtTime(0, t, sure / 4); try { c.k.stop(t + sure); } catch (e) { } c.k.onended = () => c.g.disconnect(); };
  // 32 kHz'de çözülür: müzikte fark duyulmaz, bellek üçte bir azalır
  const ac32 = () => { try { return new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 32000); } catch (e) { return ac; } };
  function isle() {
    if (!ac || ac.state !== 'running') return;
    const ad = muzikAcik ? istek.ad : null;
    if (calan && calan.ad !== ad) { kus(calan, 1); calan = null; }
    if (!ad) return;
    if (calan) {
      const t = ac.currentTime;
      if (calan.duzey !== istek.duzey) { calan.duzey = istek.duzey; calan.g.gain.cancelScheduledValues(t); calan.g.gain.setTargetAtTime(istek.duzey, t, .25); }
      if (calan.hiz !== istek.hiz) { calan.hiz = istek.hiz; calan.k.playbackRate.setTargetAtTime(istek.hiz, t, .4); }
      return;
    }
    const K = KAYIT[ad]; if (!K) { KAYIT[ad] = { bekle: true }; const e = document.createElement('script'); e.src = `muzik/${ad}.js${surum ? '?' + surum : ''}`; e.onerror = () => { e.remove(); setTimeout(() => { delete KAYIT[ad]; }, 8000); }; document.head.append(e); return; }
    if (K.bekle || cozulen === ad) return;
    cozulen = ad;
    const geldi = b => {
      if (cozulen === ad) cozulen = null; if (calan || !muzikAcik || istek.ad !== ad) return isle();
      const k = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime; k.buffer = b; k.playbackRate.value = istek.hiz;
      if (K.uz) { k.loop = true; k.loopStart = PAY; k.loopEnd = PAY + K.uz; }
      g.gain.value = 0; g.gain.setTargetAtTime(istek.duzey, t, .15); k.connect(g).connect(muzikG); k.start(t, K.uz ? PAY : 0);
      const c = calan = { ad, k, g, duzey: istek.duzey, hiz: istek.hiz }; if (!K.uz) k.onended = () => { if (calan === c) { c.bitti = true; g.disconnect(); } };
    };
    try { const p = ac32().decodeAudioData(coz(K.veri), geldi, () => { K.bekle = true; }); if (p && p.catch) p.catch(() => { }); } catch (e) { K.bekle = true; }
  }
  // Her karede çağrılabilir: istenen parça, düzey ve hız; değişen bir şey varsa uygular. Bitmiş tek seferlik parçada true döner
  function muzik(ad, duzey = 1, hiz = 1) { istek = { ad, duzey, hiz }; isle(); return !!(calan && calan.ad === ad && calan.bitti); }
  // Oyuncunun seçtiği düzeyler, 0 ile 1 arası; 0 kapatır. Kulağa eşit aralıklı gelsin diye karesi alınır.
  // iPhone ses ögesinin düzeyini değiştirmeye izin vermez, bu yüzden kısma ses zincirindeki kazançla yapılır
  const kis = (g, v) => { if (g) g.gain.setTargetAtTime(v, ac.currentTime, .03); };
  function efektDuzey(v) { efektD = v * v; acik = v > 0; kis(efektG, efektD); if (acik) uyan(); }
  function muzikDuzey(v) { muzikD = v * v; muzikAcik = v > 0; kis(muzikG, muzikD); if (muzikAcik) uyan(); isle(); }
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else uyan(); });
  return { muzik, muzikGeldi, efektDuzey, muzikDuzey, get kazanc() { return ac && [efektG.gain.value, muzikG.gain.value]; }, get calan() { return calan && { ad: calan.ad, duzey: calan.duzey, hiz: calan.hiz, bitti: !!calan.bitti }; },
    LISTE: L, uyan, cal, get durum() { return ac ? ac.state : 'yok'; }, get hazir() { return Object.values(TAMPON).reduce((a, t) => a + t.length, 0); } };
})();
