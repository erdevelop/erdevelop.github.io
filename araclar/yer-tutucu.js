/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Yer tutucu metin üretici: uydurma Türkçe (ünlü uyumu + ekler), gerçek Türkçe kelimeler, Latince, İngilizce */
'use strict';
(function () {
  const T = (a, b) => window.erDil ? erDil.t(a, b) : a;
  const R = n => Math.floor(Math.random() * n);
  const sec = L => L[R(L.length)];
  // ağırlıklı seçim: [['a',5],['e',5]] dizisi
  const agir = L => { let t = 0; for (const x of L) t += x[1]; let r = Math.random() * t; for (const x of L) { r -= x[1]; if (r < 0) return x[0]; } return L[0][0]; };
  const kucukHarf = s => s.toLocaleLowerCase('tr');
  const buyukBas = (s, dil) => s ? s[0].toLocaleUpperCase(dil === 'tr' || dil === 'trk' ? 'tr' : 'en') + s.slice(1) : s;

  /* ---------- uydurma Türkçe ---------- */
  const KALIN = 'aıou', INCE = 'eiöü', YUVARLAK = 'ouöü', UNLU = 'aeıioöuü', SERT = 'çfhkpsşt';
  const ILK_UNLU = [['a', 25], ['e', 25], ['i', 14], ['ı', 3], ['o', 7], ['u', 9], ['ö', 4], ['ü', 6]];
  const BAS_UNSUZ = [['k', 10], ['l', 2], ['n', 3], ['t', 9], ['m', 8], ['s', 9], ['d', 9], ['y', 7], ['b', 8], ['ç', 5], ['ş', 4], ['g', 5], ['z', 3], ['p', 3], ['v', 3], ['h', 3], ['c', 3], ['f', 1]];
  const ORTA_UNSUZ = [['k', 8], ['l', 10], ['r', 10], ['n', 9], ['t', 7], ['m', 8], ['s', 7], ['d', 7], ['y', 5], ['b', 4], ['ç', 4], ['ş', 4], ['g', 3], ['z', 5], ['p', 2], ['v', 3], ['h', 1], ['c', 3], ['ğ', 3]];
  const SON_UNSUZ = [['r', 14], ['n', 12], ['l', 10], ['k', 8], ['t', 6], ['m', 6], ['s', 6], ['z', 5], ['ş', 4], ['y', 3], ['ç', 3], ['p', 1]];
  // hece sonu ünsüzünden sonra gelebilecek ünsüzler (Türkçede sık görülen kümeler)
  const KUME = { r: ['d', 'k', 't', 'm', 'g', 'b', 's', 'ç', 'l', 'p'], l: ['d', 'g', 'k', 't', 'm', 'b', 'ç', 's', 'p'], n: ['d', 'g', 'k', 't', 'ç', 'c', 's', 'l'], m: ['b', 'd', 'k', 'l', 'ş', 'p', 's'], y: ['d', 'k', 'l', 'n', 'r', 'm', 'g'],
    s: ['t', 'k', 'l', 'm', 'p'], ş: ['k', 't', 'l', 'm', 'ç'], z: ['d', 'g', 'l', 'm', 'b'], k: ['t', 's', 'l', 'm', 'ş'], t: ['l', 'k', 'm', 's'], ç: ['k', 'm', 'l', 't'], p: ['t', 'l', 's'], _: ['t', 'l', 'm'] };
  const sonUnlu = w => { for (let i = w.length - 1; i >= 0; i--) if (UNLU.includes(w[i])) return w[i]; return 'a'; };
  const unluyleBiter = w => UNLU.includes(w[w.length - 1]);
  const A = w => KALIN.includes(sonUnlu(w)) ? 'a' : 'e';
  const I = w => { const v = sonUnlu(w); return v === 'a' || v === 'ı' ? 'ı' : v === 'e' || v === 'i' ? 'i' : v === 'o' || v === 'u' ? 'u' : 'ü'; };
  function sonrakiUnlu(onceki) {
    const kalin = KALIN.includes(onceki), yuv = YUVARLAK.includes(onceki);
    const genis = kalin ? 'a' : 'e', dar = kalin ? (yuv ? 'u' : 'ı') : (yuv ? 'ü' : 'i');
    return Math.random() < 0.55 ? genis : dar;
  }
  function kok() {
    const hece = agir([[1, 25], [2, 52], [3, 23]]);
    let w = '', v = agir(ILK_UNLU);
    const sekil = agir([['CV', 52], ['CVC', 32], ['V', 7], ['VC', 9]]);
    w += (sekil[0] === 'C' ? agir(BAS_UNSUZ) : '') + v + (sekil.endsWith('C') ? agir(SON_UNSUZ) : '');
    for (let i = 1; i < hece; i++) {
      v = sonrakiUnlu(v);
      const coda = unluyleBiter(w) ? '' : w[w.length - 1];
      let on = coda ? sec(KUME[coda] || KUME._).replace(coda, '') || 't' : agir(ORTA_UNSUZ);
      if (coda && on === coda) on = 't';
      w += on + v + (Math.random() < 0.4 ? agir(SON_UNSUZ) : '');
    }
    // tek heceli ve tek harfli kökleri büyüt
    if (w.length < 3) w += unluyleBiter(w) ? agir(SON_UNSUZ) : sonrakiUnlu(v) + agir(SON_UNSUZ);
    return w;
  }
  // ek kalıpları: A = a/e, I = ı/i/u/ü, D = d/t, C = c/ç, (y)(n)(s) kaynaştırma
  const EK_YAPIM = ['lI', 'sIz', 'lIk', 'CI', 'lAş', 'sAl'];
  const EK_COGUL = ['lAr'];
  const EK_SON = ['DA', 'DAn', '(y)I', '(n)In', '(y)A', '(y)lA', 'DIr', '(s)I', 'mAk', '(y)An', 'mIş', '(y)Ip', '(y)AcAk', 'DI', 'mAz', 'Iyor', 'DAki', '(y)ArAk', 'mAsI', 'lArI', 'DIğI', '(y)AmAz', 'mAktA'];
  function ekle(w, ek) {
    let s = ek;
    const ses = unluyleBiter(w);
    s = s.replace(/^\(([yns])\)/, (m, k) => ses ? k : '');
    if (ses && /^Iyor/.test(s)) { w = w.slice(0, -1); s = 'Iyor'; }   // başla+Iyor → başlıyor
    else if (ses && /^I/.test(s)) s = s.replace(/^I/, '');
    // ünlüyle başlayan ek: son k → ğ (çok heceli), p → b, ç → c, t → d (yarı yarıya)
    if (s && /^[AI]/.test(s) && !ses) {
      const son = w[w.length - 1], hece = (w.match(/[aeıioöuü]/g) || []).length;
      if (son === 'k' && hece > 1) w = w.slice(0, -1) + 'ğ';
      else if (son === 'p' && Math.random() < 0.5) w = w.slice(0, -1) + 'b';
      else if (son === 'ç' && Math.random() < 0.5) w = w.slice(0, -1) + 'c';
    }
    let out = w;
    for (const c of s) {
      const sertSon = SERT.includes(out[out.length - 1]);
      out += c === 'A' ? A(out) : c === 'I' ? I(out) : c === 'D' ? (sertSon ? 't' : 'd') : c === 'C' ? (sertSon ? 'ç' : 'c') : c;
    }
    return out;
  }
  const KABA_BAS = /^(sik|göt|bok|piç|meme|osur|sıç|amc|amk|amı|oç|yar[ae]k|taşa[kğ]|döl|pipi|kaka)/;
  const KABA_IC = /(orospu|kahpe|ibne|gavat|pezeven|sürtük|siktir|yarra|amcı|şerefsiz|sikiş|gotver)/;
  const kaba = w => w === 'am' || KABA_BAS.test(w) || KABA_IC.test(w);
  function uydurmaKelime() {
    for (let d = 0; d < 30; d++) {
      let w = kok();
      if (Math.random() < 0.2) w = ekle(w, sec(EK_YAPIM));
      if (Math.random() < 0.25) w = ekle(w, sec(EK_COGUL));
      if (Math.random() < 0.45) w = ekle(w, sec(EK_SON));
      if (w.length > 17 || kaba(w)) continue;
      return w;
    }
    return 'kelime';
  }
  const TR_BAG = ['ve', 'bir', 'ile', 'da', 'de', 'ama', 'çok', 'gibi', 'bu', 'o', 'daha', 'en', 'her', 'ki', 'için', 'kadar', 'sonra', 'ya da', 'hem', 'bile'];
  function trKelime() { return Math.random() < 0.16 ? sec(TR_BAG) : uydurmaKelime(); }

  /* ---------- sözlükler ---------- */
  const TRK = ('ev okul yol şehir köy deniz dağ hava su ekmek çay kahve kitap kalem masa kapı pencere sabah akşam gece bugün yarın dün şimdi burada orada '
    + 'insan çocuk anne baba kardeş arkadaş komşu öğretmen öğrenci doktor usta bahçe ağaç çiçek kuş kedi köpek güneş ay yıldız bulut yağmur kar rüzgâr '
    + 'büyük küçük güzel yeni eski uzun kısa sıcak soğuk hızlı yavaş kolay zor mavi yeşil kırmızı sarı beyaz siyah tatlı sessiz kalabalık parlak derin '
    + 'geliyor gidiyor bakıyor okuyor yazıyor düşünüyor anlatıyor bekliyor gülüyor çalışıyor oturuyor koşuyor biliyor seviyor istiyor söylüyor '
    + 'geldi gitti aldı verdi yaptı gördü buldu açtı kapattı başladı bitirdi öğrendi anladı sordu dinledi konuştu yürüdü uyudu '
    + 'evde okulda yolda şehirde denizde bahçede masada kapıda sokakta pazarda köşede yanında üstünde altında içinde karşısında '
    + 'evden okuldan yoldan şehirden denizden çarşıdan pencereden sabahtan akşamdan '
    + 'kitabı kalemi suyu çayı kapıyı mektubu haberi şarkıyı resmi soruyu cevabı yolu treni '
    + 'zaman gün hafta yıl saat dakika mevsim yaz kış bahar sonbahar hikâye masal şarkı resim haber mektup soru cevap düşünce rüya umut '
    + 'çarşı pazar sokak meydan köprü liman istasyon tren gemi otobüs bisiklet merdiven balkon mutfak oda çatı duvar bahçıvan fırıncı '
    + 've bir ile da de ama çok gibi bu o daha en her ki için kadar sonra hem bile yine artık belki hemen yavaşça birden sanki').split(' ');
  const LA_BAS = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.';
  const LA = ('lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis '
    + 'nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur '
    + 'excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum curabitur pretium tincidunt lacus nunc pulvinar '
    + 'sapien ligula viverra vitae congue eu consequat ac felis donec et odio pellentesque diam volutpat commodo morbi tristique senectus netus malesuada fames '
    + 'turpis egestas integer eget aliquet nibh praesent tristique magna sit amet purus gravida quis blandit cursus risus at ultrices mi tempus imperdiet nulla '
    + 'facilisi etiam dignissim diam quis enim lobortis scelerisque fermentum dui faucibus ornare quam viverra orci sagittis eu vulputate mauris augue neque '
    + 'convallis aenean vel elit placerat vestibulum lectus mattis ullamcorper velit sed rhoncus urna nec feugiat nisl pretium fusce id porttitor rhoncus dolor '
    + 'purus non semper auctor neque vitae tempus quam arcu cursus euismod suscipit tellus mauris accumsan sem nibh hendrerit massa condimentum').split(' ');
  const EN = ('the a of and to in is it that was for on with as at by from this they we you he she not but or which one all were there when your can said '
    + 'time people way day man thing woman life child world school state family student group country problem hand part place case week company system program '
    + 'question work government number night point home water room mother area money story fact month lot right study book eye job word business issue side kind '
    + 'head house service friend father power hour game line end member law car city community name team minute idea kid body information back parent face '
    + 'good new first last long great little own other old right big high different small large next early young important few public bad same able '
    + 'make go know take see come think look want give use find tell ask seem feel try leave call keep let begin show hear play run move live believe hold bring '
    + 'happen write provide sit stand lose pay meet include continue set learn change lead understand watch follow stop create speak read spend grow open walk '
    + 'quietly often never always slowly almost perhaps together across behind under through around between before after during without again soon').split(' ');

  /* ---------- cümle, paragraf ---------- */
  function kelime(dil) { return dil === 'tr' ? trKelime() : dil === 'trk' ? sec(TRK) : dil === 'la' ? sec(LA) : sec(EN); }
  function cumle(dil, uzunluk) {
    const n = uzunluk || (dil === 'tr' ? 5 + R(8) : 6 + R(10));
    const L = [];
    for (let i = 0; i < n; i++) {
      let w = kelime(dil);
      if (i && w === L[L.length - 1].replace(/,$/, '')) w = kelime(dil);
      if (i > 1 && i < n - 2 && Math.random() < 0.1) L[L.length - 1] += ',';
      L.push(w);
    }
    const son = Math.random(), nok = dil === 'la' || son < 0.88 ? '.' : son < 0.94 ? '?' : son < 0.97 ? '!' : '…';
    return buyukBas(L.join(' '), dil) + nok;
  }
  function paragraf(dil, ilk) {
    const n = 4 + R(4), C = [];
    for (let i = 0; i < n; i++) C.push(i === 0 && ilk ? ilk : cumle(dil));
    return C.join(' ');
  }
  // kelime ya da karakter hedefi için cümle akışı
  function akis(dil, bas) {
    let kuyruk = bas ? bas.split(' ') : [];
    return () => { if (!kuyruk.length) kuyruk = cumle(dil).split(' '); return kuyruk.shift(); };
  }
  const SINIR = { p: 100, c: 500, k: 5000, h: 20000 };
  function uret(dil, birim, n, bas) {
    const ilk = bas && dil === 'la' ? LA_BAS : '';
    const P = [];
    if (birim === 'p') {
      for (let i = 0; i < n; i++) P.push(paragraf(dil, i === 0 ? ilk : ''));
    } else if (birim === 'c') {
      let C = [];
      for (let i = 0; i < n; i++) { C.push(i === 0 && ilk ? ilk : cumle(dil)); if (C.length >= 6 && i < n - 1 && Math.random() < 0.35) { P.push(C.join(' ')); C = []; } }
      if (C.length) P.push(C.join(' '));
    } else if (birim === 'k') {
      const al = akis(dil, ilk); let W = [], say = 0;
      while (say < n) {
        let w = al(); const parca = w.split(' ').length;   // "ya da" iki kelime
        if (say + parca > n) w = kelime(dil === 'tr' ? 'trk' : dil).split(' ')[0];
        say += w.split(' ').length; W.push(w);
        if (W.length >= 60 && /[.?!…]$/.test(w) && say < n && Math.random() < 0.4) { P.push(W.join(' ')); W = []; }
      }
      if (W.length) {
        let s = W.join(' '); s = s.replace(/[,.?!…]$/, '') + '.';
        if (!P.length || /[.?!…] *$/.test(P[P.length - 1])) s = buyukBas(s, dil);
        P.push(s);
      }
    } else {
      const al = akis(dil, ilk);
      for (let d = 0; d < 40; d++) {
        let t = '';
        while (t.length < n + 2) t += (t ? ' ' : '') + al();
        if (n < 3 || /\p{L}/u.test(t[n - 2])) { P.push(n === 1 ? t[0] : t.slice(0, n - 1) + '.'); break; }
      }
      if (!P.length) P.push('x'.repeat(Math.max(0, n - 1)) + '.');
    }
    return P;
  }

  /* ---------- arayüz ---------- */
  const ay = (() => { try { return JSON.parse(LS.get('yt') || '{}') || {}; } catch (e) { return {}; } })();
  let dil = ay.d || ((window.erDil && erDil.lang === 'en') ? 'en' : 'tr'), birim = ay.b || 'p';
  const nIn = byId('yt-n'), bas = byId('yt-bas'), html = byId('yt-html'), cikti = byId('yt-cikti');
  if (ay.n) nIn.value = ay.n;
  if (ay.s === false) bas.checked = false;
  if (ay.h) html.checked = true;
  let P = [];
  function kaydet() { LS.set('yt', JSON.stringify({ d: dil, b: birim, n: +nIn.value, s: bas.checked, h: html.checked })); }
  function secili() {
    $$('#yt-dil button').forEach(x => x.classList.toggle('on', x.dataset.d === dil));
    $$('#yt-bir button').forEach(x => x.classList.toggle('on', x.dataset.b === birim));
    bas.closest('label').hidden = dil !== 'la';
  }
  const duzMetin = () => P.join('\n\n');
  const htmlMetin = () => P.map(p => '<p>' + esc(p) + '</p>').join('\n');
  function sayim() {
    const m = duzMetin(), k = (m.match(/\S+/g) || []).length, c = (m.match(/[.?!…](\s|$)/g) || []).length;
    byId('yt-sayim').textContent = P.length + ' ' + T('paragraf', P.length === 1 ? 'paragraph' : 'paragraphs') + ' · ' + c + ' ' + T('cümle', c === 1 ? 'sentence' : 'sentences') + ' · ' + fmt(k, 0) + ' ' + T('kelime', k === 1 ? 'word' : 'words') + ' · ' + fmt(m.length, 0) + ' ' + T('karakter', 'characters') + ' (' + fmt(m.replace(/\s/g, '').length, 0) + ' ' + T('boşluksuz', 'without spaces') + ')';
  }
  function goster() {
    cikti.classList.toggle('kod', html.checked);
    if (html.checked) cikti.textContent = htmlMetin();
    else { cikti.innerHTML = P.map(p => '<p>' + esc(p) + '</p>').join(''); }
    cikti.lang = dil === 'tr' || dil === 'trk' ? 'tr' : dil === 'la' ? 'la' : 'en';
    sayim();
  }
  function calis() {
    let n = Math.round(+nIn.value);
    if (!isFinite(n) || n < 1) n = 1;
    if (n > SINIR[birim]) n = SINIR[birim];
    if (String(n) !== nIn.value) nIn.value = n;
    P = uret(dil, birim, n, bas.checked);
    kaydet(); goster();
  }
  byId('yt-dil').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; dil = b.dataset.d; secili(); calis(); });
  byId('yt-bir').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const eski = birim; birim = b.dataset.b;
    if (eski !== birim) nIn.value = { p: 3, c: 5, k: 50, h: 160 }[birim];
    nIn.max = SINIR[birim]; secili(); calis();
  });
  nIn.addEventListener('change', calis);
  nIn.addEventListener('keydown', e => { if (e.key === 'Enter') calis(); });
  bas.addEventListener('change', calis);
  html.addEventListener('change', () => { kaydet(); goster(); });
  byId('yt-uret').onclick = calis;
  byId('yt-kopya').onclick = e => copy(html.checked ? htmlMetin() : duzMetin(), e.currentTarget);
  nIn.max = SINIR[birim];
  secili(); calis();
  if (window.erDil && erDil.on) erDil.on(sayim);
  window.__yerTutucu = { uret, uydurmaKelime };
})();
