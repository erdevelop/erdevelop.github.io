// Site sağlığı özeti → yonetim/saglik.json (yönetim panelindeki "Site sağlığı" sekmesi okur).
// Kırık iç bağlantılar, eksik başlık/açıklama/paylaşım görseli, site haritası tutarlılığı ve robots.txt kapsamı.
// Zaman damgası yazılmaz: dosya yalnızca site gerçekten değişince değişir.
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const KOK = process.cwd();
const OZEL = ['ozelaraclar/', 'ozelaraclar.html', 'hakedis/', 'teklif/', 'cephex/', 'TheLine/', 'Opti.html', 'Profil.html', '_arsiv/', 'kesif/yirmibir.html', 'kozmos-yonetim.html', 'yonetim/', 'testler/'];
const ozel = p => OZEL.some(o => p === o || p.startsWith(o));
const ATLA = new Set(['.git', 'node_modules', '_arsiv']);

const dosyalar = [];
(function gez(d) {
  for (const a of fs.readdirSync(path.join(KOK, d), { withFileTypes: true })) {
    if (ATLA.has(a.name) || a.name.startsWith('.')) continue;
    const y = d ? d + '/' + a.name : a.name;
    if (a.isDirectory()) gez(y); else if (a.name.endsWith('.html')) dosyalar.push(y);
  }
})('');

const var_ = p => {
  try { p = decodeURIComponent(p); } catch (e) { }
  const f = path.join(KOK, p);
  if (p === '' || p.endsWith('/')) return fs.existsSync(path.join(f, 'index.html'));
  if (fs.existsSync(f)) return fs.statSync(f).isDirectory() ? fs.existsSync(path.join(f, 'index.html')) : true;
  return false;
};

