// Komut sayfalarının listesini (veri-<program>.js) HTML içine önceden yazar.
// Sayfa açılınca komutlar.js listeyi yine kendisi çizer; bu kopya, arama motorlarının ve JS'siz okuyucuların
// listeyi görmesi içindir (önceden sayfa kodunda yalnızca boş <div id="kl"> vardı).
import fs from 'node:fs';
import vm from 'node:vm';
const D = 'komutlar/';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const keys = s => s ? s.split(/\s+\/\s+/).map(a => a.split(/,\s+(?=\S)/).map(c => `<span class="kb">${c.split(/\+(?=.)/).map(k => `<kbd>${esc(k.trim())}</kbd>`).join('<i>+</i>')}</span>`).join('<i>, </i>')).join('<i>/</i>') : '<span class="none">—</span>';
let n = 0;
for (const f of fs.readdirSync(D).filter(f => f.endsWith('.html'))) {
  let h = fs.readFileSync(D + f, 'utf8');
  const m = h.match(/<body[^>]*data-prog="([^"]+)"/); if (!m || m[1].includes(',')) continue;
  const p = m[1], ctx = { window: {} }; ctx.window.KMT = {}; vm.runInNewContext(fs.readFileSync(D + 'veri-' + p + '.js', 'utf8'), ctx);
  const K = ctx.window.KMT[p]; if (!K) continue;
  const by = {}; K.k.forEach(([c, s, g, d]) => (by[g] = by[g] || []).push({ c, s: s || '', g, d }));
  const en = /^(grasshopper|dynamo)$/.test(p) ? ' lang="en"' : '';
  const ic = Object.keys(by).map(g => `<h2 class="kg"${en}>${esc(g)} <small>${by[g].length}</small></h2>` + by[g].map(r => `<div class="kr"><button class="kc" type="button" data-c="${esc(r.c)}" title="Kopyala"><span class="ki ki-${p}"></span><span class="kt">${esc(r.c)}</span></button><span class="ks">${keys(r.s)}</span><p class="kd">${esc(r.d)}</p></div>`).join('')).join('');
  const yeni = h.replace(/<div id="kl">(?:<!--liste-->[\s\S]*?<!--\/liste-->)?<\/div>/, `<div id="kl"><!--liste-->${ic}<!--/liste--></div>`);
  if (yeni !== h) { fs.writeFileSync(D + f, yeni); n++; }
}
console.log('komut sayfaları güncellendi:', n);
