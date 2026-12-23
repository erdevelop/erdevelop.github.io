// Kozmos otomatik testleri. Çalıştırma: node testler/kozmos/calistir.mjs [ad parçası]   (ayrıntı: OKUBENI.md)
import { chromium } from 'playwright';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execFileSync } from 'child_process';
import { yaz as kuralYaz, kurallar } from './kural-sim.mjs';

const BURASI = path.dirname(fileURLToPath(import.meta.url)), KOK = path.resolve(BURASI, '../..'), CIKTI = path.join(BURASI, 'cikti');
const SUZGEC = process.argv[2] || '';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml' };
const sunucu = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(KOK, p);
  if (!f.startsWith(KOK) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end('yok'); return; }
  r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(r);
});
await new Promise(c => sunucu.listen(0, '127.0.0.1', c));
const TABAN = 'http://127.0.0.1:' + sunucu.address().port, U = (ek = '', dil = 'tr') => `${TABAN}/kozmos.html?lang=${dil}&ag=yok${ek}`;
const KROM = process.env.KOZ_CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);
const tarayici = await chromium.launch({ executablePath: KROM, args: ['--use-gl=swiftshader', '--no-sandbox'] });
const MASA = { w: 1280, h: 720 }, TEL = { w: 390, h: 844, mob: true }, YATAY = { w: 844, h: 390, mob: true };

