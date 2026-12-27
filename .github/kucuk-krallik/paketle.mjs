// Küçük Krallık kod paketi: GameKingdom10.html'deki kkListeA / kkListeB dosyalarını kucuk-krallik/paket/a.js ve b.js içinde toplar.
// Çalıştırma: node .github/kucuk-krallik/paketle.mjs (site-indeks.yml her push'tan sonra çalıştırır; elle çalıştırmak gerekmez)
// Kod değiştirilmez, yalnız açıklamalar silinir. Satır sonları durur ki hata iletilerindeki satır numaraları kaynak dosyayla aynı kalsın.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from './acorn.mjs';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const HTML = fs.readFileSync(path.join(KOK, 'GameKingdom10.html'), 'utf8');
const TELIF = '/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */\n';

const agac = s => JSON.stringify(parse(s, { ecmaVersion: 'latest', sourceType: 'script' }), (k, v) => k === 'start' || k === 'end' ? undefined : typeof v === 'bigint' ? String(v) : v);

function sadelestir(kod, ad) {
  const yorum = [];
  parse(kod, { ecmaVersion: 'latest', sourceType: 'script', onComment: (blok, metin, bas, son) => yorum.push([bas, son]) });
  let c = '', i = 0;
  for (const [bas, son] of yorum) { c += kod.slice(i, bas) + (kod.slice(bas, son).replace(/[^\n]/g, '') || ' '); i = son; }
  c = (c + kod.slice(i)).replace(/\r/g, '');
  // şablon metinlerinin içi de kırpılabileceği için satır sonu boşluklarına dokunulmaz
  if (agac(c) !== agac(kod.replace(/\r\n/g, '\n'))) throw new Error(ad + ': açıklamalar silinince kod değişti');
  return c;
}

let toplam = 0;
for (const ad of ['A', 'B']) {
  const m = HTML.match(new RegExp('<script type="text/plain" id="kkListe' + ad + '">([\\s\\S]*?)</script>'));
  if (!m) throw new Error('kkListe' + ad + ' bulunamadı');
  const liste = m[1].trim().split(/\s+/);
  if (new Set(liste).size !== liste.length) throw new Error('kkListe' + ad + ': aynı dosya iki kez');
  const satir = liste.map(u => {
    const yol = u.split('?')[0];
    if (!/^kucuk-krallik\/[\w-]+\.js$/.test(yol)) throw new Error('beklenmeyen yol: ' + u);
    return JSON.stringify(u) + ':' + JSON.stringify(sadelestir(fs.readFileSync(path.join(KOK, yol), 'utf8'), yol));
  });
  const cikti = TELIF + "kkPaketKoy('" + ad + "',{\n" + satir.join(',\n') + '\n});\n';
  const yer = path.join(KOK, 'kucuk-krallik/paket', ad.toLowerCase() + '.js');
  fs.mkdirSync(path.dirname(yer), { recursive: true });
  fs.writeFileSync(yer, cikti);
  toplam += liste.length;
  console.log(path.relative(KOK, yer), liste.length, 'dosya', Math.round(cikti.length / 1024), 'KB');
}
if (toplam < 100) throw new Error('liste beklenenden kısa');
