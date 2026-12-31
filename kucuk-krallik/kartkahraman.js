/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Komutan kartları = kahramanlar
   Rastgele kahramanlar kalktı; sahip olunan her komutan kartı sefere katılabilen bir kahramandır.
   · Sınıf karttan gelir (KKH_SINIF): Kuşatmacı, Savaşçı, Kâşif, Yağmacı, Muhafız — sınıf etkisi kahramandaki gibi.
   · Seviye kartın seviyesidir (tavan yıldız ve uyanışa bağlı, komkCap). Zaferler deneyim verir; bilgi kitabı ve rütbe kartları da yükseltir.
   · Seferde kartın kendi özel yeteneği de çalışır (baş komutan değilse; baş komutanınki zaten her savaşta etkin).
   · Binaya görevlendirme kartla yapılır; seferdeki kart binada çalışmayı sürdürür.
   · Eski kahramanlar bir kez kaldırılır, alış ve eğitim bedelleri altın olarak iade edilir (S.kahTas).
   Bu dosya icerik.js, gorsel.js ve komutan.js'ten SONRA yüklenir ve kahraman işlevlerinin bir kısmını yeniden tanımlar. */

const KKH_SINIF = {
  fatih: 'kusatmaci', timur: 'kusatmaci',
  cengiz: 'kasif', suntzu: 'kasif', yavuz: 'kasif', halid: 'kasif', elcid: 'kasif',
  kanuni: 'yagmaci', barbaros: 'yagmaci', attila: 'yagmaci', boudica: 'yagmaci',
  selahaddin: 'muhafiz', jeanne: 'muhafiz', yisunsin: 'muhafiz',
  hardrada: 'yagmaci', kiros: 'kasif', zhuge: 'kasif', vercingetorix: 'muhafiz', demetrius: 'kusatmaci', zizka: 'muhafiz', gustav: 'kusatmaci'
}; // listede olmayanlar Savaşçı

