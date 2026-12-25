/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Not Defteri · veri katmanı
   Kayıt türleri (k):  d defter {ad,r,o} · b bölüm {ad,r,d,o} · s sayfa {ad,h,b,o,sv,r,sab,kg,c,cop} · l yapılacaklar listesi {ad,r,o} · i iş {ad,g,ok,l} · r resim {d,cz}
   Ortak alanlar: id, k, t (son değişiklik), x (1 = silindi izi), u (buluttaki sürümün t değeri)
   Saklama: IndexedDB 'er-defter'. Resimler ayrı depoda durur ve yalnızca gerekince okunur. */
'use strict';
const T = (a, b) => window.erDil ? erDil.t(a, b) : a;
const ND_RENK = ['#3b82f6', '#22c55e', '#f59e0b', '#ec4899', '#8b5cf6', '#ef4444', '#14b8a6', '#64748b'];
const ND_HMAX = 700000, ND_RMAX = 800000, GUN = 864e5;
const yid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/* ---- güvenli HTML: yalnızca bilinen etiket ve öznitelikler kalır (yapıştırma, yedek ve buluttan gelen her şey buradan geçer) ---- */
const ET = { P: 'p', DIV: 'div', BR: 'br', H1: 'h1', H2: 'h2', H3: 'h3', H4: 'h3', H5: 'h3', H6: 'h3', B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', INS: 'u', S: 's', STRIKE: 's', DEL: 's', SUB: 'sub', SUP: 'sup', UL: 'ul', OL: 'ol', LI: 'li', BLOCKQUOTE: 'blockquote', PRE: 'pre', CODE: 'code', A: 'a', HR: 'hr', TABLE: 'table', TBODY: 'tbody', THEAD: 'tbody', TFOOT: 'tbody', TR: 'tr', TD: 'td', TH: 'th', IMG: 'img', SPAN: 'span', FONT: 'span', MARK: 'span' };
const ETSIL = /^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT|IFRAME|OBJECT|EMBED|SVG|MATH|HEAD|TITLE|META|LINK|INPUT|BUTTON|SELECT|TEXTAREA|AUDIO|VIDEO|CANVAS)$/i;
const adresTemiz = u => { u = String(u || '').trim(); return /^(https?:\/\/|mailto:|tel:|#s=[\w-]+$)/i.test(u) ? u : ''; };
function temizle(kok, yapistir) {
  const cik = document.createDocumentFragment();
  const gez = (n, hedef) => {
    if (n.nodeType === 3) { hedef.appendChild(document.createTextNode(n.data)); return; }
    if (n.nodeType !== 1 || ETSIL.test(n.tagName)) return;
    const ad = ET[n.tagName.toUpperCase()];
    if (!ad) { n.childNodes.forEach(c => gez(c, hedef)); return; }
    const e = document.createElement(ad), s = n.style || {};
    if (ad === 'a') { const h = adresTemiz(n.getAttribute('href')); if (!h) { n.childNodes.forEach(c => gez(c, hedef)); return; } e.setAttribute('href', h); if (h[0] !== '#') { e.target = '_blank'; e.rel = 'noopener noreferrer'; } }
    if (ad === 'img') { const r = n.getAttribute('data-r'); if (!/^[\w-]{1,40}$/.test(r || '')) return; e.setAttribute('data-r', r); const w = /^(\d{1,3})%$/.exec(s.width || ''); if (w) e.style.width = Math.min(100, Math.max(5, +w[1])) + '%'; hedef.appendChild(e); return; }
    if (ad === 'ul' && n.classList.contains('yap')) e.className = 'yap';
    if (ad === 'li' && n.hasAttribute('data-ok')) e.setAttribute('data-ok', '1');
    if (ad === 'td' || ad === 'th') for (const a of ['colspan', 'rowspan']) { const v = parseInt(n.getAttribute(a), 10); if (v > 1 && v < 50) e.setAttribute(a, v); }
    if (/^(left|center|right|justify)$/.test(s.textAlign || '')) e.style.textAlign = s.textAlign;
    if (!yapistir) { if (s.color) e.style.color = s.color; if (s.backgroundColor) e.style.backgroundColor = s.backgroundColor; if (!s.color && n.tagName === 'FONT' && n.color) e.style.color = n.color; }
    /* yapıştırılan metinde renk alınmaz (koyu görünümde okunmaz olur); kalın, eğik ve altı çizili korunur */
    let ic = e;
    if (n.tagName === 'SPAN' || n.tagName === 'FONT') { const sar = t => { const y = document.createElement(t); ic.appendChild(y); ic = y; }; if (/^(bold|[6-9]00)$/.test(s.fontWeight || '')) sar('b'); if (s.fontStyle === 'italic') sar('i'); const td = (s.textDecorationLine || s.textDecoration || ''); if (/underline/.test(td)) sar('u'); if (/line-through/.test(td)) sar('s'); }
    n.childNodes.forEach(c => gez(c, ic));
    if (ad === 'span' && !e.attributes.length) { while (e.firstChild) hedef.appendChild(e.firstChild); return; }
    hedef.appendChild(e);
  };
  kok.childNodes.forEach(c => gez(c, cik));
  return cik;
}
const htmlOku = h => new DOMParser().parseFromString('<body>' + String(h || ''), 'text/html').body;
const htmlYaz = f => { const d = document.createElement('div'); d.appendChild(f); return d.innerHTML; };
const temizHtml = h => htmlYaz(temizle(htmlOku(h)));
/* sayfanın düz metni (arama, özet, metin dosyası) */
function duzMetin(h) {
  const b = htmlOku(h); let s = '';
  const blok = /^(P|DIV|H[1-6]|LI|BLOCKQUOTE|PRE|TR|HR|TABLE|UL|OL)$/;
  const gez = n => { if (n.nodeType === 3) { s += n.data; return; } if (n.nodeType !== 1) return; if (n.tagName === 'BR') { s += '\n'; return; }
    const bl = blok.test(n.tagName); if (bl && s && !s.endsWith('\n')) s += '\n';
    if (n.tagName === 'LI') { const u = n.parentNode; s += u.classList.contains('yap') ? (n.hasAttribute('data-ok') ? '[x] ' : '[ ] ') : u.tagName === 'OL' ? ([...u.children].indexOf(n) + 1) + '. ' : '• '; }
    n.childNodes.forEach(gez); if (/^T[DH]$/.test(n.tagName) && n.nextElementSibling) s += '\t'; if (bl && !s.endsWith('\n')) s += '\n'; };
  b.childNodes.forEach(gez); return s.replace(/\u00a0/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

/* ---- kayıt doğrulama ---- */
const kimlikMi = s => typeof s === 'string' && /^[\w-]{1,40}$/.test(s), yazi = (s, n) => String(s == null ? '' : s).slice(0, n), sayi = (n, d = 0) => typeof n === 'number' && isFinite(n) ? n : d, renkMi = r => /^#[0-9a-f]{6}$/i.test(r || '') ? r : '';
function duzelt(x) {
  if (!x || !kimlikMi(x.id) || !/^[dbslir]$/.test(x.k)) return null;
  const y = { id: x.id, k: x.k, t: Math.max(1, sayi(x.t, 1)) };
  if (x.x) { y.x = 1; return y; }
  if (x.k === 'd' || x.k === 'l') return Object.assign(y, { ad: yazi(x.ad, 80), r: renkMi(x.r), o: sayi(x.o) });
  if (x.k === 'b') return kimlikMi(x.d) ? Object.assign(y, { ad: yazi(x.ad, 80), r: renkMi(x.r), d: x.d, o: sayi(x.o) }) : null;
  if (x.k === 's') return kimlikMi(x.b) ? Object.assign(y, { ad: yazi(x.ad, 160), h: temizHtml(yazi(x.h, 2e6)), b: x.b, o: sayi(x.o), sv: Math.min(2, Math.max(0, sayi(x.sv) | 0)), r: renkMi(x.r), sab: x.sab ? 1 : 0, kg: /^(cizgi|kare)$/.test(x.kg) ? x.kg : '', c: sayi(x.c, y.t), cop: sayi(x.cop) }) : null;
  if (x.k === 'i') return Object.assign(y, { ad: yazi(x.ad, 140), g: /^\d{4}-\d\d-\d\d$/.test(x.g) ? x.g : '', ok: x.ok ? 1 : 0, l: kimlikMi(x.l) ? x.l : '' });
  if (!/^data:image\/(webp|png|jpeg|gif);base64,[\w+/=]+$/.test(x.d || '')) return null;
  return Object.assign(y, { d: x.d }, typeof x.cz === 'string' ? { cz: x.cz } : {});
}

/* ---- IndexedDB ---- */
const ND = {
  db: null, ad: 'er-defter', K: new Map(), kuyruk: new Set(), meta: {}, dinle: [], kanal: null,
  sor(dep, mod, f) { return new Promise((ok, no) => { if (!this.db) return ok(null); let r; const tx = this.db.transaction(dep, mod); tx.oncomplete = () => ok(r && 'result' in r ? r.result : r); tx.onerror = tx.onabort = () => no(tx.error || new Error('idb')); r = f(tx); }); },
  async ac(ad) {
    this.ad = ad || 'er-defter'; if (this.db) this.db.close(); this.db = null; this.K.clear(); this.kuyruk.clear(); this.meta = {}; this.bellek = {};
    try {
      this.db = await new Promise((ok, no) => { const r = indexedDB.open(this.ad, 1); r.onupgradeneeded = () => { for (const s of ['kayit', 'resim', 'kuyruk', 'meta', 'gecmis']) r.result.createObjectStore(s); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('blocked')); });
      this.db.onversionchange = () => { this.db.close(); this.db = null; };
      for (const x of await this.sor('kayit', 'readonly', t => t.objectStore('kayit').getAll())) this.K.set(x.id, x);
      for (const k of await this.sor('kuyruk', 'readonly', t => t.objectStore('kuyruk').getAllKeys())) this.kuyruk.add(k);
      this.meta = await this.sor('meta', 'readonly', t => t.objectStore('meta').get('m')) || {};
    } catch (e) { console.warn('[defter]', e); this.db = null; }
    if (this.kanal) this.kanal.close();
    if ('BroadcastChannel' in window) { this.kanal = new BroadcastChannel(this.ad); this.kanal.onmessage = async e => { const { id, resim } = e.data || {}; if (resim || !id || !this.db) return; const x = await this.sor('kayit', 'readonly', t => t.objectStore('kayit').get(id)); if (x) { this.K.set(id, x); this.duyur(x, 'sekme'); } }; }
    return !!this.db;
  },
  duyur(x, kim) { this.dinle.forEach(f => f(x, kim)); },
  metaYaz(o) { Object.assign(this.meta, o); return this.sor('meta', 'readwrite', t => { t.objectStore('meta').put(this.meta, 'm'); }); },
  /* yerel değişiklik: zamanı ilerletir, bulut kuyruğuna ekler */
  yaz(x) { x.t = Math.max(Date.now(), (x.t || 0) + 1); this.kuyruk.add(x.id); return this.koy(x, true); },
  /* olduğu gibi sakla (kuyruk: true → bulut kuyruğunda, false → kuyruktan çıkar) */
  async koy(x, kuyrukta) {
    const dep = x.k === 'r' ? 'resim' : 'kayit'; if (dep === 'kayit') this.K.set(x.id, x); else if (!this.db) this.bellek[x.id] = x;
    if (kuyrukta) this.kuyruk.add(x.id); else this.kuyruk.delete(x.id);
    try { await this.sor([dep, 'kuyruk'], 'readwrite', t => { t.objectStore(dep).put(x, x.id); const q = t.objectStore('kuyruk'); kuyrukta ? q.put(1, x.id) : q.delete(x.id); }); }
    catch (e) { if (this.dolu) this.dolu(e); throw e; }
    if (this.kanal) this.kanal.postMessage({ id: x.id, resim: dep === 'resim' });
  },
  async resim(id) { return this.db ? this.sor('resim', 'readonly', t => t.objectStore('resim').get(id)) : this.bellek[id]; },
  resimAdlari() { return this.db ? this.sor('resim', 'readonly', t => t.objectStore('resim').getAllKeys()) : Promise.resolve(Object.keys(this.bellek)); },
  async oku(id) { return this.K.get(id) || await this.resim(id) || null; },
  sil(x) { return this.yaz({ id: x.id, k: x.k, t: x.t, u: x.u, x: 1 }); },
  hepsi(k) { return [...this.K.values()].filter(x => x.k === k && !x.x); },
  gecmis(id) { return this.sor('gecmis', 'readonly', t => t.objectStore('gecmis').get(id)).then(x => x || []); },
  async gecmiseYaz(id, ad, h) {
    const L = await this.gecmis(id), son = L[0]; if (son && (son.h === h || Date.now() - son.t < 6e5)) return;
    L.unshift({ t: Date.now(), ad, h }); while (L.length > 15 || (L.length > 3 && L.reduce((a, y) => a + y.h.length, 0) > 3e6)) L.pop();
    await this.sor('gecmis', 'readwrite', t => { t.objectStore('gecmis').put(L, id); });
  },

  /* eski sürümün notları (localStorage 'ak:notlar'): her not bir sayfa, her iş bir iş kaydı olur. Kimlikler sabittir, iki kez taşınmaz.
     Eski kayıt silinmez; güvenlik kopyası olarak yerinde kalır. */
  async eskiTasi(V) {
    if (!V || !Array.isArray(V.n) || !Array.isArray(V.i)) return 0;
    const m = f => (document.documentElement.lang === 'en' ? f[1] : f[0]); let n = 0;
    const kim = s => String(s || yid()).replace(/[^\w-]/g, '').slice(0, 30) || yid();
    const L = V.n.filter(x => x && (x.m || x.b)).sort((x, y) => (y.t || 0) - (x.t || 0));
    for (const [j, x] of L.entries()) {
      const id = 'n-' + kim(x.id); if (this.K.has(id)) continue; const t = +x.t || Date.now();
      if (!this.K.has('d0')) await this.koy({ id: 'd0', k: 'd', t: 1, ad: m(['Defterim', 'My notebook']), r: ND_RENK[0], o: 0 }, true);
      if (!this.K.has('b0') || this.K.get('b0').x) await this.koy({ id: 'b0', k: 'b', t: 1, ad: m(['Notlar', 'Notes']), r: ND_RENK[0], d: 'd0', o: 0 }, true);
      const h = String(x.m || '').split('\n').map(s => '<p>' + (esc(s) || '<br>') + '</p>').join('');
      await this.koy({ id, k: 's', t, ad: yazi(x.b, 160), h, b: 'b0', o: j, sv: 0, r: renkMi(x.r), sab: x.s ? 1 : 0, kg: '', c: t, cop: 0 }, true); n++;
    }
    for (const x of V.i) { if (!x || typeof x.a !== 'string') continue; const id = 'i-' + kim(x.id); if (this.K.has(id)) continue; await this.koy(duzelt({ id, k: 'i', t: 1, ad: x.a, g: x.t, ok: x.b }), true); n++; }
    return n;
  },
  async yedek() {
    const k = [...this.K.values()].filter(x => !x.x).map(({ u, ...x }) => x);
    for (const id of await this.resimAdlari()) { const r = await this.resim(id); if (r && !r.x) { const { u, ...y } = r; k.push(y); } }
    return { erdevelop: 'defter', v: 2, tarih: new Date().toISOString(), k };
  },
  /* yedekten ekler: şimdiki kayıtlar silinmez, silinmiş olanlar geri gelir, eski kopya yeninin üstüne yazmaz */
  async yedekYukle(Y) {
    if (Y && Array.isArray(Y.n) && Array.isArray(Y.i)) return this.eskiTasi(Y);
    if (!Y || Y.erdevelop !== 'defter' || !Array.isArray(Y.k)) return -1;
    let n = 0;
    for (const ham of Y.k) { const x = duzelt(ham); if (!x || x.x) continue; const v = await this.oku(x.id); if (v && v.k !== x.k) continue; const geri = v && (v.x || (v.cop && !x.cop)); if (v && !geri && v.t >= x.t) continue; if (v) { x.u = v.u; x.t = Math.max(x.t, v.t); } await this.yaz(x); n++; }
    return n;
  },
  /* 30 günü dolan çöp sayfalarını ve artık hiçbir sayfada kullanılmayan eski resimleri sil */
  async supur() {
    const s = Date.now() - 30 * GUN;
    for (const x of this.hepsi('s')) if (x.cop && x.cop < s) await this.sil(x);
    if (!this.db) return;
    const kul = new Set(); for (const x of this.hepsi('s')) for (const m of x.h.matchAll(/data-r="([\w-]+)"/g)) kul.add(m[1]);
    for (const L of await this.sor('gecmis', 'readonly', t => t.objectStore('gecmis').getAll())) for (const g of L) for (const m of g.h.matchAll(/data-r="([\w-]+)"/g)) kul.add(m[1]);
    for (const id of await this.resimAdlari()) if (!kul.has(id)) { const r = await this.resim(id); if (r && !r.x && r.t < s) await this.sil(r); }
  }
};