const TESTLER = [];
const test = (ad, f) => TESTLER.push([ad, f]);
const esit = (a, b, ne) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${ne}: beklenen ${JSON.stringify(b)}, gelen ${JSON.stringify(a)}`); };
const acıFark = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const dogru = (k, ne) => { if (!k) throw new Error(ne); };
let ACIK = [];
async function sayfa({ w, h, mob } = MASA, { dil = 'tr', ek = '', once, git = true, tur = false } = {}) {
  const bag = await tarayici.newContext({ viewport: { width: w, height: h }, isMobile: !!mob, hasTouch: !!mob });
  const pg = await bag.newPage(); pg.hatalar = []; pg.on('pageerror', e => pg.hatalar.push(e.message.split('\n')[0]));
  await pg.route(/googlesyndication|goatcounter|zgo\.at|fonts\.g|gstatic|firebaseio|googleapis/, r => r.abort());
  // ilk adımlar turu yalnızca kendi testinde çalışır; öbür testler turu görmüş oyuncu gibi başlar
  if (!tur) await pg.addInitScript(() => { try { if (localStorage.getItem('kozmos-tur') == null) localStorage.setItem('kozmos-tur', '99'); } catch (e) { } });
  if (once) await pg.addInitScript(once);
  ACIK.push(pg);
  if (git) { await pg.goto(U(ek, dil)); await pg.waitForFunction(() => window.KOZ, null, { timeout: 30000 }); }
  return pg;
}
const bekle = (pg, ms) => pg.waitForTimeout(ms);
async function basla(pg) { await pg.click('#mBasla'); await pg.waitForFunction(() => document.getElementById('menu').hidden); await bekle(pg, 250); await pg.evaluate(() => { const d = document.getElementById('diyalog'); if (d) d.hidden = true; }); }
const yenile = async pg => { await pg.reload(); await pg.waitForFunction(() => window.KOZ, null, { timeout: 30000 }); };
const kaydet = pg => pg.evaluate(() => dispatchEvent(new Event('pagehide')));
const pencereler = pg => pg.evaluate(() => [...document.querySelectorAll('.perde:not([hidden])')].map(p => p.id));
const hepsiniKapat = pg => pg.evaluate(() => document.querySelectorAll('.perde').forEach(p => p.hidden = true));

/* ---------- kaynak ve kurallar ---------- */
test('kaynak: parçalar ile kozmos.html aynı, betikler sözdizimi hatasız', async () => {
  execFileSync('python3', [path.join(KOK, 'kozmos/derle.py'), '--kontrol'], { stdio: 'pipe' });
  const s = fs.readFileSync(path.join(KOK, 'kozmos.html'), 'utf8');
  const ana = s.match(/<script>\n([\s\S]*?)<\/script>/), yak = s.match(/<script>(\/\* hata yakalayıcı[\s\S]*?)<\/script>/);
  dogru(ana && yak, 'betikler bulunamadı'); new Function(ana[1]); new Function(yak[1]);
  for (const f of ['kozmos-yonetim.html', 'kozmos/index.html']) for (const m of fs.readFileSync(path.join(KOK, f), 'utf8').matchAll(/<script>\n?([\s\S]*?)<\/script>/g)) new Function(m[1]);
  JSON.parse(fs.readFileSync(path.join(KOK, 'kozmos.webmanifest'), 'utf8'));
});

test('kurallar: sayaçlar şişirilemez (benzetim)', async () => {
  kurallar(JSON.parse(fs.readFileSync(path.join(KOK, 'firebase-kurallari-oyunlar.json'), 'utf8')).rules);
  let db = { yoneticiler: { adm: true } }; const A = { uid: 'u1', token: {} }, B = { uid: 'u2', token: {} }, YON = { uid: 'adm', token: {} }, T0 = 1795700000000, yanlis = [];
  const dene = (ad, bek, g, auth, now) => { const r = kuralYaz(db, g, auth, now); if (r.ok) db = r.yeni; if (!!r.ok !== bek) yanlis.push(ad + ' → ' + (r.ok ? 'kabul edildi' : r)); };
  const v = p => p.split('/').reduce((n, k) => n == null ? null : n[k], db) ?? 0;
  const ev = (u, m, now, ek = {}) => ({ ['kozmos/ev/2026-48/t']: v('kozmos/ev/2026-48/t') + m, ['kozmos/ev/2026-48/k/' + u + '/d']: v('kozmos/ev/2026-48/k/' + u + '/d') + m, ['kozmos/ev/2026-48/k/' + u + '/n']: 'Pilot', ['kozmos/ev/2026-48/k/' + u + '/z']: now, ...ek });
  dene('ev ilk katkı', true, ev('u1', 40, T0), A, T0);
  dene('ev hız sınırı', false, ev('u1', 5, T0 + 10000), A, T0 + 10000);
  dene('ev 50 sn sonra', true, ev('u1', 40, T0 + 50000), A, T0 + 50000);
  dene('ev tek seferde 41', false, ev('u1', 41, T0 + 100000), A, T0 + 100000);
  dene('ev yalnız toplam', false, { 'kozmos/ev/2026-48/t': v('kozmos/ev/2026-48/t') + 30 }, A, T0 + 100000);
  dene('ev toplam > katkı', false, { ...ev('u1', 10, T0 + 100000), 'kozmos/ev/2026-48/t': v('kozmos/ev/2026-48/t') + 100 }, A, T0 + 100000);
  dene('ev yalnız kendi katkısı', false, { 'kozmos/ev/2026-48/k/u1/d': 500, 'kozmos/ev/2026-48/k/u1/n': 'P', 'kozmos/ev/2026-48/k/u1/z': T0 + 100000 }, A, T0 + 100000);
  dene('ev başkasının kaydı', false, ev('u2', 10, T0 + 100000), A, T0 + 100000);
  dene('ev ikinci oyuncu', true, ev('u2', 7, T0 + 100000), B, T0 + 100000);
  dene('ev toplamı azaltma', false, { 'kozmos/ev/2026-48/t': 1 }, A, T0 + 200000);
  dene('ev sahte zaman', false, ev('u1', 5, T0 + 999999), A, T0 + 200000);
  db.kozmos.ev['2026-48'].k.u1.d = 1490; db.kozmos.ev['2026-48'].t = 1497;
  dene('ev haftalık tavan', false, ev('u1', 40, T0 + 300000), A, T0 + 300000);
  dene('ev tavana kadar', true, ev('u1', 10, T0 + 300000), A, T0 + 300000);
  const fr = (u, k, m, now) => ({ ['kozmos/fr/2026-48/' + k]: v('kozmos/fr/2026-48/' + k) + m, ['kozmos/fru/2026-48/' + u + '/' + k]: v('kozmos/fru/2026-48/' + u + '/' + k) + m, ['kozmos/fru/2026-48/' + u + '/z']: now });
  dene('fr ilk katkı', true, fr('u1', 'birlik', 50, T0), A, T0);
  dene('fr hız sınırı', false, fr('u1', 'klan', 5, T0 + 5000), A, T0 + 5000);
  dene('fr 51', false, fr('u1', 'klan', 51, T0 + 60000), A, T0 + 60000);
  dene('fr 60 sn sonra', true, fr('u1', 'klan', 3, T0 + 60000), A, T0 + 60000);
  dene('fr yalnız toplam', false, { 'kozmos/fr/2026-48/klan': 999 }, A, T0 + 120000);
  dene('fr geçersiz fraksiyon', false, { 'kozmos/fr/2026-48/x': 1, 'kozmos/fru/2026-48/u1/x': 1, 'kozmos/fru/2026-48/u1/z': T0 + 120000 }, A, T0 + 120000);
  dene('fr girişsiz', false, fr('u1', 'birlik', 1, T0 + 120000), null, T0 + 120000);
  const an = (u, olay, now, b, c) => ({ ['kozmos/an/20261126/' + olay]: v('kozmos/an/20261126/' + olay) + 1, ['kozmos/anu/' + u]: { b, c } });
  dene('an ilk olay', true, an('u1', 'acilis', T0, T0, 1), A, T0);
  dene('an ikinci olay', true, an('u1', 'ucus', T0 + 1000, T0, 2), A, T0 + 1000);
  dene('an sayaçsız olay', false, { 'kozmos/an/20261126/ucus': v('kozmos/an/20261126/ucus') + 1 }, A, T0 + 2000);
  dene('an sayacı sıfırlama', false, an('u1', 'ucus', T0 + 2000, T0 + 2000, 1), A, T0 + 2000);
  dene('an sayacı geri alma', false, { 'kozmos/anu/u1': { b: T0, c: 1 } }, A, T0 + 2000);
  dene('an +2', false, { 'kozmos/an/20261126/ucus': v('kozmos/an/20261126/ucus') + 2, 'kozmos/anu/u1': { b: T0, c: 3 } }, A, T0 + 2000);
  db.kozmos.anu.u1.c = 60;
  dene('an günlük tavan', false, an('u1', 'dk5', T0 + 3000, T0, 61), A, T0 + 3000);
  dene('an yeni pencere', true, an('u1', 'acilis', T0 + 90000000, T0 + 90000000, 1), A, T0 + 90000000);
  const rap = (id, now) => ({ ['kozmos/hata/' + id]: { m: 'TypeError: x @12:3', t: now, v: '2026.11.26', f: 1, u: 'Mozilla', e: '390x844', d: 'tr', k: 5000 }, 'kozmos/hataS': now });
  dene('hata girişsiz rapor', true, rap('h1', T0), null, T0);
  dene('hata genel kısıt', false, rap('h2', T0 + 2000), null, T0 + 2000);
  dene('hata 6 sn sonra', true, rap('h2', T0 + 6000), null, T0 + 6000);
  dene('hata damgasız', false, { 'kozmos/hata/h3': rap('x', T0 + 20000)['kozmos/hata/x'] }, null, T0 + 20000);
  dene('hata üstüne yazma', false, rap('h1', T0 + 30000), null, T0 + 30000);
  dene('hata başkası silemez', false, { 'kozmos/hata/h1': null }, A, T0 + 40000);
  dene('hata yönetici siler', true, { 'kozmos/hata/h1': null }, YON, T0 + 40000);
  dene('yönetici olmayan e-postalı hesap silemez', false, { 'kozmos/hata/h1': null }, { uid: 'u3', token: { email: 'x@example.com', email_verified: true } }, T0 + 40000);
  dene('yönetici listesine kimse yazamaz', false, { 'yoneticiler/u1': true }, A, T0 + 40000);
  // site geneli hata raporları (girişsiz REST, 3 sn genel sınır) ve yönetici silmeleri
  const srap = (id, now, ek = {}) => ({ ['site/hata/' + id]: { m: 'TypeError: x', p: '/kesif/pi.html', t: now, ...ek }, 'site/hataS': now });
  dene('site hata girişsiz', true, srap('a1', T0 + 60000), null, T0 + 60000);
  dene('site hata hız sınırı', false, srap('a2', T0 + 61000), null, T0 + 61000);
  dene('site hata 3 sn sonra', true, srap('a2', T0 + 63500), null, T0 + 63500);
  dene('site hata fazla alan', false, srap('a3', T0 + 70000, { z: 1 }), null, T0 + 70000);
  dene('site konsol kaydı', true, srap('a4', T0 + 74000, { k: 'c' }), null, T0 + 74000);
  dene('site kayıt türü uzun', false, srap('a5', T0 + 78000, { k: 'xx' }), null, T0 + 78000);
  dene('site hata üstüne yazma', false, srap('a1', T0 + 80000), null, T0 + 80000);
  dene('site hata başkası silemez', false, { 'site/hata/a1': null }, A, T0 + 90000);
  dene('site hata yönetici siler', true, { 'site/hata/a1': null }, YON, T0 + 90000);
  db.elo = { tavla: { u1: { r: 1500, o: 3, n: 'X', t: 1 } } };
  dene('elo başkası silemez', false, { 'elo/tavla/u1': null }, B, T0 + 90000);
  dene('elo yönetici siler', true, { 'elo/tavla/u1': null }, YON, T0 + 90000);
  dene('hata çok uzun', false, { ...rap('h9', T0 + 50000), 'kozmos/hata/h9': { m: 'x'.repeat(600), t: T0 + 50000, v: '1' } }, null, T0 + 50000);
  esit(yanlis, [], 'kural benzetimi');
});

/* ---------- açılış ---------- */
for (const [ad, ek, dil, metin] of [['bilgisayar, Türkçe', MASA, 'tr', 'Uçuşa başla'], ['telefon, İngilizce', TEL, 'en', 'Start flying']]) test('açılış: ' + ad, async () => {
  const pg = await sayfa(ek, { dil });
  dogru(await pg.evaluate(() => document.querySelector('#menu .kart').classList.contains('ilk')), 'ilk açılışta karşılama ekranı yok');
  esit(await pg.textContent('#mBasla'), metin, 'başla düğmesi');
  dogru(!(await pg.evaluate(() => document.getElementById('hataKutu'))), 'hata kutusu çıktı');
  await basla(pg); await pg.evaluate(() => { KOZ.SH.vx = KOZ.SH.vy = 0; });
  await pg.keyboard.down('w'); await bekle(pg, 900); await pg.keyboard.up('w');
  dogru(await pg.evaluate(() => Math.hypot(KOZ.SH.vx, KOZ.SH.vy)) > 5, 'gemi hareket etmedi');
  await kaydet(pg); await yenile(pg);
  dogru(!(await pg.evaluate(() => document.querySelector('#menu .kart').classList.contains('ilk'))), 'ikinci açılışta karşılama yine çıktı');
});

test('açılış hatası: ekranda kurtarma kutusu', async () => {
  const pg = await sayfa(TEL, { git: false });
  await pg.route(/kozmos\.html/, async r => { const y = await r.fetch(); r.fulfill({ response: y, body: (await y.text()).replace('<script>\n', '<script>\nthrow new Error("deneme çöküşü");\n') }); });
  await pg.goto(U()); await pg.waitForSelector('#hataKutu', { timeout: 15000 });
  const m = await pg.evaluate(() => document.getElementById('hataKutu').innerText);
  dogru(/deneme çöküşü/.test(m) && /Yeniden dene/.test(m) && /Yeni oyunla başla/.test(m), 'kutu içeriği eksik: ' + m);
  pg.hatalar = [];
});

/* ---------- pencereler ---------- */
for (const ek of [MASA, TEL]) test('pencereler: hepsi açılıp kapanıyor, taşma ve üst üste binme yok (' + ek.w + ')', async () => {
  const pg = await sayfa(ek); await basla(pg);
  await pg.evaluate(() => { dev.run('kilit ac'); KOZ.kredi = 500000; KOZ.can = 5000; KOZ.HIK.a = 15; });
  const sorun = [];
  const acKapat = async (ad, ac, kapat) => {
    try { await pg.evaluate(ac); } catch (e) { sorun.push(ad + ' açılamadı: ' + e.message.split('\n')[0]); return; }
    await bekle(pg, 300);
    const r = await pg.evaluate(() => {
      const v = [...document.querySelectorAll('.perde:not([hidden])')].sort((a, b) => (+getComputedStyle(a).zIndex || 0) - (+getComputedStyle(b).zIndex || 0)); if (!v.length) return null;
      const P = v[v.length - 1], ic = P.firstElementChild || P, R = ic.getBoundingClientRect();
      const nok = [[R.left + R.width / 2, R.top + Math.min(R.height / 2, 60)], [R.left + 20, R.top + 20], [R.right - 20, R.bottom - 20]];
      const ort = nok.map(([x, y]) => document.elementFromPoint(Math.min(innerWidth - 2, Math.max(1, x)), Math.min(innerHeight - 2, Math.max(1, y)))).filter(el => el && !P.contains(el)).map(el => el.id || el.className || el.tagName);
      return { id: P.id, ort, tasma: R.width > innerWidth + 2 || ic.scrollWidth > ic.clientWidth + 4 };
    });
    if (!r) { sorun.push(ad + ': pencere görünmedi'); return; }
    if (r.ort.length) sorun.push(ad + ' (' + r.id + ') üstünü kapatan: ' + [...new Set(r.ort)].join(','));
    if (r.tasma) sorun.push(ad + ' (' + r.id + ') yatay taşıyor');
    if (kapat) await pg.evaluate(kapat); else await pg.keyboard.press('Escape');
    await bekle(pg, 250);
    const kal = await pencereler(pg); if (kal.length) { sorun.push(ad + ': kapandıktan sonra açık kalan ' + kal.join(',')); await hepsiniKapat(pg); }
  };
  await acKapat('liman', () => KOZ.limanAc(KOZ.sistem(0, 0).gez[2]), () => document.getElementById('lmKalk').click());
  for (const s of ['ters', 'gemi', 'uret', 'ekip', 'elci', 'gorev', 'pazar']) { await pg.evaluate(s => { if (document.getElementById('liman').hidden) KOZ.limanAc(KOZ.sistem(0, 0).gez[2]); const b = document.querySelector('#lmSek [data-s="' + s + '"]'); if (b) b.click(); }, s); await bekle(pg, 120); }
  await pg.evaluate(() => { document.getElementById('lmKalk').click(); }); await bekle(pg, 200); await hepsiniKapat(pg);
  await acKapat('ambar', () => KOZ.ambarAc());
  for (const s of await pg.evaluate(() => { KOZ.ambarAc(); return [...document.querySelectorAll('#ambar [data-sek], #ambar [data-am]')].map(b => b.dataset.sek || b.dataset.am); })) { await pg.evaluate(s => KOZ.ambarAc(s), s); await bekle(pg, 80); }
  await hepsiniKapat(pg);
  await acKapat('banka', () => KOZ.bankaAc());
  await acKapat('borsa', () => KOZ.borsaAc());
  await acKapat('yıldız istasyonu', () => KOZ.istAc(0));
  await acKapat('kendi istasyon', () => { Object.assign(KOZ.KARGO, { metal: 99, elek: 99 }); KOZ.istnKur(KOZ.SH.x + 200, KOZ.SH.y); KOZ.istnAc(); });
  await acKapat('topluluk', () => KOZ.tpAc('soh'));
  await acKapat('pilot kartı', () => document.getElementById('profBtn').click());
  await acKapat('sezon', () => document.getElementById('sezCip').click());
  await acKapat('gemi tasarımı', () => KOZ.tasarimAc());
  await acKapat('hack', () => { KOZ.hackAc({ ad: 'Test', zor: 1, odul: () => '', ceza: () => '' }); document.querySelector('[data-hk=vaz]').click(); });
  await acKapat('tamir', () => { if (Object.keys(KOZ.MODUL)[0] == null) KOZ.MODUL.kalkan = 1; KOZ.tamirAc(Object.keys(KOZ.MODUL)[0]); });
  await acKapat('kalıntı bulmacası', () => KOZ.bulmacaAc(KOZ.sistem(0, 0).gez[3]));
  await acKapat('iniş', () => KOZ.inisAc(KOZ.sistem(0, 0).gez[2]), () => document.getElementById('inKalk').click());
  await acKapat('kendi koloni', () => { Object.assign(KOZ.KARGO, { metal: 99, makine: 99, enerji: 99, gida: 99, ilac: 99, su: 99, alasim: 9 }); for (let x = 0; x < 6 && !KOZ.KOL; x++) { const s = KOZ.sistem(x, 1); if (s) for (const p of s.gez) if (!p.kol && !KOZ.KOL) KOZ.kolKur(p); } KOZ.kolAc(); });
  await acKapat('bildirim geçmişi', () => KOZ.bilAc());
  await acKapat('menü', () => document.getElementById('ayarBtn').click());
  esit(sorun, [], 'pencere sorunları');
  await pg.evaluate(() => { KOZ.SH.vx = KOZ.SH.vy = 0; }); await pg.keyboard.down('w'); await bekle(pg, 800); await pg.keyboard.up('w');
  dogru(await pg.evaluate(() => Math.hypot(KOZ.SH.vx, KOZ.SH.vy)) > 5, 'pencere turundan sonra gemi takılı kaldı');
});

test('menü: 5 sekme dolu, Türkçe ve İngilizce', async () => {
  for (const dil of ['tr', 'en']) {
    const pg = await sayfa(TEL, { dil }); await basla(pg); await pg.click('#ayarBtn'); await bekle(pg, 250);
    for (const k of ['oyun', 'gor', 'kayit', 'top', 'def']) { await pg.click(`[data-ms=${k}]`); await bekle(pg, 120); dogru(await pg.evaluate(k => { const d = document.querySelector('.msp[data-p="' + k + '"]'); return !d.hidden && d.children.length > 0 && d.getBoundingClientRect().height > 20; }, k), dil + ' menü sekmesi boş: ' + k); }
    esit(await pg.evaluate(() => document.querySelector('#mSek [data-ms=gor] b').textContent), dil === 'tr' ? 'Görüntü' : 'Display', 'sekme adı');
  }
});

/* ---------- kayıt ---------- */
test('kayıt: gidiş-dönüş, sıfırlama, yedekler ve geri yükleme', async () => {
  const pg = await sayfa(TEL); await basla(pg);
  await pg.evaluate(() => { KOZ.kredi = 43210; for (let i = 0; i < 6; i++) KOZ.KESIF.add('s:8' + i + ',1'); }); await kaydet(pg); await yenile(pg);
  esit(await pg.evaluate(() => [KOZ.kredi, [...KOZ.KESIF].filter(x => x[0] === 's').length >= 6]), [43210, true], 'yeniden açılışta kayıt');
  esit(await pg.evaluate(() => JSON.parse(localStorage.getItem('kozmos-yedekler') || '[]').map(x => x.tur + ':' + x.oz.kr)), ['gun:43210'], 'günlük yedek');
  await basla(pg); await pg.evaluate(() => { KOZ.kredi = 99999; localStorage.setItem('kozmos-graf', '"dusuk"'); document.getElementById('ayarBtn').click(); }); await bekle(pg, 200);
  await pg.click('[data-ms=oyun]'); await pg.click('#mSifirla'); await bekle(pg, 150);
  await Promise.all([pg.waitForNavigation(), pg.click('#mSifirla')]); await pg.waitForFunction(() => window.KOZ);
  esit(await pg.evaluate(() => [KOZ.kredi, KOZ.KESIF.size, localStorage.getItem('kozmos-graf')]), [500, 0, '"dusuk"'], 'sıfırlama sonrası (ayarlar kalmalı)');
  esit(await pg.evaluate(() => JSON.parse(localStorage.getItem('kozmos-yedekler')).map(x => x.tur + ':' + x.oz.kr)), ['sifir:99999', 'gun:43210'], 'sıfırlama öncesi yedek');
  await pg.click('#ilkDiger'); await pg.click('[data-ms=kayit]'); await bekle(pg, 200);
  await pg.click('[data-yedek]'); await bekle(pg, 150); await Promise.all([pg.waitForNavigation(), pg.click('[data-yedek]')]); await pg.waitForFunction(() => window.KOZ);
  esit(await pg.evaluate(() => KOZ.kredi), 99999, 'geri yükleme sonrası kredi');
});

async function kayitTuru(pg) {
  return pg.evaluate(async () => {
    const z = ms => new Promise(r => setTimeout(r, ms)), t = id => { const e = document.getElementById(id); if (e) e.click(); };
    document.getElementById('mBasla').click(); await z(250); document.getElementById('diyalog').hidden = true;
    KOZ.ambarAc(); for (const b of document.querySelectorAll('#ambar button[data-sek], #ambar button[data-am]')) b.click(); t('amKapat');
    KOZ.limanAc(KOZ.sistem(0, 0).gez[2]); for (const b of document.querySelectorAll('#lmSek button')) b.click(); t('lmKalk');
    if (KOZ.KOL) { KOZ.kolAc(); t('kmKapat'); } if (KOZ.istn) { KOZ.istnAc(); t('isnKapat'); }
    t('profBtn'); t('prKapat'); t('sezCip'); t('szKapat'); KOZ.tasarimAc(); t('tsKapat'); t('ayarBtn'); await z(250);
    const bad = ['kredi', 'yakit', 'can'].filter(k => !Number.isFinite(KOZ[k])); if (!Number.isFinite(KOZ.SH.x) || !Number.isFinite(KOZ.SH.y)) bad.push('konum'); return bad;
  });
}
test('bozuk kayıt: her alan bozulsa da oyun açılıyor', async () => {
  const pg = await sayfa({ w: 900, h: 600 }); await basla(pg);
  await pg.evaluate(() => { dev.run('kilit ac'); KOZ.kredi = 90000; Object.assign(KOZ.KARGO, { metal: 30, elek: 10, gida: 12, su: 12, alasim: 6 }); KOZ.istnKur(KOZ.SH.x + 300, KOZ.SH.y); for (let x = 0; x < 6 && !KOZ.KOL; x++) { const s = KOZ.sistem(x, 1); if (s) for (const p of s.gez) if (!p.kol && !KOZ.KOL) KOZ.kolKur(p); } KOZ.sezXp(300); KOZ.limanAc(KOZ.sistem(0, 0).gez[2]); document.getElementById('lmKalk').click(); });
  await bekle(pg, 3500); await kaydet(pg);
  const temiz = await pg.evaluate(() => JSON.parse(localStorage.getItem('kozmos-kayit')));
  const genel = [null, 'x', 7, -1e12, [], {}, { a: 'b' }, [null, 'q']], ozel = { kargo: { zzz: 5, metal: 'x' }, yuk: { kargo: 99, tank: 'q' }, gorev: [null, { tip: 'zz' }], ekip: [null, { rol: 'zz' }], tak: ['yok', null], esk: [{ t: 'yok' }], kol: { z: [0, 0, 99], bina: null }, istn: { x: 1, y: 2 }, kiy: { kask: 'zz' }, guc: [6, 0, 0], mods: { kasif: 5 }, yer: { kasif: 'abc' }, rota: [{ x: 1 }], gun: { L: 'x', H: { k: 'zz' }, seri: 'a' }, prs: 99, evb: { hk: 5, b: 'x' }, frk: { a: 'b' }, acl: [null, 5] };
  const sorun = [], anahtarlar = Object.keys(temiz);
  dogru(anahtarlar.length > 50, 'kayıtta beklenenden az alan var: ' + anahtarlar.length);
  const dene = async (k, v) => {
    await pg.evaluate(k => { window.__seriYukleniyor = true; localStorage.setItem('kozmos-kayit', k); localStorage.removeItem('kozmos-yedekler'); }, JSON.stringify(Object.assign({}, temiz, { [k]: v })));
    const t1 = Date.now(); pg.hatalar = []; await pg.reload({ waitUntil: 'domcontentloaded' });
    let bad; try { await pg.waitForFunction(() => window.KOZ, null, { timeout: 8000 }); bad = await kayitTuru(pg); } catch (e) { bad = ['açılmadı: ' + e.message.split('\n')[0].slice(0, 100)]; }
    if (process.env.KOZ_AYRINTI) console.log('   ', k, JSON.stringify(v).slice(0, 30), ((Date.now() - t1) / 1000).toFixed(1) + ' sn', bad.join(',').slice(0, 120));
    if (pg.hatalar.length || bad.length) sorun.push(k + '=' + JSON.stringify(v) + ' → ' + [...new Set(pg.hatalar)].concat(bad).join(' ; ').slice(0, 200));
  };
  let i = 0; for (const k of anahtarlar) { await dene(k, genel[i % genel.length]); await dene(k, genel[(i + 3) % genel.length]); i++; }
  for (const [k, v] of Object.entries(ozel)) await dene(k, v);
  pg.hatalar = []; esit(sorun.slice(0, 8), [], 'bozuk kayıtla sorun çıkan alanlar');
});

/* ---------- oyun sistemleri ---------- */
test('kademeli açılma: kilitli sekme uyarır, sistem keşfedince açılır', async () => {
  const pg = await sayfa(TEL); await basla(pg);
  esit(await pg.evaluate(() => KOZ.ACL.size), 0, 'başta açık özellik');
  await pg.evaluate(() => KOZ.limanAc(KOZ.sistem(0, 0).gez[2])); await bekle(pg, 300); await pg.evaluate(() => { document.getElementById('diyalog').hidden = true; document.querySelector('#lmSek [data-s=uret]').click(); }); await bekle(pg, 200);
  dogru(/kilitli/.test(await pg.evaluate(() => document.getElementById('duyuru').textContent)), 'kilit uyarısı çıkmadı');
  await pg.evaluate(() => { document.getElementById('lmKalk').click(); for (let i = 1; i <= 6; i++) KOZ.KESIF.add('s:9' + i + ',0'); });
  await pg.waitForFunction(() => KOZ.ACL.has('uret') && KOZ.ACL.has('maden') && !KOZ.ACL.has('hack'), null, { timeout: 8000 });
});

test('derinlik: kontrat zinciri, kırılgan/süreli işler, defter, koloni isteği, albüm, zorluk', async () => {
  const pg = await sayfa(TEL); await basla(pg);
  const r = await pg.evaluate(async () => {
    const o = {}, S = ms => new Promise(r => setTimeout(r, ms)); document.querySelectorAll('.perde').forEach(p => p.hidden = true);
    const p = KOZ.evGezegen(); KOZ.ST.gorev = 20; KOZ.kredi = 100000; const tek = KOZ.gorevTeklif(p), G = KOZ.GOREV();
    o.seckin = tek.some(g => g.tip === 'seckin'); for (const g of tek.filter(g => g.sag != null)) { if (g.sure) g.son = Date.now() + 60000; G.push(g); }
    KOZ.hasar(10); o.sag = G.filter(g => g.sag != null).every(g => g.sag < 100);
    for (const g of G) if (g.son) g.son = Date.now() - 1; KOZ.gorevZaman(); o.sureBitti = !KOZ.GOREV().some(g => g.son);
    KOZ.limanAc(p); await S(800); document.querySelector('#lmSek button[data-s="gorev"]').click(); await S(80); const kb = document.querySelector('[data-kon]'); if (kb) kb.click();
    const kg = KOZ.GOREV().find(g => g.tip === 'kontrat'); o.kontrat = !!kg; const k0 = KOZ.kredi;
    for (let i = 0; kg && i < 10 && KOZ.GOREV().includes(kg); i++) { const a = kg.adim[kg.a]; if (a.t === 'kesif') KOZ.kontratKesif(a.h); else { if (a.t === 'getir') KOZ.KARGO[a.m] = (KOZ.KARGO[a.m] || 0) + a.n; const s2 = KOZ.sistem(a.hs[0], a.hs[1]); KOZ.kontratLiman(s2.gez[a.hs[2]], true); } await S(1300); }
    o.kontratBitti = kg && !KOZ.GOREV().includes(kg) && KOZ.kredi - k0 >= kg.odul;
    document.querySelector('#lmSek button[data-s="pazar"]').click(); await S(80); document.querySelector('[data-al]').click(); o.defter = (KOZ.ST.tic || []).length === 1 && /Ticaret defteri|Trade log/.test(document.getElementById('liman').innerText);
    document.getElementById('lmKalk').click(); await S(150);
    const kk = { id: 'x', hs: [0, 0, 0], koloni: { ad: 'D', t0: Date.now(), vt: Date.now(), iT: Date.now() - 1 } }; KOZ.KARAKOL().push(kk); KOZ.kolIstekAdim(); const I = kk.koloni.ist; o.istek = !!I; if (I) { KOZ.KARGO[I.m] = I.n; KOZ.kolIstekVer(kk); o.mut = kk.koloni.mut === 80 && !kk.koloni.ist; } KOZ.KARAKOL().pop();
    const kr = KOZ.kredi; for (let i = 0; i < 3; i++) KOZ.albumEkle('buz', i); o.albumOdul = KOZ.kredi - kr >= 1500;
    o.hafta = KOZ.prkListe().some(P => P.haf); KOZ.ST.zor = 'rahat'; const c0 = KOZ.can; KOZ.hasar(10); o.rahat = c0 - KOZ.can < 9; KOZ.ST.zor = undefined;
    return o;
  });
  for (const [k, v] of Object.entries(r)) dogru(v === true, 'derinlik: ' + k + ' = ' + v);
});

test('genişleme: hisse, kart masası, gözlemevi, korsan üssü, nötron yıldızı, refakat, portre', async () => {
  const pg = await sayfa(TEL); await basla(pg);
  const r = await pg.evaluate(async () => {
    const o = {}, S = ms => new Promise(r => setTimeout(r, ms)); document.querySelectorAll('.perde').forEach(p => p.hidden = true);
    const p = KOZ.evGezegen(); KOZ.kredi = 60000; for (const k of ['borsa', 'bar', 'gozlem']) KOZ.ACL.add(k);
    KOZ.hisIslem(1, 10); o.hisse = KOZ.ST.his[1] === 10 && KOZ.kredi < 60000; KOZ.hisIslem(1, -100); o.hisseSat = !KOZ.ST.his[1];
    KOZ.limanAc(p); await S(800);
    document.querySelector('#lmSek button[data-s="bar"]').click(); await S(60); document.querySelector('[data-km="y:50"]').click(); await S(30);
    for (let i = 0; i < 6 && !KOZ.KM.bitti; i++) { document.querySelector('[data-km="dur"]').click(); await S(20); } o.kart = ['kaz', 'kay', 'ber'].includes(KOZ.KM.bitti);
    document.querySelector('#lmSek button[data-s="gozlem"]').click(); await S(60); document.querySelector('[data-gz="bas"]').click(); KOZ.GZ.durum = 'oyna'; for (const i of KOZ.GZ.sira) KOZ.gzDokun(i); o.gozlem = KOZ.GZ.durum === 'ok' && (KOZ.ST.gzl || []).length > 0;
    document.querySelector('#lmSek button[data-s="borsa"]').click(); await S(60); o.borsaSekme = !!document.querySelector('[data-his]');
    document.getElementById('lmKalk').click(); await S(300);
    let us = null, nt = null; for (let y = -30; y < 30 && !(us && nt); y++) for (let x = -30; x < 30; x++) { if (!us) us = KOZ.kusBul(x, y); const c = KOZ.ozelCisim(x, y); if (!nt && c && c.tip === 'notron') nt = c; }
    KOZ.SH.x = nt.x + 1100; KOZ.SH.y = nt.y; KOZ.SH.vx = KOZ.SH.vy = 0; await S(1200); o.notron = KOZ.KOD.has('y:notron');
    KOZ.SH.x = us.x + 5000; KOZ.SH.y = us.y; KOZ.SH.vx = KOZ.SH.vy = 0; await S(1200); const k = KOZ.KORS.find(k => k.kus); o.us = !!k;
    if (k) { const kr = KOZ.kredi; KOZ.korsanOldu(k, KOZ.KORS.indexOf(k)); o.usOdul = KOZ.kredi - kr >= 3000 && (KOZ.ST.kusSay || 0) === 1; }
    const kols = KOZ.koloniBul(p.s.t.sx, p.s.t.sy, 5).filter(q => q !== p), q = kols[0]; const g = { id: 'rfT', k: p.id, tip: 'refakat', h: q.id, hs: [q.s.t.sx, q.s.t.sy, q.i], ad: 'X', sis: '', yuk: 0, kisi: 0, odul: 1000 };
    KOZ.GOREV().push(g); KOZ.KORS.length = 0; KOZ.SH.x = 0; KOZ.SH.y = 0; KOZ.refBaslat(g); KOZ.SH.x = g.x + 200; KOZ.SH.y = g.y; KOZ.SH.vx = KOZ.SH.vy = 0; const x0 = g.x; await S(1500); o.refakat = Math.abs(g.x - x0) > 20 && g.can > 0;
    KOZ.ST.av = '312021'; o.portre = /^<img/.test(KOZ.avImg(KOZ.ST.av, 20));
    return o;
  });
  for (const [k, v] of Object.entries(r)) dogru(v === true, 'genişleme: ' + k + ' = ' + v);
});

test('büyük görünüm: ikona ve resme tıklayınca büyüğü ve bilgisi açılır, düğme içindeki ikon açmaz', async () => {
  const pg = await sayfa(TEL); await basla(pg);
  const r = await pg.evaluate(async () => {
    const o = {}, S = ms => new Promise(r => setTimeout(r, ms)), P = () => document.getElementById('bykP');
    document.querySelectorAll('.perde').forEach(p => p.hidden = true);
    const d = document.createElement('div'); d.className = 'perde'; d.innerHTML = '<div class="kart"><div id="tSat">🪴 sera</div><button id="tDg" type="button">🪴 kur</button><img id="tPor" src="kozmos/portre/vel.webp" width="60"><img id="tKart" src="kozmos/kart/e-ejder-k.webp" width="52"></div>'; document.body.appendChild(d);
    for (let i = 0; i < 40 && !d.querySelector('#tSat .ik'); i++) await S(100);
    const ik = d.querySelector('#tSat .ik'); o.ikonVar = !!ik; if (!ik) return o;
    ik.click(); o.ikonAcar = !!P() && !P().hidden; o.ikonBilgi = /Sera|Greenhouse/.test(P().innerText);
    dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); o.escKapatir = P().hidden;
    d.querySelector('#tDg .ik').click(); o.dugmeAcmaz = P().hidden;
    d.querySelector('#tPor').click(); o.portreAcar = !P().hidden && /Vel/.test(P().innerText); P().hidden = true;
    d.querySelector('#tKart').click(); o.gizliKartAcmaz = P().hidden;
    d.remove(); return o;
  });
  for (const [k, v] of Object.entries(r)) dogru(v === true, 'büyük görünüm: ' + k + ' = ' + v);
});

test('gemi ve gezegen resimleri: Gemiler sekmesinde ve liman başlığında, tıklayınca büyük görünüm', async () => {
  const pg = await sayfa(TEL); await basla(pg);
  const r = await pg.evaluate(async () => {
    const o = {}, S = ms => new Promise(r => setTimeout(r, ms)), P = () => document.getElementById('bykP');
    document.querySelectorAll('.perde').forEach(p => p.hidden = true); await S(1500);
    KOZ.limanAc(KOZ.sistem(0, 0).gez[2]); await S(400); document.getElementById('diyalog').hidden = true;
    const gz = document.querySelector('#lmUst img.gzRes'); o.gezegenVar = !!gz; if (!gz) return o;
    gz.click(); o.gezegenAcar = !!P() && !P().hidden && /gezegen|planet/i.test(P().innerText); if (P()) P().hidden = true;
    document.querySelector('#lmSek [data-s="gemi"]').click(); await S(200);
    const gm = [...document.querySelectorAll('#lmIc img.gmRes')]; o.gemiResimleri = gm.length >= 4;
    await S(800); o.gemiYuklendi = gm.every(i => i.complete && i.naturalWidth > 0);
    gm[0].click(); o.gemiAcar = !P().hidden && /Hız|Speed/.test(P().innerText) && /gemi\/kasif/.test(document.getElementById('bykImg').src); P().hidden = true;
    document.getElementById('lmKalk').click(); return o;
  });
  for (const [k, v] of Object.entries(r)) dogru(v === true, 'gemi/gezegen resmi: ' + k + ' = ' + v);
});

test('istasyon: kur, modüller, enerji, üretim, büyütme, hangar yanaşma, ikinci istasyon, mekik hattı', async () => {
  const pg = await sayfa(TEL); await basla(pg);
  const r = await pg.evaluate(async () => {
    const o = {}, S = ms => new Promise(r => setTimeout(r, ms)), tik = sel => { const b = document.querySelector(sel); if (b && !b.disabled) { b.click(); return true; } return false; };
    document.querySelectorAll('.perde').forEach(p => p.hidden = true); KOZ.ACL.add('istn'); KOZ.kredi = 2000000; Object.assign(KOZ.KARGO, { metal: 200, elek: 80, parca: 40, islemci: 20 });
    KOZ.SH.x += 9000; KOZ.SH.y += 9000; KOZ.SH.vx = KOZ.SH.vy = 0; await S(300);
    o.kurDugmesi = [...document.querySelectorAll('#gp button')].some(b => b.dataset.g === 'istkur');
    KOZ.istnKur(KOZ.SH.x + 600, KOZ.SH.y); const I = KOZ.istnObj; o.kuruldu = !!I; await S(300);
    o.yanasDugmesi = [...document.querySelectorAll('#gp button')].some(b => b.dataset.g === 'istn');
    KOZ.istnAc(I); for (const k of ['hangar', 'maden', 'rafineri', 'gunes']) tik(`[data-isnm="${k}"]`); o.yuvaSiniri = !tik('[data-isnm="sera"]');
    o.buyut = tik('[data-isv]') && tik('[data-isv]') && I.sv === 3; tik('[data-isnm="sera"]'); tik('[data-isnm="fabrika"]');
    I.depo = { cevher: 20, su: 10 }; I.son = Date.now() - 3 * 3.6e6; const oz = KOZ.istnIsle(I); o.uretim = !!oz && (I.depo.metal || 0) > 0 && (I.depo.gida || 0) > 0;
    document.getElementById('isnKapat').click(); KOZ.SH.x += 4 * 14000; await S(100); KOZ.istnKur(KOZ.SH.x + 600, KOZ.SH.y); o.ikinci = KOZ.istListe().length === 2;
    KOZ.SH.x = I.x + 400; KOZ.SH.y = I.y; KOZ.istYanas(I); await S(1700); o.hangarYanasma = !document.getElementById('istnP').hidden;
    tik('[data-iss="ag"]'); await S(20); tik('[data-imm="metal"]'); I.depo.metal = 40; I.son = Date.now() - 3.6e6; KOZ.istnIsle(I); o.mekik = (KOZ.istListe()[1].depo.metal || 0) > 0;
    for (const k of ['rafineri', 'maden', 'sera', 'fabrika', 'lab', 'gunes', 'savunma', 'iskele']) I.mod[k] = Math.max(1, I.mod[k]); I.mod.yasam = 0; KOZ.istnAc(I); await S(30);
    o.yasamYuvaDoluykenKurulur = !!document.querySelector('[data-isnm="yasam"]') && !document.querySelector('[data-isnm="yasam"]').disabled;
    const k1 = KOZ.kredi; tik('[data-isok="sera"]'); await S(60); tik('[data-dys="0"]'); await S(60); o.sokIade = I.mod.sera === 0 && KOZ.kredi > k1;
    document.getElementById('isnKapat').click(); return o;
  });
  for (const [k, v] of Object.entries(r)) dogru(v === true, 'istasyon: ' + k + ' = ' + v);
});

test('takvim: giriş ödülü, ayın meydan okuması, aylık rozet, yıl karnesi, takvim penceresi', async () => {
  const pg = await sayfa(TEL); await basla(pg);
  const r = await pg.evaluate(async () => {
    const o = {}, S = ms => new Promise(r => setTimeout(r, ms)), ST = KOZ.ST;
    document.querySelectorAll('.perde').forEach(p => p.hidden = true);
    delete ST.giris; const k0 = KOZ.kredi, g1 = KOZ.girisAl(); o.girisVerdi = !!g1 && g1.n === 1 && KOZ.kredi > k0; o.ayniGunTekrarYok = KOZ.girisAl() === null;
    ST.giris.son = '2000-01-01'; const g2 = KOZ.girisAl(); o.ertesiGun = !!g2 && g2.n === 2;
    ST.giris.n = 6; ST.giris.son = '2000-01-01'; const g7 = KOZ.girisAl(); o.yedinciGun = !!g7 && g7.n === 7 && g7.od >= 6000; ST.giris.son = '2000-01-01'; o.haftaDolu = KOZ.girisAl() === null;
    delete ST.am; const A = KOZ.ayYenile(); o.besHedef = A.L.length === 5 && new Set(A.L.map(x => x.k)).size === 5;
    const k1 = KOZ.kredi; for (const x of A.L) x.b -= x.n; KOZ.ayKontrol(); o.ayTamam = A.tam === 1 && A.L.every(x => x.ok) && KOZ.kredi > k1 && KOZ.KOZM.unvan.includes('ayin');
    ST.roz = []; KOZ.rozKontrol(); o.rozet = ST.roz.length === 1;
    const id = ST.roz[0], y = id.slice(0, 4); ST.roz = Array.from({ length: 12 }, (_, i) => y + '-' + String(i + 1).padStart(2, '0')).filter(x => x !== id); ST.rozY = {};
    KOZ.rozKontrol(); o.yilinPilotu = ST.roz.length === 12 && KOZ.KOZM.unvan.includes('yilin') && KOZ.KOZM.iz.includes('yil');
    KOZ.yilYenile(); const O = KOZ.yilOzet(); o.karneSayilar = ['s', 'kz', 'go', 'seri', 'roz'].every(k => Number.isFinite(O[k]));
    const c = KOZ.karneCiz(); o.karneTuval = c.width === 1200 && c.toDataURL().length > 5000;
    document.getElementById('takBtn').click(); await S(80); const P = document.getElementById('takvimP'); o.takvimAcik = !!P && !P.hidden;
    const t = P ? P.textContent : ''; o.dortBolum = ['Bugün', 'Bu hafta', 'bu ay', 'bu yıl', 'Ayın meydan okuması', 'Giriş takvimi', 'Yıl karnem'].every(w => t.includes(w));
    document.querySelector('[data-tk="karne"]').click(); await S(80); o.karnePencere = !document.getElementById('karneP').hidden && document.getElementById('karneImg').src.startsWith('data:image');
    document.getElementById('karneKapat').click(); return o;
  });
  for (const [k, v] of Object.entries(r)) dogru(v === true, 'takvim: ' + k + ' = ' + v);
});

test('keşif: gezegen özellikleri, derin uzay, uygarlık, türler, efsaneviler, garip olaylar, tarama', async () => {
  const pg = await sayfa(TEL); await basla(pg);
  const r = await pg.evaluate(async () => {
    const o = {}, S = ms => new Promise(r => setTimeout(r, ms)), ST = KOZ.ST, kapat = () => { document.querySelectorAll('.perde').forEach(p => p.hidden = true); const d = document.getElementById('diyalog'); if (d) d.hidden = true; };
    kapat(); o.sayilar = Object.keys(KOZ.OZL).length === 25 && Object.keys(KOZ.DCT).length === 20 && Object.keys(KOZ.ARK).length === 6 && Object.keys(KOZ.EFS).length === 12 && Object.keys(KOZ.GAR).length === 30 && Object.keys(KOZ.GTUR).length === 7;
    let p = null; for (let j = -30; j < 30 && !p; j++) for (let i = -30; i < 30 && !p; i++) { const s = KOZ.sistem(i, j); if (s) p = s.gez.find(q => KOZ.gezOzl(q).length); }
    o.ozellikliGezegen = !!p; const L1 = KOZ.gezOzl(p); p._oz = null; o.belirlenimci = JSON.stringify(KOZ.gezOzl(p)) === JSON.stringify(L1);
    const k0 = KOZ.kredi; KOZ.ozlBul(p); o.ozellikKodeks = L1.every(k => KOZ.KOD.has('o:' + k)) && KOZ.kredi > k0;
    let d = null; for (let j = -80; j < 80 && !d; j++) for (let i = -80; i < 80 && !d; i++) d = KOZ.dcBul(i, j); o.derinUzayVar = !!d; KOZ.dcKesif(d); o.derinUzayKodeks = KOZ.KOD.has('d:' + d.tip) && ST.dcK.includes(d.id);
    kapat(); const civ = KOZ.arkBolge(3, 3); for (let i = 0; i < 8; i++) { KOZ.arkParca(3, 3, 't'); await S(450); kapat(); } o.uygarlikTamam = ST.ark[civ] === 8 && KOZ.KOD.has('u:' + civ);
    const B = KOZ.turUret(p, 1); o.yeniTur = !!B && ST.turN >= 1 && KOZ.turUret(p, 1) === null;
    p._oz = ['kalp']; const mr = Math.random; Math.random = () => 0.01; const ef = KOZ.efsDene(p, 'test'); Math.random = mr; p._oz = null; o.efsanevi = ef === 'cicek' && ST.efs.includes('cicek'); kapat();
    o.garip = KOZ.garipBaslat('meteor'); await S(50); const bt = [...document.querySelectorAll('#diyalog button')].find(b => /Peşine|Chase/.test(b.textContent)); if (bt) bt.click(); await S(50);
    const A = KOZ.garipHedef(); o.garipHedef = !!A; if (A) { const k1 = KOZ.kredi; KOZ.SH.x = A.x; KOZ.SH.y = A.y; KOZ.SH.vx = KOZ.SH.vy = 0; await S(600); o.garipVaris = !KOZ.garipHedef() && KOZ.kredi > k1; } kapat();
    const k2 = KOZ.kredi; KOZ.taraBitti(p, 2); KOZ.taraBitti(p, 3); o.tarama = KOZ.kredi > k2 && ST.taraN >= 2;
    const h = KOZ.kodeksYaz(); o.kodeksHtml = h.includes('Keşif koleksiyonu') || h.includes('Discovery collection'); o.kesBtn = !!document.getElementById('kesBtn');
    kapat(); return o;
  });
  for (const [k, v] of Object.entries(r)) dogru(v === true, 'keşif: ' + k + ' = ' + v);
});

test('mobil: paneller çekmece gibi okla gizlenir ve geri gelir', async () => {
  const pg = await sayfa(TEL); await basla(pg);
  const r = await pg.evaluate(async () => {
    const S = ms => new Promise(r => setTimeout(r, ms)); document.querySelectorAll('.perde').forEach(p => p.hidden = true); await S(400);
    const bg = document.querySelector('[data-cek="gosterge"]'), bm = document.querySelector('[data-cek="mini"]'), o = { oklarVar: !!bg && !bg.hidden && !!bm && !bm.hidden };
    bg.click(); bm.click(); await S(400); const g = document.getElementById('gosterge').getBoundingClientRect(), m = document.getElementById('mini').getBoundingClientRect();
    o.kapandi = g.right <= 2 && m.left >= innerWidth - 2; o.okKenarda = parseFloat(bg.style.left) === 0 && !bg.hidden; o.kalici = localStorage.getItem('kozmos-cek-gosterge') === '1';
    bg.click(); bm.click(); await S(400); o.acildi = document.getElementById('gosterge').getBoundingClientRect().left >= 0 && !document.getElementById('mini').classList.contains('cekKapali'); return o;
  });
  for (const [k, v] of Object.entries(r)) dogru(v === true, 'çekmece: ' + k + ' = ' + v);
});

test('günlük görev: tamamlanınca ödül veriyor', async () => {
  const pg = await sayfa(TEL); await basla(pg);
  await pg.waitForFunction(() => KOZ.GUN.L.length === 3 && KOZ.GUN.H, null, { timeout: 8000 });
  const k0 = await pg.evaluate(() => KOZ.kredi);
  await pg.evaluate(() => { const x = KOZ.GUN.L[0], S = KOZ.ST, m = { korsan: 'korsan', gorev: 'gorev', yanas: 'yanas', hurda: 'hurda', ast: 'astKir', uret: 'uret', yaris: 'yaris' }[x.k]; if (m) S[m] = (S[m] || 0) + x.n; else if (x.k === 'kesif') for (let i = 0; i < x.n; i++) KOZ.KESIF.add('s:7' + i + ',7'); else if (x.k === 'gez') for (let i = 0; i < x.n; i++) KOZ.KESIF.add('p:7,7:' + i); else if (x.k === 'ticaret') { S.gk = S.gk || {}; S.gk.ticaret = (S.gk.ticaret || 0) + x.n; } KOZ.gunKontrol(); });
  dogru(await pg.evaluate(() => KOZ.GUN.L[0].ok) === 1 && (await pg.evaluate(() => KOZ.kredi)) - k0 >= 600, 'günlük görev ödülü gelmedi');
});

test('bildirimler: aynısı birleşiyor, N geçmişi açıyor', async () => {
  const pg = await sayfa(MASA); await basla(pg); await pg.evaluate(() => { document.getElementById('duyuru').innerHTML = ''; for (let i = 0; i < 4; i++) KOZ.duyur('🪨 +2 metal', ''); KOZ.duyur('⚠ Korsan!', 'uyari'); });
  dogru(/×4/.test(await pg.evaluate(() => document.getElementById('duyuru').textContent)), 'bildirimler birleşmedi');
  await pg.keyboard.press('n'); await bekle(pg, 250); esit(await pencereler(pg), ['bilPen'], 'N tuşu'); await pg.keyboard.press('Escape'); await bekle(pg, 200); esit(await pencereler(pg), [], 'Esc');
});

test('bildirimler: aynı anda en çok 2 görünür, gerisi sıraya girer, uyarı beklemez', async () => {
  const pg = await sayfa(MASA); await basla(pg);
  const r = await pg.evaluate(async () => {
    const S = ms => new Promise(r => setTimeout(r, ms)), k = document.getElementById('duyuru'), gor = () => [...k.children].filter(x => !x.classList.contains('git')).length;
    k.innerHTML = ''; await S(50); for (let i = 0; i < 5; i++) KOZ.duyur('test ' + i, 'kesif');
    const o = { ikiGorunur: gor() === 2 }; KOZ.duyur('⚠ test uyarı', 'uyari'); await S(50); o.uyariHemen = /test uyarı/.test(k.textContent) && gor() === 2;
    let enCok = 0, goruldu = ''; const mo = new MutationObserver(() => { enCok = Math.max(enCok, gor()); goruldu += k.textContent; }); mo.observe(k, { childList: true });
    for (let t = 0; t < 30 && !/test 4/.test(goruldu); t++) await S(500); mo.disconnect(); o.sirayaGirenGeldi = /test 2/.test(goruldu) && /test 4/.test(goruldu); o.hepEnCok2 = enCok <= 2; return o;
  });
  for (const [k, v] of Object.entries(r)) dogru(v === true, 'bildirim sırası: ' + k + ' = ' + v);
});

test('ilk adımlar turu: paneller kapalı başlar, adımlar sırayla ilerler, paneller açılır', async () => {
  for (const ek of [TEL, MASA]) {
    const pg = await sayfa(ek, { tur: true }); await basla(pg);
    const r = await pg.evaluate(async () => {
      const S = ms => new Promise(r => setTimeout(r, ms)), $ = id => document.getElementById(id), tur = $('tur'), adim = () => tur.querySelector('.turB').textContent;
      document.querySelectorAll('.perde').forEach(p => p.hidden = true); await S(500);
      const o = { kapaliBasladi: $('gosterge').classList.contains('cekKapali') && $('mini').classList.contains('cekKapali'), turGorunur: !tur.hidden && /^1\//.test(adim()), rehberGizli: $('rehber').hidden };
      KOZ.SH.x += 0; for (let i = 0; i < 40 && /^1\//.test(adim()); i++) { dispatchEvent(new KeyboardEvent('keydown', { key: 'w' })); await S(150); } dispatchEvent(new KeyboardEvent('keyup', { key: 'w' }));
      o.ucusGecti = /^2\//.test(adim());
      KOZ.zoom = 1.3; await S(400); o.zoomGecti = /^3\//.test(adim()) && document.querySelector('[data-cek="gosterge"]').classList.contains('turHalka');
      document.querySelector('[data-cek="gosterge"]').click(); await S(500); o.gostergeAcildi = /^4\//.test(adim()) && !$('gosterge').classList.contains('cekKapali');
      document.querySelector('[data-cek="mini"]').click(); await S(500); o.bitti = tur.hidden && !$('mini').classList.contains('cekKapali') && localStorage.getItem('kozmos-tur') === '4';
      return o;
    });
    for (const [k, v] of Object.entries(r)) dogru(v === true, ek.w + ' tur: ' + k + ' = ' + v);
    await yenile(pg); await basla(pg); await bekle(pg, 500);
    dogru(await pg.evaluate(() => document.getElementById('tur').hidden && !document.getElementById('gosterge').classList.contains('cekKapali')), 'tur yeniden açılışta tekrar çıktı');
    const pg2 = await sayfa(ek, { tur: true }); await basla(pg2); await bekle(pg2, 500);
    const atla = await pg2.evaluate(async () => { document.querySelectorAll('.perde').forEach(p => p.hidden = true); await new Promise(r => setTimeout(r, 400)); document.querySelector('#tur .turAtla').click(); await new Promise(r => setTimeout(r, 500)); return document.getElementById('tur').hidden && !document.getElementById('mini').classList.contains('cekKapali') && !document.getElementById('gosterge').classList.contains('cekKapali'); });
    dogru(atla, ek.w + ' turu geçince paneller açılmadı');
    if (ek === MASA) {
      await Promise.all([pg2.waitForNavigation(), pg2.evaluate(() => KOZ.oyunSifirla())]);
      await pg2.waitForFunction(() => window.KOZ && document.getElementById('mBasla'), null, { timeout: 30000 }); await basla(pg2);
      const yeni = await pg2.evaluate(async () => { document.querySelectorAll('.perde').forEach(p => p.hidden = true); await new Promise(r => setTimeout(r, 500)); return !document.getElementById('tur').hidden && document.getElementById('gosterge').classList.contains('cekKapali'); });
      dogru(yeni, 'baştan başlayınca tur ve kapalı paneller gelmedi');
    }
  }
});

test('bildirimler: telefonda panellerin üstüne binmiyor, dokunuş alttaki düğmeye geçiyor', async () => {
  const pg = await sayfa(TEL); await basla(pg);
  const r = await pg.evaluate(async () => {
    const S = ms => new Promise(r => setTimeout(r, ms)), $ = id => document.getElementById(id), k = $('duyuru');
    document.querySelectorAll('.perde').forEach(p => p.hidden = true); KOZ.REH.kapali = false; KOZ.REH.kucuk = false; KOZ.rehYaz(); k.innerHTML = ''; await S(300);
    KOZ.duyur('Test bildirimi bir', 'kesif'); KOZ.duyur('Test bildirimi iki', 'koloni'); await S(700);
    const rr = $('rehber').getBoundingClientRect(), o = { rehberGorunur: !$('rehber').hidden && rr.height > 10 };
    o.binmiyor = [...k.children].every(d => { const q = d.getBoundingClientRect(); return q.bottom <= rr.top || q.top >= rr.bottom || q.right <= rr.left || q.left >= rr.right; });
    const b = $('rehber').querySelector('[data-rh="git"]'), br = b.getBoundingClientRect(); k.style.top = (br.top - 4) + 'px'; const x = br.left + br.width / 2, y = br.top + br.height / 2;
    const ust = document.elementFromPoint(x, y); o.bildirimUstte = !!ust && k.contains(ust); o.gecti = KOZ.dyAlttaki(x, y) === b; return o;
  });
  for (const [k, v] of Object.entries(r)) dogru(v === true, 'bildirim/panel: ' + k + ' = ' + v);
});

test('kamera: yeni varsayılan 0.8, kayıttaki seçilmiş yakınlık korunur', async () => {
  const pg = await sayfa(MASA); await basla(pg);
  await bekle(pg, 1500); const z = await pg.evaluate(() => KOZ.cam.z); dogru(z > 0.7 && z < 0.85, 'kamera varsayılanı 0.8 değil: ' + z);
  const pg2 = await sayfa(MASA, { once: () => { if (!sessionStorage.getItem('k')) { sessionStorage.setItem('k', 1); localStorage.setItem('kozmos-kayit', JSON.stringify({ v: 1, zu: 1.5 })); } } }); await basla(pg2); await bekle(pg2, 1500);
  const z2 = await pg2.evaluate(() => KOZ.cam.z); dogru(z2 > 1.3, 'kayıtlı yakınlık korunmadı: ' + z2);
});

test('oyun kolu ve titreşim', async () => {
  const pg = await sayfa(MASA, { once: () => { window.__pad = null; window.__tit = []; navigator.getGamepads = () => window.__pad ? [window.__pad] : []; navigator.vibrate = ms => { window.__tit.push(ms); return true; }; } });
  const pad = (ax, bt = []) => pg.evaluate(([ax, bt]) => { window.__pad = { connected: true, mapping: 'standard', axes: [ax[0], ax[1], 0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: bt.includes(i), value: bt.includes(i) ? 1 : 0 })) }; }, [ax, bt]);
  await pad([0, 0], [0]); await pg.waitForFunction(() => document.getElementById('menu').hidden, null, { timeout: 5000 }); await pad([0, 0]); await bekle(pg, 300);
  await pg.evaluate(() => { document.getElementById('diyalog').hidden = true; KOZ.SH.vx = KOZ.SH.vy = 0; }); await pad([0.7, -0.7]); await bekle(pg, 1500);
  dogru(await pg.evaluate(() => Math.hypot(KOZ.SH.vx, KOZ.SH.vy) > 50 && Math.abs(Math.atan2(Math.sin(KOZ.SH.a + Math.PI / 4), Math.cos(KOZ.SH.a + Math.PI / 4))) < 0.5), 'çubukla uçulamadı');
  await pad([1, 0], [7]); await pg.waitForFunction(() => KOZ.SH.warp > 0.25, null, { timeout: 8000 });
  await pad([0, 0], [9]); await bekle(pg, 200); await pad([0, 0]); await bekle(pg, 300); esit(await pencereler(pg), ['menu'], 'Start menüyü açmalı');
  await pad([0, 0], [1]); await bekle(pg, 200); await pad([0, 0]); await bekle(pg, 300); esit(await pencereler(pg), [], 'B menüyü kapatmalı');
  await pg.evaluate(() => KOZ.hasar(20)); dogru((await pg.evaluate(() => window.__tit.length)) >= 2, 'titreşim gelmedi');
});

test('sanal joystick: sürükleyince gemi o yöne gidiyor', async () => {
  const pg = await sayfa(TEL, { once: () => localStorage.setItem('kozmos-kont', '"joy"') }); await basla(pg);
  await pg.waitForFunction(() => !document.getElementById('joy').hidden, null, { timeout: 5000 });
  const r = await pg.evaluate(() => { const q = document.getElementById('joy').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
  const cdp = await pg.context().newCDPSession(pg); await pg.evaluate(() => { KOZ.SH.vx = KOZ.SH.vy = 0; });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r[0], y: r[1], id: 1 }] });
  for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: r[0] + i * 6, y: r[1] - i * 6, id: 1 }] }); await bekle(pg, 30); }
  await bekle(pg, 1000); const s = await pg.evaluate(() => [KOZ.SH.a, Math.hypot(KOZ.SH.vx, KOZ.SH.vy)]);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  dogru(s[1] > 50 && acıFark(s[0], -Math.PI / 4) < 0.5, 'joystick çalışmadı: ' + JSON.stringify(s));
});

test('otopilot: rotadaki yıldızın etrafından dolaşıyor, çarpmıyor (3 hız ayarı + warp)', async () => {
  for (const h of ['sakin', 'hizli', 'warp']) {
    const pg = await sayfa(TEL, { once: `localStorage.setItem('kozmos-mod', '"oto"'); localStorage.setItem('kozmos-otohiz', '"${h === 'warp' ? 'normal' : h}"');` }); await basla(pg);
    const r = await pg.evaluate(async (warp) => {
      document.querySelectorAll('.perde').forEach(p => p.hidden = true); KOZ.yakit = 999; const can0 = KOZ.can;
      let s = null; for (let x = 2; x < 14 && !s; x++) { const q = KOZ.sistem(x, 3); if (q && !q.Y.kd) s = q; }
      const yr = s.t.yr, uz = warp ? 60000 : 9000; KOZ.SH.x = s.x - uz; KOZ.SH.y = s.y + yr * 0.2; KOZ.SH.vx = KOZ.SH.vy = 0;   // hedef, yıldızın tam arkasında
      KOZ.otoSec(innerWidth / 2, 120); const o = KOZ.oto; delete o.tm; delete o.p; o.x = s.x + uz; o.y = s.y - yr * 0.1; o.dur = 200; o.ad = 'test'; if (warp) o.warp = true;
      const t0 = performance.now(); let enY = Infinity;
      while (performance.now() - t0 < 50000) { await new Promise(r => setTimeout(r, 50)); enY = Math.min(enY, Math.hypot(KOZ.SH.x - s.x, KOZ.SH.y - s.y) / yr); if (!KOZ.oto) break; }
      return { vardi: !KOZ.oto, enYakin: +enY.toFixed(2), hasarsiz: KOZ.can >= can0 - 0.5 };
    }, h === 'warp');
    dogru(r.vardi && r.enYakin > 1.18 && r.hasarsiz, h + ': ' + JSON.stringify(r));
    await pg.close();
  }
});

test('çekim manevrası: elle uçarken yıldıza sürüklenince/gaz verince çarpmıyor, yanından geçerken karışmıyor', async () => {
  for (const durum of ['surukle', 'gaz', 'boost', 'yan']) {
    const pg = await sayfa(MASA, { once: `localStorage.setItem('kozmos-mod', '"surus"');` }); await basla(pg);
    const r = await pg.evaluate(async (durum) => {
      document.querySelectorAll('.perde').forEach(p => p.hidden = true); const can0 = KOZ.can;
      let s = null; for (let x = 2; x < 14 && !s; x++) { const q = KOZ.sistem(x, 3); if (q && !q.Y.kd) s = q; }
      const yr = s.t.yr; KOZ.SH.x = s.x - yr * 1.12 - 3500; KOZ.SH.y = durum === 'yan' ? s.y + yr * 1.12 + 1500 : s.y; KOZ.SH.vx = 900; KOZ.SH.vy = 0; KOZ.SH.a = 0;
      if (durum === 'gaz' || durum === 'boost') dispatchEvent(new KeyboardEvent('keydown', { key: 'w', code: 'KeyW' })); if (durum === 'boost') dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift', code: 'ShiftLeft', shiftKey: true }));
      const t0 = performance.now(); let enY = Infinity, man = false;
      /* süre kare hızına bağlı olmasın: yazılım WebGL'de (3D açık) kareler yavaşlar, oyun zamanı da yavaşlar; bu yüzden en çok 12 sn beklenir */
      while (performance.now() - t0 < 12000) { await new Promise(r => setTimeout(r, 40)); enY = Math.min(enY, Math.hypot(KOZ.SH.x - s.x, KOZ.SH.y - s.y) / yr); if (KOZ.cmT > 0) man = true; }
      dispatchEvent(new KeyboardEvent('keyup', { key: 'w', code: 'KeyW' })); dispatchEvent(new KeyboardEvent('keyup', { key: 'Shift', code: 'ShiftLeft' }));
      return { enYakin: +enY.toFixed(3), man, hasarsiz: KOZ.can >= can0 - 0.5 };
    }, durum);
    if (durum === 'yan') dogru(!r.man, durum + ': ' + JSON.stringify(r));
    else dogru(r.man && r.enYakin > 1.12 && r.hasarsiz, durum + ': ' + JSON.stringify(r));
    await pg.close();
  }
});

test('otopilot: warp ile uzak gezegene hedefi geçmeden varıyor (3 hız ayarı)', async () => {
  for (const h of ['sakin', 'normal', 'hizli']) {
    const pg = await sayfa(TEL, { once: `localStorage.setItem('kozmos-mod', '"oto"'); localStorage.setItem('kozmos-otohiz', '"${h}"');` }); await basla(pg);
    const r = await pg.evaluate(async () => {
      document.querySelectorAll('.perde').forEach(p => p.hidden = true); KOZ.yakit = 999;
      let s = null; for (let x = 3; x < 12 && !s; x++) { const q = KOZ.sistem(x, 2); if (q && q.gez.length) s = q; }
      const p = s.gez[0]; KOZ.otoSec(innerWidth / 2, 120); const o = KOZ.oto; delete o.tm; delete o.x; delete o.y; o.p = p; o.ad = p.ad;
      const t0 = performance.now(); let warpd = false, gecis = 0, onceki = Infinity;
      while (performance.now() - t0 < 45000) {
        await new Promise(r => setTimeout(r, 200));
        if (!KOZ.oto) return { ok: warpd && gecis === 0, warpd, gecis, sn: Math.round((performance.now() - t0) / 1000) };
        const [px, py] = KOZ.gezPos(p, KOZ.simT()), d = Math.hypot(px - KOZ.SH.x, py - KOZ.SH.y);
        if (!warpd && d > 80000 && performance.now() - t0 > 1500) { KOZ.oto.warp = true; warpd = true; }
        if (d > onceki + 50 && d < 20000) gecis++; onceki = d;
      }
      return { ok: false, warpd, gecis, sn: 'varamadı' };
    });
    dogru(r.ok, h + ': ' + JSON.stringify(r));
  }
});

test('mevsimlik etkinlik: zorlanınca parçalar çıkıyor ve toplanıyor', async () => {
  const pg = await sayfa(MASA); await basla(pg); await pg.evaluate(() => dev.run('mevsim kis'));
  await pg.waitForFunction(() => KOZ.MEVP.length > 0, null, { timeout: 5000 });
  for (let i = 0; i < 6; i++) { await pg.evaluate(() => { const L = KOZ.MEVP; if (L.length) { KOZ.SH.x = L[0].x; KOZ.SH.y = L[0].y; } }); await bekle(pg, 80); }
  dogru(await pg.evaluate(() => Object.values(KOZ.ST.mev || {}).some(n => n >= 1)), 'etkinlik parçası toplanmadı');
});

for (const ek of [TEL, YATAY, MASA]) test('ekran: paneller birbirinin üstüne binmiyor (' + ek.w + 'x' + ek.h + ')', async () => {
  const pg = await sayfa(ek, { once: () => localStorage.setItem('kozmos-fps', 'true') }); await basla(pg);
  await pg.evaluate(() => { KOZ.REH.kapali = false; KOZ.rehYaz(); document.getElementById('duyuru').innerHTML = ''; }); await bekle(pg, 1800);
  const cak = await pg.evaluate(() => {
    const el = [...document.body.children].filter(e => { const c = getComputedStyle(e); return e.id && !['c', 'duyuru', 'miniAd', 'er-durum', 'ust'].includes(e.id) && (c.position === 'fixed' || c.position === 'absolute') && !e.classList.contains('perde') && !e.hidden && c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > 0.05 && e.getBoundingClientRect().width > 8; });
    const R = el.map(e => [e.id, e.getBoundingClientRect()]), out = [];
    for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { const [a, A] = R[i], [b, B] = R[j], w = Math.min(A.right, B.right) - Math.max(A.left, B.left), h = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top); if (w > 6 && h > 6) out.push(a + '×' + b + ' ' + Math.round(w) + 'x' + Math.round(h)); }
    return out;
  });
  esit(cak, [], 'çakışan paneller');
});

test('3D gök cisimleri: yüklenir, gezegen yanında 3D çizer, 2D seçeneği kapatır', async () => {
  const pg = await sayfa(MASA); await basla(pg);
  await pg.waitForFunction(() => KOZ.G3.durum !== 'bos' && KOZ.G3.durum !== 'yukleniyor', null, { timeout: 15000 });
  esit(await pg.evaluate(() => KOZ.G3.durum), 'hazir', '3D katmanı');
  await pg.evaluate(() => { const s = KOZ.sistem(0, 0), p = s.gez.find(g => g.halka) || s.gez[0]; KOZ.zoom = 1; window.__tk = setInterval(() => { const [x, y] = KOZ.gezPos(p, Date.now() / 1000 - 1.79e9); KOZ.SH.x = x - p.r * 1.5; KOZ.SH.y = y; KOZ.SH.vx = KOZ.SH.vy = 0; }, 30); });
  await bekle(pg, 1200);
  const d = await pg.evaluate(() => ({ gez: KOZ.G3.liste.filter(o => o.k === 'gez').length, nesne: KOZ.G3.api.bilgi().nesne, cagri: KOZ.G3.api.bilgi().calls }));
  dogru(d.gez >= 1 && d.nesne >= 1 && d.cagri >= 1, '3D gezegen çizilmedi: ' + JSON.stringify(d));
  await pg.evaluate(() => { const e = document.getElementById('g3Sec'); e.value = '2d'; e.dispatchEvent(new Event('change')); }); await bekle(pg, 300);
  esit(await pg.evaluate(() => [KOZ.G3.liste.length, localStorage.getItem('kozmos-gorunum')]), [0, '"2d"'], '2D seçilince 3D listesi boş');
  await pg.evaluate(() => clearInterval(window.__tk));
});

for (const ek of [MASA, TEL]) test('rastgele kullanım: hata ve bozuk değer çıkmıyor (' + ek.w + ')', async () => {
  const pg = await sayfa(ek); pg.on('dialog', d => d.dismiss().catch(() => { })); await basla(pg);
  await pg.evaluate(() => { dev.run('kilit ac'); KOZ.kredi = 2e6; KOZ.can = 9000; Object.assign(KOZ.KARGO, { metal: 40, elek: 20, gida: 20, su: 20, alasim: 10 }); });
  let s = 9301 + ek.w; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, son = [];
  for (let i = 0; i < 140 && !pg.hatalar.length; i++) {
    const t = r();
    try {
      if (t < 0.62) {
        const h = await pg.evaluate(q => { const ok = el => { if (el.disabled || el.closest('[hidden]')) return false; const R = el.getBoundingClientRect(); if (R.width < 2 || R.height < 2 || R.bottom < 0 || R.top > innerHeight || R.right < 0 || R.left > innerWidth) return false; const e2 = document.elementFromPoint(R.left + R.width / 2, R.top + R.height / 2); return e2 && (e2 === el || el.contains(e2)); }; const L = [...document.querySelectorAll('button, [role=button], input[type=checkbox], select, .gpb')].filter(ok).filter(el => !/mSifirla|prsBtn|kurBtn|prBag|prPaylas|prIndir/.test(el.id) && !el.closest('#devPanel') && !el.closest('[data-yedek]') && !el.matches('[data-yedek],[data-bl]')); if (!L.length) return null; const el = L[Math.floor(q * L.length)], R = el.getBoundingClientRect(); return { x: R.left + R.width / 2, y: R.top + R.height / 2, ad: (el.id || el.className || el.tagName) + ':' + (el.textContent || '').trim().slice(0, 16) }; }, r());
        if (h) { await pg.mouse.click(h.x, h.y); son.push(h.ad); }
      } else if (t < 0.85) { const T2 = ['w', 'a', 'd', 's', 'e', 'i', 'm', 'Escape', 'q', 'r', 'g', 'z', 'x', 'c', 'h', 'k', 'v', 'p', 'Tab', 'Space', '1', '2', 'Enter', 'b', 'l', 'n', 'o', 'u', 't', 'j', 'y'], k = T2[Math.floor(r() * T2.length)]; await pg.keyboard.down(k); await bekle(pg, 50 + r() * 300); await pg.keyboard.up(k); son.push('tuş ' + k); }
      else if (t < 0.93) { await pg.mouse.click(r() * ek.w, r() * ek.h, { button: r() < 0.2 ? 'right' : 'left' }); son.push('tık'); }
      else await bekle(pg, 200 + r() * 500);
      await bekle(pg, 50);
    } catch (e) { if (/closed|crash/i.test(e.message)) throw e; }
  }
  if (pg.hatalar.length) throw new Error(pg.hatalar[0] + ' | son eylemler: ' + son.slice(-6).join(' > '));
  esit(await pg.evaluate(() => ['kredi', 'yakit', 'can'].filter(k => !Number.isFinite(KOZ[k])).concat(Number.isFinite(KOZ.SH.x) ? [] : ['konum'])), [], 'bozuk sayılar');
});

test('tanıtım sayfası açılıyor (Türkçe ve İngilizce)', async () => {
  for (const [dil, bas] of [['tr', 'Evrenden kareler'], ['en', 'A taste of the universe']]) {
    const pg = await sayfa(TEL, { git: false }); await pg.goto(`${TABAN}/kozmos/?lang=${dil}`); await bekle(pg, 600);
    esit(await pg.evaluate(() => document.querySelector('h2').textContent), bas, 'tanıtım başlığı');
    esit(await pg.evaluate(async () => { const y = []; for (const i of document.images) { const u = i.getAttribute('src'); if (u && !(await fetch(u)).ok) y.push(u); } return y; }), [], 'eksik görsel');
  }
});

/* ---------- koşucu ---------- */
let kalan = 0; const t00 = Date.now();
for (const [ad, f] of TESTLER) {
  if (SUZGEC && !ad.toLowerCase().includes(SUZGEC.toLowerCase())) continue;
  const t0 = Date.now(); ACIK = []; let hata = null;
  try { await f(); for (const pg of ACIK) if (pg.hatalar.length) throw new Error('sayfa hatası: ' + [...new Set(pg.hatalar)].slice(0, 3).join(' | ')); } catch (e) { hata = e; }
  if (hata) { kalan++; fs.mkdirSync(CIKTI, { recursive: true }); let i = 0; for (const pg of ACIK) { try { await pg.screenshot({ path: path.join(CIKTI, ad.replace(/[^a-z0-9ğüşöçıİ]+/gi, '-').slice(0, 60) + '-' + (i++) + '.png') }); } catch (e) { } } }
  console.log((hata ? '✗ ' : '✓ ') + ad + '  (' + ((Date.now() - t0) / 1000).toFixed(1) + ' sn)' + (hata ? '\n    ' + String(hata.message).split('\n')[0] : ''));
  for (const pg of ACIK) await pg.context().close().catch(() => { });
}
await tarayici.close(); sunucu.close();
console.log(kalan ? `\n${kalan} test başarısız (ekran görüntüleri: testler/kozmos/cikti/)` : `\nBütün testler geçti (${((Date.now() - t00) / 1000).toFixed(0)} sn)`);
process.exit(kalan ? 1 : 0);