function kkhKart(id) { try { return komk().k[id] || null; } catch (e) { return null; } }
function kkhNesne(id) {
  const def = komkDef(id), h = { id: 'k_' + id, kart: id, ad: komkAd(def), s: KKH_SINIF[id] || 'savasci' };
  Object.defineProperty(h, 'sv', { enumerable: true, get: function () { const c = kkhKart(id); return (c && c.sv) || 1; }, set: function (v) { const c = kkhKart(id); if (c) c.sv = Math.max(1, Math.min(komkCap(c), v)); } });
  Object.defineProperty(h, 'xp', { enumerable: true, get: function () { const c = kkhKart(id); return (c && c.hx) || 0; }, set: function (v) { const c = kkhKart(id); if (c) c.hx = v; } });
  Object.defineProperty(h, 'gorev', { enumerable: true, get: function () { const c = kkhKart(id); return (c && c.gorev) || null; }, set: function (v) { const c = kkhKart(id); if (c) { if (v) c.gorev = v; else delete c.gorev; } } });
  return h;
}
/* eski rastgele kahramanları kaldır, bedellerini iade et (bir kez) */
function kkhTasi() {
  if (S.kahTas) return; S.kahTas = 1;
  const eski = Array.isArray(S.kahr) ? S.kahr.filter(function (h) { return h && !h.kart; }) : [];
  if (!eski.length) return;
  let g = 0;
  eski.forEach(function (h, i) { g += KAHCOST[i] || 0; for (let s = 1; s < (h.sv || 1); s++) g += kahEgitCost(s); });
  S.g = (S.g || 0) + g;
  const m = '🎴 ' + kkL('Kahramanlar artık komutan kartların: ' + eski.map(function (h) { return h.ad; }).join(', ') + ' emekliye ayrıldı, ' + fmt(g) + ' altın iade edildi.', 'Heroes are now your commander cards: ' + eski.map(function (h) { return h.ad; }).join(', ') + ' retired, ' + fmt(g) + ' gold refunded.');
  try { postaEkle('krallik', m, kkL('Seferlerde artık komutan kartlarını seçersin. Kartın sınıfı, seviyesi ve özel yeteneği seferde etkili olur.', 'You now pick commander cards for marches. Their class, level and special skill apply on the march.'), { ik: '🎴' }); } catch (e) { }
  setTimeout(function () { try { toast(m); } catch (e) { } }, 1500);
}
function kahListe() {
  if (typeof S === 'undefined' || !S) return [];
  kkhTasi();
  if (!S.komutan || typeof komk !== 'function') { if (!Array.isArray(S.kahr) || S.kahr.length) S.kahr = []; return S.kahr; }
  const K = komk(), ids = Object.keys(K.k || {}).filter(function (id) { return id !== 'eski' && komkDef(id) && !komkDef(id).eski; });
  const sig = ids.join(',');
  if (Array.isArray(S.kahr) && S.kahr._kk === sig && S.kahr._S === S) return S.kahr;
  const L = ids.map(kkhNesne);
  L._kk = sig; L._S = S; S.kahr = L; return L;
}
function kahSirali() {
  return kahListe().slice().sort(function (a, b) { return (b.sv - a.sv) || ((komkDef(b.kart).r || 0) - (komkDef(a.kart).r || 0)); });
}
function kahIkon(h, cls) {
  if (h && h.kart) { const def = komkDef(h.kart); return KOMK_RESIM[h.kart] ? '<img class="' + (cls || 'kahp') + '" src="kucuk-krallik/komutan/' + h.kart + '.webp" alt="" loading="lazy" decoding="async">' : (def.i || '') + ' '; }
  return typeof kahIk === 'function' ? kahIk(h, cls) : ((KAHS[h.s] || {}).i || '') + ' ';
}
function kahAd(h) { return h.ad + ' · ' + kkL(KAHS[h.s].n, KAHS[h.s].ne); }
function kahAl() { }
function kahEgit() { }
function kahXp(h, n) {
  if (!h) return; const c = h.kart ? kkhKart(h.kart) : null, mx = c ? komkCap(c) : KAHSV; if (h.sv >= mx) return;
  h.xp = (h.xp || 0) + n;
  if (h.xp >= kahGerek(h.sv)) { h.xp = 0; const sv0 = h.sv; h.sv = h.sv + 1; const m = KAHS[h.s].i + ' ' + kkL(h.ad + ' seferlerde pişti: Sv ' + h.sv, h.ad + ' grew from the marches: Lv ' + h.sv); try { kkOlay(m); postaEkle('krallik', m, kahEtki(h), { ik: KAHS[h.s].i }); } catch (e) { } kahUnvanKontrol(h, sv0); }
}
// seferdeki kart da binadaki görevini sürdürür
function kahGorevCarp(r, u) {
  try {
    if (typeof kahGorevAcik === 'function' && !kahGorevAcik()) return 1;
    let m = 1;
    kahListe().forEach(function (h) {
      const g = KAHG[h.gorev]; if (!g || g[0] !== r) return;
      if (r === 'egit' && u && u !== h.gorev) return;
      const x = kahGorevOran(h);
      m *= (r === 'insa' || r === 'aras' || r === 'egit') ? 1 / (1 + x) : 1 + x;
    });
    return m;
  } catch (e) { return 1; }
}
// baş komutan her savaşta zaten etkin: sefere ayrıca seçilmez
function kahBasKom(h) { return false; } // 17.302: baş komutan kalktı (RoK düzeni); komk().ak artık kale komutanı, sefere kendiliğinden katılmaz
// baş komutanın kahraman kaydı; seçili listeye eklenmiş hali (sınıf etkisi her seferde etkin)
function kahBasKomH() { return null; }
function kahIleBas(L) { L = (L || []).slice(); const b = kahBasKomH(); if (b && L.indexOf(b) < 0) L.push(b); return L; }
function kahSecHtml() {
  const L = kahSirali(); if (!L.length) return '';
  const sec = kahSeciliList(), n = kahSlot(), ids = sec.map(function (h) { return h.id; });
  let h = '<div class="kahsec"><b>' + kkL('Komutanlar', 'Commanders') + ' <small>' + sec.length + '/' + n + '</small></b><span class="btns" style="gap:4px;flex-wrap:wrap"><button class="sm' + (sec.length ? ' g' : '') + '" data-kahs="">' + kkL('Yok', 'None') + '</button>' + L.map(function (x) {
    const mg = kahMesgul(x.id);
    if (kahBasKom(x)) return '<button class="sm g kahbk" disabled title="' + kkL('Baş komutan: yeteneği zaten her savaşta etkin', 'Commander-in-chief: skill already active in every battle') + '">' + kahIkon(x, 'uik') + kkEsc(x.ad) + ' <small>👑 ' + kkL('Baş komutan', 'Commander') + '</small></button>';
    return '<button class="sm' + (ids.indexOf(x.id) >= 0 ? '' : ' g') + '" data-kahs="' + x.id + '"' + (mg ? ' disabled title="' + kkL('Seferde', 'On a march') + '"' : ' title="' + kkEsc(kahEtki(x)) + '"') + '>' + kahIkon(x, 'uik') + kkEsc(x.ad) + ' <small>' + KAHS[x.s].i + kkL('Sv', 'Lv') + x.sv + '</small>' + (mg ? ' ⏳' : '') + '</button>';
  }).join('') + '</span>';
  if (sec.length) h += '<small class="kahet">' + sec.map(function (x) { const ek = komkOzelMetin(komkDef(x.kart), kkhKart(x.kart)).join(' · '); return KAHS[x.s].i + ' ' + kkEsc(kahEtki(x)) + (ek ? ' · ' + kkEsc(ek) : ''); }).join('<br>') + '</small>';
  { const bk = kahBasKomH(); if (bk) h += '<small class="kahet">👑 ' + kkEsc(bk.ad) + kkL(' her seferde kendiliğinden katılır (sefere ayrıca seçilmez): ', ' joins every march by itself (not picked separately): ') + KAHS[bk.s].i + ' ' + kkEsc(kahEtki(bk)) + kkL(' · özel yeteneği de her savaşta etkin', ' · its special skill is active in every battle too') + '</small>'; }
  if (n < 4) h += '<small class="kahet">' + kkL(n === 1 ? 'Krallık çağında bir sefere 2 komutan katılabilir.' : n === 2 ? 'İmparatorluk çağında bir sefere 3 komutan katılabilir.' : 'Hanedanlık çağında bir sefere 4 komutan katılabilir.', n === 1 ? 'From the Kingdom age 2 commanders can join a march.' : n === 2 ? 'From the Empire age 3 commanders can join a march.' : 'From the Dynasty age 4 commanders can join a march.') + '</small>';
  return h + '</div>';
}
function kahKartHtml() {
  if (!kahAcik()) return '<p class="eff" style="margin:0">' + kkL('Seferlere komutan kartların katılır; ilk komutanını işe alınca açılır.', 'Your commander cards join marches; unlocks once you hire your first commander.') + '</p>';
  const L = kahSirali(), n = kahSlot();
  let h = '<p class="eff" style="margin:0 0 8px">' + kkL('Komutan kartların aynı zamanda sefer kahramanlarındır. Ordu › Birlikler’de birliğe koy: bir birliğe şu an en çok ' + n + ' komutan katılır, 1. yerdeki lider olur (Krallık 2, İmparatorluk 3, Hanedanlık 4). Sınıf etkisi ve kartın özel yeteneği seferde çalışır; her zafer deneyim kazandırır (Sv 10 Kıdemli, 25 Usta, 40 Efsane). Binada çalıştırmak için binanın kartındaki 🦸 satırına dokun; seferdeyken de çalışmayı sürdürür.',
    'Your commander cards are also your march heroes. Put them in a squad (Army › Squads): up to ' + n + ' join a march now, the 1st slot leads (Kingdom 2, Empire 3, Dynasty 4). Their class effect and special skill apply on the march; every victory gives experience (Lv 10 Veteran, 25 Master, 40 Legend). To work a building tap its 🦸 line; they keep working while on a march.') + '</p>';
  if (!L.length) return h + '<p class="eff">' + kkL('Henüz kartın yok: Komutan kartları bölümünden çağır.', 'No cards yet: draw some in Commander cards.') + '</p>';
  // 17.389: üçlü portre kutuları; etki, zafer ve bina görevi pencerede
  h += '<div class="kutg kut3">' + L.map(function (x) {
    const mg = kahMesgul(x.id), c = kkhKart(x.kart), cap = c ? komkCap(c) : KAHSV, mx = x.sv >= cap;
    return kutuT({ ac: 'kah:' + x.id, cls: 'kahk', res: kahIkon(x, 'kahkr'), ad: kkEsc(x.ad), kose: kkL('Sv ', 'Lv ') + x.sv, sol: (mg ? '⏳' : '') + (x.gorev && KAHG[x.gorev] ? '🏠' : ''),
      alt: KAHS[x.s].i + ' ' + kkL(KAHS[x.s].n, KAHS[x.s].ne), not: mx ? '' : '<span class="kutb"><i style="width:' + Math.round((x.xp || 0) / kahGerek(x.sv) * 100) + '%"></i></span>' });
  }).join('') + '</div>';
  h += '<p class="eff" style="margin:6px 0 0"><small>' + Object.keys(KAHS).map(function (s) { return KAHS[s].i + ' <b>' + kkL(KAHS[s].n, KAHS[s].ne) + '</b>: ' + kkL(KAHS[s].d, KAHS[s].de); }).join('<br>') + '</small></p>';
  return h;
}
KUTU_PEN.kah = function (id) {
  const x = kahListe().find(function (h) { return h.id === id; }); if (!x) return null;
  const c = kkhKart(x.kart), cap = c ? komkCap(c) : KAHSV, mx = x.sv >= cap, need = kahGerek(x.sv), un = kahUnvanAd(x), ek = komkOzelMetin(komkDef(x.kart), c).join(' · ');
  return { b: kkEsc(x.ad), h: '<div class="kupr">' + kahIkon(x, 'kahkr') + '</div><div class="kups"><span>' + KAHS[x.s].i + ' ' + kkL(KAHS[x.s].n, KAHS[x.s].ne) + '</span><span>' + kkL('Sv ', 'Lv ') + x.sv + '/' + cap + '</span>' + (un ? '<span>' + kkEsc(un) + '</span>' : '') + (kahMesgul(x.id) ? '<span>⏳ ' + kkL('seferde', 'on a march') + '</span>' : '') + '</div>' +
    '<p class="eff">' + kkEsc(kahEtki(x)) + (ek ? '<br>' + kkEsc(ek) : '') + '</p>' +
    (mx ? '<p class="eff">' + kkL('Seviye tavanında: yıldız ya da uyanışla açılır', 'At its level cap: raise stars or awaken') + '</p>' : '<p class="eff">' + kkL('Sonraki seviye: ', 'Next level: ') + (x.xp || 0) + '/' + need + kkL(' zafer', ' wins') + '</p><span class="kutb" style="margin:0 0 10px"><i style="width:' + Math.round((x.xp || 0) / need * 100) + '%"></i></span>') +
    (x.gorev && KAHG[x.gorev] ? '<p class="eff">' + kkEsc(kahGorevMetin(x)) + '</p><button data-kahgit="' + x.gorev + '">🏠 ' + kkL('Binaya git', 'Go to building') + '</button>' : ''),
    tik: function (b) { if (b.dataset.kahgit) { kkMKapat(); gitGorev(b.dataset.kahgit); } } };
};
function kkhInit() {
  // seferdeki kartların özel yeteneği (baş komutan zaten her savaşta etkin)
  if (typeof komkOz === 'function' && !komkOz._kkh) {
    const o = komkOz;
    komkOz = function (tur) {
      const L = o.apply(this, arguments).slice();
      try {
        const A = window._kahAktif, ak = (komkAktif() || {}).id; // 17.302: lider komkAktif'ten gelir, iki kez sayılmasın
        (Array.isArray(A) ? A : A ? [A] : []).forEach(function (h) {
          if (!h || !h.kart || h.kart === ak) return; const def = komkDef(h.kart), c = kkhKart(h.kart); if (!def || !c) return;
          (typeof komkO === 'function' ? komkO(def, c) : def.o).forEach(function (x) { if (x[0] === tur) L.push({ x: KOMK_OZK * x[1] * (c.sv || 1) * komkYC(c), b: x[2], w: x[3] }); });
        });
      } catch (e) { }
      return L;
    };
    komkOz._kkh = 1;
  }
  try { kahListe(); } catch (e) { }
  try {
    if (typeof BILGI !== 'undefined') BILGI.kahraman = function () {
      return [['Sefer komutanları', 'March commanders'], [
        [['Nasıl çalışır?', 'How does it work?'], ['Sahip olduğun her komutan kartı sefere katılabilir. Ordu › Birlikler’de birliğe konur; bir birliğe Krallık’a kadar 1, Krallık’ta 2, İmparatorluk’ta 3, Hanedanlık’ta 4 komutan katılır. Seferdeki komutan başka sefere katılamaz ama binadaki görevini sürdürür.', 'Every commander card you own can join a march. Put them in a squad (Army › Squads): 1 per squad before the Kingdom, 2 in the Kingdom, 3 in the Empire, 4 in the Dynasty. A commander on a march cannot join another, but keeps working its building.']],
        [['Sınıf ve yetenek', 'Class and skill'], ['Her kartın tarihine uygun bir sınıfı vardır (Savaşçı, Yağmacı, Kâşif, Muhafız, Kuşatmacı) ve sınıf etkisi kartın seviyesiyle büyür. Kartın kendi özel yeteneği de o seferde çalışır. Kale komutanının yeteneği kalendeki savunmada da çalışır.', 'Each card has a class that fits its history (Warrior, Raider, Pathfinder, Guardian, Siege master); the class effect grows with the card level. The card’s own special skill also works on that march. The castle commander’s skill also works when defending your castle.']],
        [['Seviye', 'Level'], ['Zaferler deneyim kazandırır (bir sonraki seviye için seviye + 2 zafer); bilgi kitabı ve rütbe kartlarıyla da yükselir. Tavanı kartın yıldızı ve uyanışı belirler. Sv 10 Kıdemli, 25 Usta, 40 Efsane unvanı etkileri artırır.', 'Victories give experience (level + 2 victories for the next level); training points and rank cards also raise it. The cap depends on the card’s stars and awakening. Lv 10 Veteran, 25 Master and 40 Legend boost the effects.']]]];
    };
  } catch (e) { }
  // Komutan sekmesindeki başlık
  try { document.querySelectorAll('[data-bk="kahraman"],[data-bk="kahramanlar"]').forEach(function (h2) { const t = h2.firstChild; if (t && t.nodeType === 3) t.textContent = kkL('Sefer komutanları ', 'March commanders '); }); } catch (e) { }
}
