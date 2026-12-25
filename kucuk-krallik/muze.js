/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Krallık müzesi (17.13)
   Lord sekmesinde "Müze" kartı. 5 koleksiyon × 4 eser. Kazanılan her savaşta %6 olasılıkla bir eser bulunur
   (günde en çok 3; liman, haydut ve kule zaferleri dahil). Zaten sergilenen eser 1 kalıntıya dönüşür.
   Bir koleksiyon tamamlanınca kalıcı küçük bir bonus verir (kkBuf kancası):
   Roma güç +%2 · Mısır üretim +%3 · Kuzey ganimet +%5 · İpek Yolu yapım süresi −%3 · Bilgelik araştırma süresi −%3.
   Durum: S.muze = { e: {eserId: 1}, g: {d: gün, n: bulunan} }. Yalnızca tanımlar; muzeInit icerikInit içinden çağrılır. */

const MUZE = [
  { id: 'roma', i: '🏛️', n: ['Roma koleksiyonu', 'Roman collection'], b: ['guc', 1.02], bd: ['savaş gücü +%2', 'battle power +2%'],
    e: [['kartal', '🦅', 'Lejyon kartalı', 'Legion eagle'], ['migfer', '⛑️', 'Gladyatör miğferi', 'Gladiator helmet'], ['sikke', '🪙', 'Altın sikke', 'Gold aureus'], ['bust', '🗿', 'Mermer büst', 'Marble bust']] },
  { id: 'misir', i: '🔺', n: ['Mısır koleksiyonu', 'Egyptian collection'], b: ['uretim', 1.03], bd: ['üretim +%3', 'output +3%'],
    e: [['maske', '🎭', 'Altın maske', 'Golden mask'], ['papirus', '📜', 'Papirüs tomarı', 'Papyrus scroll'], ['skarabe', '🪲', 'Skarabe mührü', 'Scarab seal'], ['ankh', '☥', 'Ankh tılsımı', 'Ankh amulet']] },
  { id: 'kuzey', i: '🛶', n: ['Kuzey koleksiyonu', 'Norse collection'], b: ['loot', 1.05], bd: ['ganimet +%5', 'loot +5%'],
    e: [['run', '🪨', 'Rün taşı', 'Rune stone'], ['boynuz', '📯', 'Boynuz kupa', 'Drinking horn'], ['pruva', '🐉', 'Ejder pruvası', 'Dragon prow'], ['bilezik', '💍', 'Gümüş bilezik', 'Silver arm-ring']] },
  { id: 'ipek', i: '🐪', n: ['İpek Yolu koleksiyonu', 'Silk Road collection'], b: ['insa', .97], bd: ['yapım süresi −%3', 'build time −3%'],
    e: [['ipek', '🧣', 'İpek top', 'Bolt of silk'], ['vazo', '🏺', 'Porselen vazo', 'Porcelain vase'], ['pusula', '🧭', 'Pusula', 'Compass'], ['baharat', '🫙', 'Baharat kutusu', 'Spice box']] },
  { id: 'bilge', i: '🦉', n: ['Bilgelik koleksiyonu', 'Wisdom collection'], b: ['aras', .97], bd: ['araştırma süresi −%3', 'research time −3%'],
    e: [['usturlap', '🔭', 'Usturlap', 'Astrolabe'], ['elyazma', '📖', 'Elyazması', 'Manuscript'], ['kumsaati', '⏳', 'Kum saati', 'Hourglass'], ['hokka', '🖋️', 'Mürekkep hokkası', 'Inkwell']] }
];
const MUZE_OLAS = .06, MUZE_GUN = 3;
// koleksiyon simgesi: ikon/muz-<id>.webp (gorsel.js IK_VAR'da varsa)
function meIk(x) { return typeof IK_VAR !== 'undefined' && IK_VAR['me-' + x[0]] && typeof ikRes === 'function' ? ikRes('me-' + x[0], x[1]) : x[1]; }
function muzIk(K) { return typeof IK_VAR !== 'undefined' && IK_VAR['muz-' + K.id] && typeof ikRes === 'function' ? ikRes('muz-' + K.id, K.i) : K.i; }
function muze() { if (!S.muze || typeof S.muze !== 'object') S.muze = { e: {}, g: null }; if (!S.muze.e) S.muze.e = {}; const d = new Date().toDateString(); if (!S.muze.g || S.muze.g.d !== d) S.muze.g = { d: d, n: 0 }; return S.muze; }
function muzeTam(K) { const M = (S.muze && S.muze.e) || {}; return K.e.every(function (x) { return M[K.id + '.' + x[0]]; }); }
function muzeSay() { const M = muze().e; return Object.keys(M).length; }
function muzeBuf(k) {
  if (typeof S === 'undefined' || !S || !S.muze) return 1; let x = 1;
  MUZE.forEach(function (K) { if (!muzeTam(K)) return; const t = K.b[0]; if (t === k || (t === 'uretim' && k && k.length === 1 && 'wsfai'.indexOf(k) >= 0)) x *= K.b[1]; });
  return x;
}
function muzeBul(neden) {
  const M = muze(); if (M.g.n >= MUZE_GUN) return null;
  M.g.n++;
  const H = MUZE.filter(function (x) { return !x.sn; }), K = H[Math.floor(Math.random() * H.length)], E = K.e[Math.floor(Math.random() * K.e.length)], id = K.id + '.' + E[0];
  const ad = E[1] + ' ' + kkL(E[2], E[3]);
  if (M.e[id]) { S.rel = (S.rel || 0) + 1; toast('🏺 ' + kkL(ad + ' bulundu (müzede var) → 1 kalıntı', ad + ' found (already displayed) → 1 relic')); }
  else {
    M.e[id] = Date.now(); if (!S.cantaY || typeof S.cantaY !== 'object') S.cantaY = {}; S.cantaY['_me.' + id] = 1; // 17.346: çantada YENİ
    const tam = muzeTam(K);
    toast('🏛️ ' + kkL('Yeni eser: ' + ad, 'New artefact: ' + ad));
    try { postaEkle('krallik', '🏛️ ' + kkL('Müzeye yeni eser', 'New artefact for the museum'), kkL(ad + ' (' + K.n[0] + ') ' + (neden ? neden + ' sırasında ' : '') + 'bulundu.' + (tam ? ' Koleksiyon tamamlandı: ' + K.bd[0] + ' (kalıcı).' : ''), ad + ' (' + K.n[1] + ') was found' + (neden ? ' during ' + neden : '') + '.' + (tam ? ' Collection complete: ' + K.bd[1] + ' (permanent).' : '')), { ik: '🏛️' }); } catch (e) { }
    if (tam) try { kkOlay(K.i + ' ' + kkL(K.n[0] + ' tamamlandı', K.n[1] + ' complete')); } catch (e) { }
  }
  return id;
}
function muzeSar() {
  const o = window.kkSavasBitti; if (typeof o !== 'function' || o._muze) return;
  const w = function (m, cap, ad, ek) {
    const r = o.apply(this, arguments);
    try { const win = cap && kkTot(cap.B1) < .5 && kkTot(cap.A1) >= .5, savunma = ek && (ek.yer === 'savunma' || ek.yer === 'kule'); if (win && !savunma && Math.random() < MUZE_OLAS) { muzeBul(String(kkT(ad) || '').replace(/<[^>]+>/g, '')); save(); muzeCiz(true); } } catch (e) { }
    return r;
  };
  w._muze = 1; window.kkSavasBitti = w;
}
var muzeAcikK = null;
function muzeHtml() {
  const M = muze(), tamN = MUZE.filter(muzeTam).length;
  let h = '<div class="top"><h3>' + kartIk('muze', '🏛️') + ' ' + kkL('Krallık müzesi', 'Royal museum') + '</h3><span class="lv">' + muzeSay() + ' / ' + MUZE.reduce(function (n, K) { return n + K.e.length; }, 0) + '</span></div>';
  h += '<p class="eff" style="margin:0 0 6px"><small>' + kkL('Kazandığın savaşlarda eser bulunabilir (günde en çok ' + MUZE_GUN + ', bugün ' + M.g.n + '). Koleksiyonu tamamla, kalıcı bonus kazan. Tekrar bulunan eser kalıntıya döner. Şenlik eserleri yalnız şenliklerde kazanılır.', 'Artefacts can turn up after victories (at most ' + MUZE_GUN + ' a day, ' + M.g.n + ' today). Complete a collection for a permanent bonus. Duplicates become relics. Festival artefacts are earned only in festivals.') + '</small></p>';
  h += '<div class="muzl">' + MUZE.map(function (K) {
    const n = K.e.filter(function (x) { return M.e[K.id + '.' + x[0]]; }).length, tam = n === K.e.length;
    return '<div class="muzr' + (tam ? ' tam' : '') + '"><div class="muzh"><b>' + muzIk(K) + ' ' + kkL(K.n[0], K.n[1]) + '</b><small>' + n + '/' + K.e.length + ' · ' + (tam ? '✓ ' : '') + kkL(K.bd[0], K.bd[1]) + '</small></div><div class="muze">' +
      K.e.map(function (x) { const var_ = M.e[K.id + '.' + x[0]]; return '<span data-me="' + K.id + '.' + x[0] + '" class="' + (var_ ? 'var' : 'yok') + '" title="' + kkEsc(var_ ? kkL(x[2], x[3]) : '?') + '">' + (var_ ? meIk(x) : '❔') + '<small>' + (var_ ? kkEsc(kkL(x[2], x[3])) : '???') + '</small></span>'; }).join('') + '</div></div>';
  }).join('') + '</div>';
  if (tamN) h += '<p class="eff" style="margin:6px 0 0"><small>' + kkL('Tamamlanan koleksiyon: ', 'Completed collections: ') + tamN + '</small></p>';
  return h;
}
function muzeCiz(zorla) { const el = $('muzv'); if (!el) return; const pane = el.closest('.pane'); if (!zorla && pane && pane.classList.contains('hide')) return; kkKartYaz('muzv', muzeHtml(), true); }
function muzeInit() {
  const st = document.createElement('style');
  st.textContent = '#muzv .muzl{display:grid;gap:6px}#muzv .muzr{border:1px solid var(--line);border-radius:10px;padding:7px 9px}#muzv .muzr.tam{border-color:#c9a227;box-shadow:0 0 0 1px #c9a22755 inset}#muzv .muzh{display:flex;justify-content:space-between;gap:6px;align-items:baseline;flex-wrap:wrap}#muzv .muzh small{color:var(--mute);font-size:12px}#muzv .muze{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:5px}#muzv .muze span{display:flex;flex-direction:column;align-items:center;font-size:22px;text-align:center;padding:4px 2px;border-radius:8px;background:var(--line)}#muzv .muze span.yok{opacity:.45}#muzv .muze small{font-size:10.5px;line-height:1.15;margin-top:2px}';
  document.head.appendChild(st);
  muzeSar(); kkBufSar('muze', muzeBuf);
  setTimeout(function () {
    kkKartKur('muzv', function () { return $('klv') || $('bnv') || $('hanv'); }, function (y, a) { y.after(a); }, function () { }, muzeCiz, 0);
  }, 700);
  setInterval(function () { try { muzeCiz(false); } catch (e) { } }, 6000);
}
