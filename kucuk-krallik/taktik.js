/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Savaş taktiği
   Saldırmadan önce üç taktikten biri seçilir; düşmanın da bir taktiği vardır ve taş-kâğıt-makas gibi birbirini yener:
     🛡️ Kalkan duvarı → 🏹 Ok yağmurunu yener · 🏹 Ok yağmuru → 🐎 Kanat saldırısını yener · 🐎 Kanat saldırısı → 🛡️ Kalkan duvarını yener
   Yenen taraf savaş gücü +%20, yenilen −%15. Düşmanın taktiğini Gözcü kulesi gösterir:
     Sv 10'dan itibaren "muhtemelen" (%70 doğru), Sv 25'ten itibaren ya da sefere Kâşif kahraman katılırsa kesin.
   "Otomatik" seçili kalırsa görünen düşman taktiğini yenen taktik seçilir; bilgi yoksa taktiksiz gidilir.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. */

const TAK = {
  kalkan: { i: '🛡️', n: ['Kalkan duvarı', 'Shield wall'], yener: 'ok' },
  kanat: { i: '🐎', n: ['Kanat saldırısı', 'Flank attack'], yener: 'kalkan' },
  ok: { i: '🏹', n: ['Ok yağmuru', 'Arrow storm'], yener: 'kanat' }
};
const TAK_ARTI = .2, TAK_EKSI = .15;
function takHash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
// 17.221: HTML'de resimli taktik simgesi (ikon/tkt-<k>.webp, yoksa emoji)
function takIk(t) { return TAK[t] ? (typeof ikRes === 'function' ? ikRes('tkt-' + t, TAK[t].i) : TAK[t].i) : ''; }
function takAdH(t) { return TAK[t] ? takIk(t) + ' ' + kkL(TAK[t].n[0], TAK[t].n[1]) : kkL('Taktiksiz', 'No tactic'); }
function takAd(t) { return TAK[t] ? TAK[t].i + ' ' + kkL(TAK[t].n[0], TAK[t].n[1]) : kkL('Taktiksiz', 'No tactic'); }
// her hedefin taktiği belirli: dalga numarası, lordun kademesi ya da güne göre
function takAnahtar(kind, target) {
  const gun = Math.floor(Date.now() / 864e5);
  if (kind === 'wave') return 'w' + (S.wave || 1);
  if (kind === 'lord') { const l = (S.lords || []).find(function (x) { return x.id === target; }); return 'l' + target + ':' + ((l && l.tier) || 1); }
  if (kind === 'boss') return 'b' + ((S.boss && S.boss.tier) || 1) + ':' + gun;
  return kind + ':' + target + ':' + gun;
}
function takDusman(kind, target) { const ks = Object.keys(TAK); return ks[takHash(takAnahtar(kind, target)) % 3]; }
// keşif: 'yok' | 'muhtemel' | 'kesin'
function takBilgi() { const t = S.lv.tower || 0, ks = typeof kahSeciliList === 'function' ? (typeof kahIleBas === 'function' ? kahIleBas(kahSeciliList()) : kahSeciliList()) : []; return ks.some(function (h) { return h.s === 'kasif'; }) || (typeof komkGor === 'function' && komkGor()) || t >= 25 ? 'kesin' : t >= 10 ? 'muhtemel' : 'yok'; }
// oyuncunun gördüğü düşman taktiği (muhtemelse %70 doğru; aynı hedefte hep aynı tahmin)
function takGorunen(kind, target) {
  const b = takBilgi(), d = takDusman(kind, target); if (b === 'yok') return null;
  if (b === 'kesin' || takHash(takAnahtar(kind, target) + 'g') % 10 < 7) return { t: d, b: b };
  const ks = Object.keys(TAK).filter(function (x) { return x !== d; }); return { t: ks[takHash(takAnahtar(kind, target) + 'h') % 2], b: b };
}
function takSonuc(ben, dus) { if (!TAK[ben] || !TAK[dus]) return 0; return TAK[ben].yener === dus ? 1 : TAK[dus].yener === ben ? -1 : 0; }
function takCarp(ben, dus) { const s = takSonuc(ben, dus); return s > 0 ? 1 + TAK_ARTI + (typeof komkTaktik === 'function' ? komkTaktik() : 0) : s < 0 ? 1 - TAK_EKSI : 1; }
function takSecim() { return S.takSon || 'oto'; }
function takCoz(sec, kind, target) {
  if (sec && sec !== 'oto') return sec;
  const g = takGorunen(kind, target); if (!g) return 'yok';
  return Object.keys(TAK).find(function (k) { return TAK[k].yener === g.t; });
}
function takHedef(e) {
  if (!e) return null;
  if (e.k === 'wave') return ['wave', null];
  if (e.k === 'ter') return ['ter', e.id];
  if (e.k === 'lord') return ['lord', e.l.id];
  if (e.k === 'boss') return ['boss', null];
  if (e.k === 'obj' && e.o.k === 'camp') return ['obj', e.o.id];
  return null;
}
// hedef kartındaki taktik satırı
function takSecHtml(e) {
  const h = takHedef(e); if (!h) return '';
  const sec = takSecim(), ben = takCoz(sec, h[0], h[1]), g = takGorunen(h[0], h[1]);
  const dg = function (k, ic, ad) { return '<button class="sm' + (sec === k ? '' : ' g') + '" data-tak="' + k + '" title="' + kkEsc(ad) + '">' + ic + (k === 'oto' ? ' ' + kkL('Otomatik', 'Auto') : '') + '</button>'; };
  let s = '<div class="taksec"><b>' + kkL('Taktik', 'Tactic') + '</b><span class="btns" style="gap:4px;flex-wrap:wrap">' + dg('oto', '✨', kkL('Görünen düşman taktiğini yenen taktik', 'The tactic that beats the enemy tactic you can see')) +
    Object.keys(TAK).map(function (k) { return dg(k, takIk(k), kkL(TAK[k].n[0], TAK[k].n[1])); }).join('') + '</span>';
  s += '<small class="takd">' + kkL('Düşman: ', 'Enemy: ') + (g ? (g.b === 'muhtemel' ? kkL('muhtemelen ', 'probably ') : '') + takAdH(g.t) + (g.b === 'muhtemel' ? kkL(' (Gözcü kulesi Sv 25 ile kesinleşir)', ' (certain from Watchtower Lv 25)') : '') : kkL('bilinmiyor — Gözcü kulesi Sv 10 ya da Kâşif kahraman gerekir', 'unknown — needs Watchtower Lv 10 or a Pathfinder hero')) + '</small>';
  const sn = g ? takSonuc(ben, g.t) : 0;
  s += '<small class="takr ' + (sn > 0 ? 'iyi' : sn < 0 ? 'kot' : '') + '">' + kkL('Seçimin: ', 'Your pick: ') + takAdH(ben) + (g ? ' · ' + (sn > 0 ? kkL('düşmanı yener, güç +%' + Math.round((takCarp(ben, g.t) - 1) * 100), 'beats the enemy, power +' + Math.round((takCarp(ben, g.t) - 1) * 100) + '%') : sn < 0 ? kkL('düşmana yenilir, güç −%15', 'loses to the enemy, power −15%') : kkL('üstünlük yok', 'no edge')) : '') + '</small>';
  s += '<small class="takk">🛡️ › 🏹 › 🐎 › 🛡️</small></div>';
  return s;
}
// sefer çözülürken (kkIcOnce) ve kart çizilirken kullanılan çarpan
function takCarpSefer(m) { return m && m.tak && m.dtak ? takCarp(m.tak, m.dtak) : 1; }
function taktikInit() {
  const st = document.createElement('style');
  st.textContent = '.taksec{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin:6px 0 2px;font-size:13px}.taksec small{flex-basis:100%;color:var(--mute)}.taksec .takr.iyi{color:var(--acc2,var(--acc));font-weight:700}.taksec .takr.kot{color:var(--lack);font-weight:700}.taksec .takk{opacity:.7;font-size:11.5px}';
  document.head.appendChild(st);
  // kart çizilirken tahmin, seçilen taktiği hesaba katsın
  const o = window.w2Card;
  if (typeof o === 'function' && !o._tak) {
    const w = function () {
      let e = null; try { if (window.selKind && window.selKind !== 'none') e = wEnts().find(wSelIs); } catch (x) { }
      const h = takHedef(e); let c = null;
      if (h) { const g = takGorunen(h[0], h[1]), ben = takCoz(takSecim(), h[0], h[1]); if (g) c = takCarp(ben, g.t); }
      // tahmin, seçilen kahramanları ve hedef türünü de hesaba katsın
      const once = window._takCarp, k0 = window._kahAktif, t0 = window._kkHedefTur;
      window._takCarp = c;
      try { let ks = typeof kahSeciliList === 'function' ? kahSeciliList() : []; if (typeof kahIleBas === 'function') ks = kahIleBas(ks); window._kahAktif = ks; /* 17.302 */ window._kkHedefTur = e ? (e.k === 'obj' ? (e.o && e.o.ej ? 'ejder' : 'obj') : e.k) : null; } catch (x) { }
      _kkPG.t = 0; // 17.376: düşman tabanı bu birliğin komutanlarıyla hesaplansın (sefer çözülürkenki gibi)
      try { return o.apply(this, arguments); } finally { _kkPG.t = 0; window._takCarp = once; window._kahAktif = k0; window._kkHedefTur = t0; }
    };
    w._tak = 1; window.w2Card = w;
  }
}
