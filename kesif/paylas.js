/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* erdevelop · Meraklılar Köşesi sonuç kartı paylaşımı
   erPaylas({ slug, emoji, baslik, deger, alt, metin, renk })
   - 1080×1080 bir sonuç kartı çizer
   - telefonda paylaşım menüsünü (WhatsApp, Instagram…) açar; açamazsa önizleme penceresi gösterir
   Kart tarayıcıda çizilir, hiçbir yere yüklenmez. */
(() => {
  const T = (tr, en) => (window.erDil ? erDil.t(tr, en) : tr);
  const SITE = 'https://erdevelop.com/kesif/';
  let stil = false;
  function css() {
    if (stil) return; stil = true;
    const s = document.createElement('style');
    s.textContent = `.erp-perde{position:fixed;inset:0;z-index:9999;background:rgba(5,8,18,.72);display:flex;align-items:center;justify-content:center;padding:16px;backdrop-filter:blur(3px)}
.erp-kutu{background:var(--panel,#fff);color:var(--fg,#111);border:1px solid var(--line,#ddd);border-radius:16px;max-width:420px;width:100%;max-height:92vh;overflow:auto;padding:14px;box-shadow:0 20px 60px rgba(0,0,0,.4)}
.erp-kutu img{width:100%;border-radius:12px;display:block}
.erp-kutu .erp-tus{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
.erp-kutu .erp-tus a,.erp-kutu .erp-tus button{display:flex;align-items:center;justify-content:center;gap:6px;padding:10px;border-radius:10px;border:1px solid var(--line,#ddd);background:var(--panel-2,#f3f3f3);color:var(--fg,#111);font:600 14px var(--f-body,system-ui);text-decoration:none;cursor:pointer}
.erp-kutu .erp-tus .ana{grid-column:1/-1;background:var(--accent,#2f6fed);border-color:var(--accent,#2f6fed);color:#fff}
.erp-kutu .erp-kapat{grid-column:1/-1;background:transparent}
.erp-dugme{margin-top:10px}`;
    document.head.appendChild(s);
  }
  const yuvarla = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  function sar(x, metin, maks) { const k = String(metin).split(/\s+/), L = []; let s = ''; for (const w of k) { const d = s ? s + ' ' + w : w; if (x.measureText(d).width > maks && s) { L.push(s); s = w; } else s = d; } if (s) L.push(s); return L; }
  function sigdir(x, metin, agirlik, boy, aile, maks, min) { let b = boy; do { x.font = `${agirlik} ${b}px ${aile}`; b -= 4; } while (x.measureText(metin).width > maks && b > min); }
  async function ciz(o) {
    try { await document.fonts.ready; } catch (e) { }
    const S = 1080, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), renk = o.renk || '#5b9cff';
    const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#0b1220'); g.addColorStop(1, '#141c33'); x.fillStyle = g; x.fillRect(0, 0, S, S);
    const p = x.createRadialGradient(S * .78, S * .18, 10, S * .78, S * .18, S * .75); p.addColorStop(0, renk + '66'); p.addColorStop(1, renk + '00'); x.fillStyle = p; x.fillRect(0, 0, S, S);
    x.strokeStyle = 'rgba(255,255,255,.05)'; x.lineWidth = 1; for (let i = 60; i < S; i += 60) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, S); x.moveTo(0, i); x.lineTo(S, i); x.stroke(); }
    x.fillStyle = renk; x.fillRect(80, 92, 10, 52);
    x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; x.font = '700 44px "Chakra Petch", "IBM Plex Sans", sans-serif'; x.fillText('erdevelop', 112, 138); const w1 = x.measureText('erdevelop').width; x.fillStyle = renk; x.fillText('_', 112 + w1, 138);
    x.fillStyle = 'rgba(255,255,255,.55)'; x.font = '500 26px "IBM Plex Mono", monospace'; x.fillText(o.ust ? T(o.ust[0], o.ust[1]) : T('MERAKLILAR KÖŞESİ', 'CURIOUS CORNER'), 112 + w1 + 40, 136);
    x.font = '150px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textBaseline = 'middle'; x.fillText(o.emoji || '✨', 80, 300); x.textBaseline = 'alphabetic';
    x.fillStyle = 'rgba(255,255,255,.75)'; x.font = '600 46px "IBM Plex Sans", sans-serif'; let y = 470; for (const s of sar(x, o.baslik, S - 160).slice(0, 2)) { x.fillText(s, 80, y); y += 58; }
    x.fillStyle = '#fff'; sigdir(x, o.deger, 700, 170, '"Chakra Petch", "IBM Plex Sans", sans-serif', S - 160, 70); y += x.measureText('M').width * .1 + 130; x.fillText(o.deger, 80, y);
    x.fillStyle = renk; x.fillRect(80, y + 34, 160, 8);
    if (o.alt) { x.fillStyle = 'rgba(255,255,255,.8)'; x.font = '500 40px "IBM Plex Sans", sans-serif'; let yy = y + 110; for (const s of sar(x, o.alt, S - 160).slice(0, 3)) { x.fillText(s, 80, yy); yy += 52; } }
    yuvarla(x, 80, S - 170, S - 160, 96, 48); x.fillStyle = renk; x.fill();
    x.fillStyle = '#fff'; x.font = '700 38px "IBM Plex Sans", sans-serif'; x.textAlign = 'center'; x.fillText(T('Sen de dene →  ', 'Try it yourself →  ') + 'erdevelop.com', S / 2, S - 108); x.textAlign = 'left';
    return c;
  }
  function pencere(url, dosya, metin, link) {
    css(); const d = document.createElement('div'); d.className = 'erp-perde'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    const tam = metin + '\n' + link, wa = 'https://wa.me/?text=' + encodeURIComponent(tam), tw = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(metin) + '&url=' + encodeURIComponent(link);
    d.innerHTML = `<div class="erp-kutu"><img src="${url}" alt="${T('Sonuç kartı', 'Result card')}"><div class="erp-tus"><a class="ana" href="${url}" download="${dosya}">⬇ ${T('Resmi indir', 'Download image')}</a><a href="${wa}" target="_blank" rel="noopener">WhatsApp</a><a href="${tw}" target="_blank" rel="noopener">X</a><button type="button" data-k>🔗 ${T('Metni kopyala', 'Copy text')}</button><button type="button" data-x>✕ ${T('Kapat', 'Close')}</button></div></div>`;
    const kapat = () => { d.remove(); URL.revokeObjectURL(url); document.removeEventListener('keydown', esc); }, esc = e => { if (e.key === 'Escape') kapat(); };
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) kapat(); });
    d.querySelector('[data-k]').addEventListener('click', async () => { try { await navigator.clipboard.writeText(tam); window.TM && TM.toast(T('Kopyalandı', 'Copied')); } catch (e) { prompt(T('Kopyala:', 'Copy:'), tam); } });
    document.addEventListener('keydown', esc); document.body.appendChild(d); d.querySelector('a').focus();
  }
  window.erPaylas = async function (o) {
    const link = SITE + o.slug + '.html', metin = o.metin || `${o.baslik}: ${o.deger}`;
    try { window.goatcounter && goatcounter.count && goatcounter.count({ path: 'paylas-' + o.slug, title: 'Sonuç paylaşıldı: ' + o.slug, event: true }); } catch (e) { }
    const c = await ciz(o), blob = await new Promise(r => c.toBlob(r, 'image/png')), dosya = `erdevelop-${o.slug}.png`;
    const file = typeof File === 'function' ? new File([blob], dosya, { type: 'image/png' }) : null;
    const dokunmatik = matchMedia('(pointer: coarse)').matches;
    if (dokunmatik && file && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text: metin + '\n' + link }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    pencere(URL.createObjectURL(blob), dosya, metin, link);
  };
  /* sayfalar için kısa yol: bir düğme üret */
  window.erPaylas.dugme = (id, al) => { const b = document.getElementById(id); if (b) b.onclick = () => { const o = al(); if (o) window.erPaylas(o); }; };
})();