const kirik = [], eksik = { baslik: [], aciklama: [], gorsel: [], github: [] }, bilgi = {};
const ATTR = /(?:href|src|poster)\s*=\s*["']([^"'<>{}$`]+)["']/gi;
for (const f of dosyalar) {
  const ham = fs.readFileSync(path.join(KOK, f), 'utf8');
  const noindex = /<meta[^>]+robots[^>]+noindex/i.test(ham), yonlendirme = /http-equiv=["']refresh/i.test(ham);
  bilgi[f] = { noindex, yonlendirme };
  if (ozel(f) || yonlendirme) continue;
  // kod örnekleri ve betik içerikleri bağlantı sayılmaz
  const s = ham.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|pre|code|textarea)\b[^>]*>[\s\S]*?<\/\1>/gi, m => m.replace(/(?:href|src)\s*=/gi, 'x='));
  for (const m of s.matchAll(ATTR)) {
    let u = m[1].trim();
    if (/^(https?:)?\/\//i.test(u)) { const e = u.match(/^https?:\/\/(?:www\.)?erdevelop\.(?:com|github\.io)\/(.*)$/i); if (!e) continue; u = '/' + e[1]; }
    else if (/^(mailto|tel|javascript|data|blob|about|sms|whatsapp|intent):|^#/i.test(u)) continue;
    u = u.split('#')[0].split('?')[0]; if (!u) continue;
    const hedef = u.startsWith('/') ? u.slice(1) : path.posix.normalize(path.posix.join(path.posix.dirname(f), u));
    if (hedef.startsWith('..') || !var_(hedef)) kirik.push([f, m[1]]);
  }
  if (noindex) continue;
  if (!/<title[^>]*>[^<]+<\/title>/i.test(ham)) eksik.baslik.push(f);
  if (!/<meta[^>]+name=["']description["']/i.test(ham)) eksik.aciklama.push(f);
  const og = (ham.match(/<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)/i) || [])[1];
  if (!og) eksik.gorsel.push(f);
  else if (/^https:\/\/erdevelop\.com\//.test(og) && !fs.existsSync(path.join(KOK, og.slice(22).split('?')[0]))) eksik.gorsel.push(f + ' → ' + og);
  if (/<link[^>]+canonical[^>]+github\.io|og:image["'][^>]*github\.io/i.test(ham)) eksik.github.push(f);
}

// site haritası — eski alan adıyla (erdevelop.github.io) eklenmiş adresler erdevelop.com'a çevrilir, tekrarlar ayıklanır
let sm = fs.existsSync(path.join(KOK, 'sitemap.xml')) ? fs.readFileSync(path.join(KOK, 'sitemap.xml'), 'utf8') : '';
if (sm.includes('erdevelop.github.io/')) {
  const gor = new Set();
  sm = sm.replace(/https:\/\/erdevelop\.github\.io\//g, 'https://erdevelop.com/')
    .replace(/[ \t]*<url>[\s\S]*?<\/url>[ \t]*\r?\n?/g, u => { const l = (u.match(/<loc>(.*?)<\/loc>/) || [])[1]; if (gor.has(l)) return ''; gor.add(l); return u; });
  fs.writeFileSync(path.join(KOK, 'sitemap.xml'), sm);
  console.log('site haritası: erdevelop.github.io adresleri erdevelop.com olarak düzeltildi');
}
// lastmod: sayfanın içeriğinin git'teki son değişiklik günü. Yüzlerce sayfaya birden dokunan teknik commit'ler (menü, renk, etiket) ve
// Actions'ın ürettiği commit'ler sayılmaz; Google tarihe ancak gerçek değişikliği gösterirse güvenir. Tarih hiçbir zaman geriye gitmez
// (Actions geçmişin yalnız son 600 commit'ini görür, daha eski sayfaların tarihi olduğu gibi kalır).
const TOPLU = 25;
if (sm) {
  const gun = {};
  try {
    const log = execSync('git log --name-only --date=format-local:%Y-%m-%d --format=%x01%cd%x02%an -- "*.html"', { cwd: KOK, maxBuffer: 64 << 20, env: { ...process.env, TZ: 'Europe/Istanbul' } }).toString();
    for (const k of log.split('\x01').slice(1)) {
      const [bas, ...ad] = k.split('\n').filter(Boolean), [t, kim] = bas.split('\x02');
      if (/\[bot\]/.test(kim) || ad.length > TOPLU) continue;
      for (const f of ad) if (!(gun[f] > t)) gun[f] = t;
    }
  } catch (e) { console.error('site haritası tarihleri okunamadı:', e.message); }
  let n = 0;
  const yeni = sm.replace(/<loc>https:\/\/erdevelop\.com\/([^<]*)<\/loc><lastmod>([^<]*)<\/lastmod>/g, (h, u, t) => {
    const g = gun[u === '' || u.endsWith('/') ? u + 'index.html' : u];
    if (!g || g <= t) return h;
    n++; return h.replace(`<lastmod>${t}<`, `<lastmod>${g}<`);
  });
  if (n) { sm = yeni; fs.writeFileSync(path.join(KOK, 'sitemap.xml'), sm); }
  console.log(`site haritası: ${n} sayfanın tarihi güncellendi`);
}
const loc = [...sm.matchAll(/<loc>https:\/\/erdevelop\.com\/([^<]*)<\/loc>/g)].map(m => m[1]);
const dosyaOf = u => { u = u.split('?')[0]; return u === '' || u.endsWith('/') ? u + 'index.html' : u; };
const haritada = new Set(loc.map(dosyaOf));
const harita = {
  adres: loc.length,
  dosyasiYok: loc.filter(u => !fs.existsSync(path.join(KOK, dosyaOf(u)))),
  ozelVar: loc.filter(u => ozel(dosyaOf(u))),
  disinda: dosyalar.filter(f => !ozel(f) && !bilgi[f].noindex && !bilgi[f].yonlendirme && !haritada.has(f) && !/^(404|privacyPolicy|apps\/|hesap\.html|.*\/ornek)/.test(f)),
};
// robots.txt özel yolları kapsıyor mu
const rob = fs.existsSync(path.join(KOK, 'robots.txt')) ? fs.readFileSync(path.join(KOK, 'robots.txt'), 'utf8') : '';
const kapali = [...rob.matchAll(/^Disallow:\s*(\S+)/gim)].map(m => m[1].replace(/^\//, ''));
const robotsEksik = OZEL.filter(o => !['_arsiv/', 'testler/'].includes(o) && !kapali.some(k => o.startsWith(k)));

// sayfa listesi: adres (istatistikteki biçimiyle), başlık, son değişiklik (git) — yönetim panelinin Sayfalar sekmesi için
const sonDegisim = {};
try {
  const log = execSync('git log --name-only --format=%x01%ct -- "*.html"', { cwd: KOK, maxBuffer: 64 << 20 }).toString();
  let t = 0; for (const s of log.split('\n')) { if (s.startsWith('\x01')) t = +s.slice(1); else if (s && t && !(s in sonDegisim)) sonDegisim[s] = t; }
} catch (e) { }
const sayfalar = dosyalar.filter(f => !ozel(f) && !bilgi[f].yonlendirme).sort().map(f => {
  const ham = fs.readFileSync(path.join(KOK, f), 'utf8');
  const ti = ((ham.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || '').replace(/\s*\|\s*erdevelop\s*$/i, '').replace(/&amp;/g, '&').trim().slice(0, 100);
  return ['/' + f.replace(/(^|\/)index\.html$/, '$1'), ti, sonDegisim[f] || 0];
});
const bolum = {};
for (const f of dosyalar) { if (ozel(f)) continue; const b = f.includes('/') ? f.split('/')[0] + '/' : '(kök)'; bolum[b] = (bolum[b] || 0) + 1; }
const cikti = {
  sayfa: { toplam: dosyalar.length, genel: dosyalar.filter(f => !ozel(f)).length, ozel: dosyalar.filter(ozel).length, bolum: Object.fromEntries(Object.entries(bolum).sort((a, b) => b[1] - a[1])) },
  kirik, eksik, harita, robotsEksik, sayfalar,
};
fs.mkdirSync(path.join(KOK, 'yonetim'), { recursive: true });
fs.writeFileSync(path.join(KOK, 'yonetim/saglik.json'), JSON.stringify(cikti, null, 1) + '\n');
console.log(`sağlık: ${cikti.sayfa.genel} genel sayfa, ${kirik.length} kırık bağlantı, ${harita.disinda.length} haritada olmayan, robots eksik: ${robotsEksik.join(', ') || 'yok'}`);
