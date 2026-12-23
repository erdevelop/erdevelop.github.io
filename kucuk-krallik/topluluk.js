/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Topluluk: lonca yardımı, lonca sohbeti, aylık fatihler
   · Lonca yardımı: süren inşaatların loncaya "yardım isteği" olarak görünür. Bir üyenin her yardımı kalan süreyi
     %3 (en az 1 dk) kısaltır; bir isteğe en çok 10 yardım. Yardım eden günde 30 yardıma kadar biraz altın kazanır.
   · Lonca sohbeti: loncadaki herkesin son mesajları tek akışta. Hazır mesajlar (TY_HAZIR) kimliğiyle { t, k }, 17.153'ten beri
     serbest yazı da { t, m } (en çok 140 harf) yazılır. Serbest yazı suzgec.js skKotu ile hem gönderirken hem gösterirken denetlenir.
     Ana ekrandaki sohbet şeridi ve penceresi sohbet.js'te.
   · Aylık fatihler: bu ay yenilen düşman askeri sayısı; yayınlanan krallıklar arasında sıralama.
   Veriler lonca belgesinde her üyenin kendi satırına yazılır (guilds/{kod}.uyeler.{uid}.yi / .yv / .msj) — lonca hedefi ve
   araştırmalarıyla aynı yol; yeni koleksiyon ya da kural gerekmez. Aylık sayı krallık kaydına (kingdoms/{uid}.ol, .olAy) eklenir.
   Ana oyun betiğinden ÖNCE yüklenir; yalnızca tanımlar içerir. toplulukInit, icerikInit içinden çağrılır. */

const TY_ISTEK_MIN = 3 * 60 * 1000;   // bundan kısa inşaat için yardım istenmez
const TY_MAX = 10, TY_GUN = 30, TY_MSJ = 6;
function tyKod() { try { return (kAyar && kAyar.lonca) || ''; } catch (e) { return ''; } }
function ty() {
  const g = tyKod();
  if (!S.ty || S.ty.g !== g) S.ty = { g: g, yv: {}, al: {}, gun: 0, gn: 0, msj: [], ist: [], akis: [], son: 0, gor: 0, tR: 0, yazB: 1 };
  if (!S.ty._hz) { S.ty._hz = 1; S.ty.msj = tyMsjTemiz(S.ty.msj); S.ty.akis = (S.ty.akis || []).filter(function (x) { return x && (TY_HM[x.k] || typeof x.m === 'string'); }); S.ty.bld = (S.ty.bld || []).map(function (b) { return { u: b.u, t: b.t, k: TY_HM[b.k] ? b.k : '' }; }); S.ty.yazB = 1; } // eski serbest metinler buluttan da silinsin
  return S.ty;
}
/* ---------- yardım ---------- */
function tyIsteklerim() {
  const now = Date.now(), L = [];
  for (const k in (S.up || {})) { const e = S.up[k]; if (D[k] && e - now > TY_ISTEK_MIN) L.push({ id: k + ':' + ((S.lv[k] || 0) + 1), k: k, lv: (S.lv[k] || 0) + 1, e: Math.round(e) }); }
  return L.slice(0, 5);
}
function tyYardimEt(uid, id) {
  const T = ty(), gun = Math.floor(Date.now() / 864e5);
  if (T.gun !== gun) { T.gun = gun; T.gn = 0; }
  const a = T.yv[uid] || (T.yv[uid] = []); if (a.indexOf(id) >= 0) return false;
  a.push(id); if (a.length > 12) a.splice(0, a.length - 12);
  T.gn++;
  if (T.gn <= TY_GUN) { const g = typeof kkOdul === 'function' ? kkOdul('g', 20, .5) : 20; S.g = (S.g || 0) + g; if (S.st) S.st.g = (S.st.g || 0) + g; }
  T.yazB = 1; return true;
}
function tyHepsineYardim() {
  const T = ty(); let n = 0;
  (T.ist || []).forEach(function (r) { if (!r.ben && !r.ettim && tyYardimEt(r.uid, r.id)) { r.ettim = 1; n++; } });
  if (!n) return toast(kkL('Yardım bekleyen yok', 'Nobody needs help'));
  try { sfx('coin'); } catch (e) { }
  toast('🤝 ' + kkL(n + ' yardım yapıldı' + (T.gn <= TY_GUN ? ' · altın kazandın' : ''), n + ' helps sent' + (T.gn <= TY_GUN ? ' · gold earned' : '')));
  save(); tyRender(); tySenk(true);
}
// gelen yardımları süreye uygula
function tyUygula(gelen) {
  const T = ty(), now = Date.now(); let top = 0, ad = [];
  Object.keys(gelen).forEach(function (id) {
    const n = Math.min(TY_MAX, gelen[id]), eski = T.al[id] || 0; if (n <= eski) return;
    const k = id.split(':')[0], hedef = +id.split(':')[1];
    T.al[id] = n;
    if (!S.up || !S.up[k] || (S.lv[k] || 0) + 1 !== hedef) return;
    for (let i = eski; i < n; i++) { const kal = S.up[k] - Date.now(); if (kal <= 0) break; S.up[k] -= Math.max(60000, kal * .03); top++; }
    ad.push(kkT(D[k].n));
  });
  Object.keys(T.al).forEach(function (id) { const k = id.split(':')[0]; if (!S.up || !S.up[k]) delete T.al[id]; });
  if (top) { try { kkOlay('🤝 ' + kkL('Loncadan ' + top + ' yardım geldi: ' + ad.join(', '), top + ' guild helps arrived: ' + ad.join(', '))); } catch (e) { } toast('🤝 ' + kkL('Loncan ' + top + ' kez yardım etti, inşaat hızlandı', 'Your guild helped ' + top + ' times, building sped up')); }
  return top;
}
/* ---------- hazır mesajlar ---------- */
// 16.19: serbest yazı yok; oyuncu yalnız bu listeden seçer. Belgeye yalnız kimlik (k) yazılır, metin her cihazda
// o cihazın dilinde bu listeden kurulur (ileride yeni dil eklemek için yalnız buraya çeviri eklenir).
// Kimlikler kalıcıdır: değiştirme ya da silme (eski mesajlar görünmez olur); yeni mesaj eklemek serbesttir.
const TY_HAZIR = [
  [['👋 Selamlaşma', '👋 Greetings'], [
    ['selam', '👋 Selam!', '👋 Hello!'],
    ['gunaydin', '☀️ Günaydın!', '☀️ Good morning!'],
    ['iyiaksam', '🌆 İyi akşamlar!', '🌆 Good evening!'],
    ['iyigece', '🌙 İyi geceler, yarın görüşürüz', '🌙 Good night, see you tomorrow'],
    ['hosgeldin', '🎉 Loncaya hoş geldin!', '🎉 Welcome to the guild!'],
    ['buradayim', '🙋 Buradayım', '🙋 I’m here'],
    ['aktifvar', '❓ Aktif olan var mı?', '❓ Anyone online?'],
    ['gidiyorum', '🚪 Çıkmam gerek, sonra gelirim', '🚪 I have to go, back later'],
    ['iyioyun', '🍀 İyi oyunlar!', '🍀 Have a good game!']]],
  [['💬 Cevaplar', '💬 Replies'], [
    ['tamam', '👍 Tamam', '👍 OK'],
    ['evet', '✅ Evet', '✅ Yes'],
    ['hayir', '❌ Hayır', '❌ No'],
    ['belki', '🤔 Belki', '🤔 Maybe'],
    ['tesekkur', '🙏 Teşekkürler!', '🙏 Thank you!'],
    ['rica', '😊 Rica ederim', '😊 You’re welcome'],
    ['bekle', '⏳ Bir dakika bekleyin', '⏳ Wait a minute'],
    ['geliyorum', '🏃 Geliyorum!', '🏃 On my way!'],
    ['kusura', '🙇 Kusura bakmayın', '🙇 Sorry'],
    ['tebrik', '👏 Tebrikler!', '👏 Congratulations!'],
    ['harika', '🤩 Harika!', '🤩 Awesome!'],
    ['haha', '😄 Haha', '😄 Haha']]],
  [['⚔️ Savaş', '⚔️ Battle'], [
    ['dusman', '⚠️ Düşman geliyor, hazırlanın!', '⚠️ Enemy incoming, get ready!'],
    ['saldiri', '🛡️ Saldırı altındayım, yardım edin!', '🛡️ I’m under attack, help!'],
    ['saldiralim', '⚔️ Hadi saldıralım!', '⚔️ Let’s attack!'],
    ['birlikte', '🤝 Aynı hedefe birlikte saldıralım', '🤝 Let’s hit the same target together'],
    ['hazir', '🗡️ Ordum hazır', '🗡️ My army is ready'],
    ['hazirdegil', '⛺ Ordum henüz hazır değil', '⛺ My army is not ready yet'],
    ['bekleyin', '✋ Saldırmayın, bekleyin', '✋ Hold, don’t attack yet'],
    ['geri', '🏳️ Geri çekilin!', '🏳️ Retreat!'],
    ['savunma', '🏰 Savunmayı güçlendirin', '🏰 Strengthen your defences'],
    ['asker', '🏹 Asker eğitin', '🏹 Train troops'],
    ['haydut', '🏕️ Haritada haydut kampı var', '🏕️ There is a bandit camp on the map'],
    ['zafer', '🏆 Zafer bizim!', '🏆 Victory is ours!'],
    ['kaybettim', '💔 Savaşı kaybettim', '💔 I lost the battle']]],
  [['🏗️ Yardım ve inşaat', '🏗️ Help and building'], [
    ['yardim', '🏗️ İnşaatıma yardım eder misiniz?', '🏗️ Could you help my build?'],
    ['yardimettim', '🤝 Herkese yardım ettim', '🤝 I helped everyone'],
    ['yardimbak', '👀 Yardım isteklerine bakın', '👀 Check the help requests'],
    ['caga', '🏛️ Yeni çağa geçtim!', '🏛️ I reached a new age!'],
    ['arastirma', '📜 Araştırma yapıyorum', '📜 I’m researching'],
    ['nasil', '❔ Bunu nasıl yapacağımı bilmiyorum', '❔ I don’t know how to do this']]],
  [['📦 Kaynak ve bağış', '📦 Resources and donations'], [
    ['bagis', '💰 Loncaya bağış yapalım', '💰 Let’s donate to the guild'],
    ['bagisyaptim', '🎁 Loncaya bağış yaptım', '🎁 I donated to the guild'],
    ['hedef', '🎯 Haftalık lonca hedefine katkı verelim', '🎯 Let’s push the weekly guild goal'],
    ['odun', '🪵 Odun lazım', '🪵 I need wood'],
    ['tas', '🪨 Taş lazım', '🪨 I need stone'],
    ['demir', '⛓️ Demir lazım', '⛓️ I need iron'],
    ['yemek', '🍞 Yemek lazım', '🍞 I need food'],
    ['su', '💧 Su lazım', '💧 I need water'],
    ['altin', '🪙 Altın lazım', '🪙 I need gold'],
    ['depo', '📦 Depom doldu', '📦 My storage is full'],
    ['tuccar', '⚖️ Tüccarda iyi fiyat var', '⚖️ The merchant has a good price']]],
  [['🏰 Lonca', '🏰 Guild'], [
    ['davet', '📨 Arkadaşlarınızı loncaya davet edin', '📨 Invite your friends to the guild'],
    ['siralama', '📈 Sıralamada yükseliyoruz!', '📈 We’re climbing the ranking!'],
    ['aktifolun', '🔔 Her gün girip yardım edelim', '🔔 Let’s log in daily and help'],
    ['birlik', '💪 Birlikte güçlüyüz!', '💪 Together we are strong!']]]
];
const TY_HM = {}; TY_HAZIR.forEach(function (g) { g[1].forEach(function (x) { TY_HM[x[0]] = x; }); });
function tyHazirMetin(k) { const x = TY_HM[k]; return x ? kkL(x[1], x[2]) : ''; }
function tyMsjTemiz(L) {
  L = (Array.isArray(L) ? L : []).filter(function (x) { return x && (TY_HM[x.k] || (typeof x.m === 'string' && x.m)); });
  let rn = 0; // 17.311: paylaşılan savaş raporu (r) yalnız son 2 mesajda kalır, lonca belgesi şişmesin
  const O = L.map(function (x) { return TY_HM[x.k] ? { t: +x.t || 0, k: x.k } : { t: +x.t || 0, m: String(x.m).slice(0, 140) }; });
  for (let i = L.length - 1; i >= 0; i--) if (O[i].m && typeof L[i].r === 'string' && L[i].r.length <= 3000 && rn < 2) { O[i].r = L[i].r; rn++; }
  return O;
}
// akıştaki bir mesajın görünen metni; süzgece takılan serbest yazı için '' (gösterilmez)
function tyMetin(x) { if (!x) return ''; if (x.m != null) { const m = String(x.m).slice(0, 140); return typeof skKotu === 'function' && skKotu(m) ? '' : m; } return tyHazirMetin(x.k); }
function tyGorunur(x) { const M = tySus(); return x.ben || (!M[x.u] && !x.bb && (x.bn || 0) < TY_GIZLE); }
function tyHazirPencere() {
  kkMAc('💬 ' + kkL('Loncana mesaj gönder', 'Message your guild'),
    '<div class="tyh">' + TY_HAZIR.map(function (g) { return '<b>' + kkL(g[0][0], g[0][1]) + '</b><div>' + g[1].map(function (x) { return '<button class="sm g" data-tyh="' + x[0] + '">' + kkEsc(kkL(x[1], x[2])) + '</button>'; }).join('') + '</div>'; }).join('') + '</div>' +
    '<p class="eff" style="margin:10px 0 0"><small>' + kkL('Dokunduğun mesaj hemen loncaya gider ve her üyeye kendi dilinde görünür.', 'The message you tap is sent to your guild right away and shows in each member’s own language.') + '</small></p>',
    function (e, b) { if (b && b.dataset.tyh) { kkMKapat(); tyMesajGonder(b.dataset.tyh); } });
}
/* ---------- sohbet ---------- */
const TY_ARA = 4000; // iki mesaj arası en az süre (art arda basmayı önler)
// 17.153: serbest yazı. Döner: '' gönderildi, yoksa kullanıcıya gösterilecek uyarı
function tyYaziGonder(ham, rap) {
  const m = typeof skHazirla === 'function' ? skHazirla(ham) : String(ham || '').trim().slice(0, 140); if (!m) return kkL('Önce bir şey yaz.', 'Type something first.');
  if (!tyKod()) return kkL('Lonca sohbeti için önce bir loncaya katıl.', 'Join a guild first to use guild chat.');
  const kt = typeof skKotu === 'function' ? skKotu(m) : ''; if (kt) return skUyari(kt);
  const T = ty(), now = Date.now();
  if (now - (T.sonG || 0) < TY_ARA) return kkL('Biraz bekle, sonra yeni mesaj gönderebilirsin.', 'Wait a moment before sending another message.');
  if ((T.msj || []).filter(function (x) { return x.m === m; }).length >= 2) return kkL('Aynı mesajı tekrar tekrar gönderme.', 'Do not send the same message over and over.');
  T.sonG = now; T.msj = tyMsjTemiz(T.msj); const o = { t: now, m: m }; if (typeof rap === 'string' && rap.length <= 3000) o.r = rap; // 17.311: paylaşılan savaş raporu
  T.msj.push(o); if (T.msj.length > TY_MSJ) T.msj.splice(0, T.msj.length - TY_MSJ);
  T.akis.push(Object.assign({ ad: kkL('Sen', 'You'), ben: 1 }, o)); T.gor = now; T.yazB = 1;
  save(); tyRender(); tySenk(true); try { if (typeof skCiz === 'function') skCiz(); } catch (e) { }
  return '';
}
function tyMesajGonder(k) {
  if (!TY_HM[k]) return;
  const T = ty(), now = Date.now();
  if (now - (T.sonG || 0) < TY_ARA) return toast(kkL('Biraz bekle, sonra yeni mesaj gönderebilirsin', 'Wait a moment before sending another message'));
  T.sonG = now; T.msj = tyMsjTemiz(T.msj); T.msj.push({ t: now, k: k }); if (T.msj.length > TY_MSJ) T.msj.splice(0, T.msj.length - TY_MSJ);
  T.akis.push({ t: now, k: k, ad: kkL('Sen', 'You'), ben: 1 }); T.gor = now; T.yazB = 1;
  save(); tyRender(); tySenk(true);
}
/* ---------- sustur ve bildir ---------- */
// Susturma yalnız bu cihazda tutulur (kAyar.sus). Bildirim, bildirenin kendi üye satırına yazılır (.bld);
// iki farklı üye aynı mesajı bildirirse mesaj herkes için gizlenir, lonca kurucusu bildirilen mesajları görür.
const TY_GIZLE = 2;
function tySus() { try { if (!kAyar.sus || typeof kAyar.sus !== 'object') kAyar.sus = {}; return kAyar.sus; } catch (e) { return {}; } }
function tySusDegis(uid, ad) { const M = tySus(); if (M[uid]) delete M[uid]; else M[uid] = String(ad || 'Lord').slice(0, 24); try { kSak(); } catch (e) { } const T = ty(); T._h = ''; tyRender(); }
function tyBildir(x) {
  const T = ty(); T.bld = T.bld || [];
  const id = x.u + ':' + x.t; if (T.bld.some(function (b) { return b.u + ':' + b.t === id; })) return toast(kkL('Bu mesajı zaten bildirdin', 'You already reported this message'));
  T.bld.push({ u: x.u, t: x.t, k: x.k || '' }); if (T.bld.length > 10) T.bld.splice(0, T.bld.length - 10);
  T.yazB = 1; save(); tyRender(); tySenk(true);
  toast('🚩 ' + kkL('Bildirildi. Mesaj senden gizlendi; lonca kurucusu görecek.', 'Reported. The message is hidden for you; the guild founder will see it.'));
}
function tyMesajPencere(i) {
  const T = ty(), x = (T.akisG || [])[i]; if (!x || x.ben || !x.u) return;
  const sus = !!tySus()[x.u];
  kkMAc('💬 ' + kkEsc(x.ad), '<p class="eff" style="margin:0 0 10px">“' + kkEsc(tyMetin(x)) + '”</p>' +
    '<div class="btns wrapb"><button class="sm g" data-tsus="1">' + (sus ? '🔊 ' + kkL('Susturmayı kaldır', 'Unmute') : '🔇 ' + kkL('Sustur', 'Mute')) + '</button><button class="sm g" data-tbil="1">🚩 ' + kkL('Bildir', 'Report') + '</button>' +
    (typeof arkEtiket === 'function' ? arkEtiket(x.u, x.ad) + '<button class="sm g" data-arkn="engel" data-u="' + kkEsc(x.u) + '" data-ad="' + kkEsc(x.ad) + '">🚫 ' + kkL('Engelle', 'Block') + '</button>' : '') + '</div>' +
    '<p class="eff" style="margin:10px 0 0"><small>' + kkL('Susturduğun kişinin mesajlarını bir daha görmezsin (yalnız bu cihazda). Bildirdiğin mesaj senden gizlenir; iki üye bildirirse herkesten gizlenir.', 'You will no longer see messages from a muted member (on this device only). A reported message is hidden for you; if two members report it, it is hidden for everyone.') + '</small></p>',
    function (e, b) { if (!b) return; if (b.dataset.tsus) { tySusDegis(x.u, x.ad); kkMKapat(); toast(sus ? kkL('Susturma kaldırıldı', 'Unmuted') : '🔇 ' + kkL(x.ad + ' susturuldu', x.ad + ' muted')); } else if (b.dataset.tbil) { kkMKapat(); tyBildir(x); } });
}
function tySusPencere() {
  const M = tySus(), ids = Object.keys(M);
  kkMAc('🔇 ' + kkL('Susturulanlar', 'Muted members'), ids.length ? ids.map(function (u) { return '<div class="tyr"><span>' + kkEsc(M[u]) + '</span><button class="sm g" data-tsk="' + kkEsc(u) + '">' + kkL('Kaldır', 'Unmute') + '</button></div>'; }).join('') : '<p class="eff">' + kkL('Susturduğun kimse yok.', 'You have not muted anyone.') + '</p>',
    function (e, b) { if (b && b.dataset.tsk) { tySusDegis(b.dataset.tsk); tySusPencere(); } });
}
function tyRaporPencere() {
  const T = ty(), R = T.rap || [];
  kkMAc('🚩 ' + kkL('Bildirilen mesajlar', 'Reported messages'), R.length ? R.map(function (x) { return '<div class="tyr"><span><b>' + kkEsc(x.ad) + '</b>: ' + kkEsc(tyMetin(x) || kkL('(süzgece takılan mesaj)', '(filtered message)')) + ' <small>' + x.n + ' ' + kkL('bildirim', x.n === 1 ? 'report' : 'reports') + '</small></span></div>'; }).join('') + '<p class="eff" style="margin:10px 0 0"><small>' + kkL('İki bildirim alan mesaj herkesten gizlenir. Kuralları çiğneyen üyeyle konuş; gerekirse yeni bir lonca kurup güvendiklerini davet et.', 'Messages with two reports are hidden for everyone. Talk to the member; if needed start a new guild and invite those you trust.') + '</small></p>' : '<p class="eff">' + kkL('Bildirilen mesaj yok.', 'No reported messages.') + '</p>');
}
/* ---------- eşitleme ---------- */
let _tyMesgul = false;
async function tySenk(zorla) {
  if (_tyMesgul || !tyKod() || typeof bulut !== 'function') return;
  const T = ty(), now = Date.now(), acik = tyAcik();
  if (!zorla && !T.yazB && now - T.tR < (acik ? 15000 : 120000)) return;
  _tyMesgul = true;
  try {
    const h = await bulut(); if (!h || !tyKod()) return;
    const ref = h.db.collection('guilds').doc(tyKod());
    const ist = tyIsteklerim(), istS = JSON.stringify(ist);
    if (T.yazB || T.istS !== istS) {
      try { await ref.set({ uyeler: { [h.uid]: Object.assign(typeof myLoncaInfo === 'function' ? myLoncaInfo() : {}, { yi: ist, yv: T.yv, msj: tyMsjTemiz(T.msj), bld: (T.bld || []).map(function (b) { return { u: b.u, t: b.t, k: b.k || '' }; }) }) } }, { merge: true }); }
      catch (e) { const s0 = await ref.get(); await kkLoncaSupur(ref, h.uid, ((s0.data() || {}).uyeler || {})[h.uid]); throw e; } // satır doluysa eskiyen alanlar silinir, sonraki denemede yazılır
      T.yazB = 0; T.istS = istS;
    }
    const snap = await ref.get(); if (!snap.exists) return;
    if (typeof kkLoncaSupur === 'function') kkLoncaSupur(ref, h.uid, ((snap.data() || {}).uyeler || {})[h.uid]);
    const gd = snap.data() || {}, uy = gd.uyeler || {}, gelen = {}, L = [], akis = [], bl = {};
    Object.keys(uy).forEach(function (id) { (Array.isArray((uy[id] || {}).bld) ? uy[id].bld : []).forEach(function (b) { if (b && b.u) { const k = b.u + ':' + b.t; (bl[k] = bl[k] || {})[id] = 1; } }); });
    const benimIst = {}; ist.forEach(function (r) { benimIst[r.id] = 1; });
    Object.keys(uy).forEach(function (id) {
      const u = uy[id] || {}, ad = id === h.uid ? kkL('Sen', 'You') : String(u.ad || 'Lord').slice(0, 24);
      (Array.isArray(u.msj) ? u.msj : []).forEach(function (x) { if (x && (TY_HM[x.k] || typeof x.m === 'string')) { const t = +x.t || 0, br = bl[id + ':' + t] || {}, o = { t: t, u: id, ad: ad, ben: id === h.uid ? 1 : 0, bn: Object.keys(br).length, bb: br[h.uid] ? 1 : 0 }; if (TY_HM[x.k]) o.k = x.k; else { o.m = String(x.m).slice(0, 140); if (typeof x.r === 'string' && x.r.length <= 3000) o.r = x.r; } akis.push(o); } });
      if (id === h.uid) return;
      ((u.yv || {})[h.uid] || []).forEach(function (rid) { if (benimIst[rid]) gelen[rid] = (gelen[rid] || 0) + 1; });
      (Array.isArray(u.yi) ? u.yi : []).forEach(function (r) {
        if (!r || !r.id || !D[r.k] || (+r.e || 0) < now) return;
        const verilen = Object.keys(uy).reduce(function (a, x) { return a + (((uy[x] || {}).yv || {})[id] || []).filter(function (q) { return q === r.id; }).length; }, 0);
        L.push({ uid: id, ad: ad, id: r.id, k: r.k, lv: r.lv, e: +r.e, n: verilen, ettim: ((T.yv[id] || []).indexOf(r.id) >= 0) ? 1 : 0 });
      });
    });
    // artık istek olmayan yardım kayıtlarını buda
    Object.keys(T.yv).forEach(function (uid) { const u = uy[uid]; const ids = (u && Array.isArray(u.yi) ? u.yi : []).map(function (r) { return r.id; }); T.yv[uid] = (T.yv[uid] || []).filter(function (q) { return ids.indexOf(q) >= 0; }); if (!T.yv[uid].length) delete T.yv[uid]; });
    L.sort(function (a, b) { return a.e - b.e; });
    T.ist = L.filter(function (r) { return r.n < TY_MAX; });
    T.benim = ist.map(function (r) { return { k: r.k, lv: r.lv, n: gelen[r.id] || 0 }; });
    akis.sort(function (a, b) { return a.t - b.t; }); T.akis = akis.slice(-30);
    T.kur = gd.kurucu === h.uid ? 1 : 0;
    T.rap = T.kur ? akis.filter(function (x) { return x.bn > 0; }).map(function (x) { return { ad: x.ad, k: x.k, m: x.m, n: x.bn }; }) : [];
    if (T.bld) { const var_ = {}; akis.forEach(function (x) { var_[x.u + ':' + x.t] = 1; }); T.bld = T.bld.filter(function (b) { return var_[b.u + ':' + b.t]; }); }
    tyUygula(gelen);
    T.tR = now; T.hata = 0; save();
  } catch (e) { T.hata = 1; T.tR = now; }
  finally { _tyMesgul = false; try { tyRender(); } catch (e) { } }
}
function tyAcik() { const el = $('tyv'); return kkGorunur(el); }
/* ---------- aylık fatihler ---------- */
function olmAy() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
function olm() { const a = olmAy(); if (!S.olm || S.olm.ay !== a) S.olm = { ay: a, n: 0 }; return S.olm; }
function olmEkle(n) { n = Math.round(n || 0); if (n > 0) olm().n += n; }
function olmBuAy() { return olm().n; }
let _olmL = null, _olmT = 0;
async function olmOku(zorla) {
  if (typeof bulut !== 'function') return; const now = Date.now(); if (!zorla && now - _olmT < 5 * 60 * 1000) return; _olmT = now;
  try {
    const h = await bulut(); if (!h) { _olmL = 'giris'; return; }
    const snap = await h.db.collection('kingdoms').orderBy('ol', 'desc').limit(40).get(); const a = olmAy(), L = [];
    snap.forEach(function (d) { const x = d.data() || {}; if (x.olAy === a && x.ol > 0) L.push({ id: d.id, ad: String(x.ad || 'Lord').slice(0, 24), arma: x.arma || '', ol: x.ol, ben: d.id === h.uid }); });
    L.sort(function (a, b) { return b.ol - a.ol; }); _olmL = L.slice(0, 10);
  } catch (e) { _olmL = 'hata'; }
  try { olmRender(); } catch (e) { }
}
function olmHtml() {
  let s = '<div class="top"><h3>' + kartIk('fatih', '⚔️') + ' ' + kkL('Bu ayın fatihleri', 'This month’s conquerors') + (typeof bilgiDugme === 'function' ? bilgiDugme('fatih') : '') + '</h3><span class="lv">' + kkL('sen: ', 'you: ') + fmt(olmBuAy()) + '</span></div>';
  if (_olmL === 'giris') return s + '<p class="eff" style="margin:0"><small>' + kkL('Sıralama için giriş yap ve krallığını yayınla.', 'Sign in and publish your kingdom to be ranked.') + '</small></p>';
  if (_olmL === 'hata') return s + '<p class="eff" style="margin:0"><small>' + kkL('Sıralama alınamadı.', 'Could not load the ranking.') + '</small></p>';
  if (!_olmL) return s + '<p class="eff" style="margin:0"><small>' + kkL('Yükleniyor…', 'Loading…') + '</small></p>';
  if (!_olmL.length) return s + '<p class="eff" style="margin:0"><small>' + kkL('Bu ay henüz kimse sıralamada değil. Savaş, krallığın buluta kaydedilince listeye girersin.', 'Nobody is ranked yet this month. Fight — you join the list when your kingdom is saved to the cloud.') + '</small></p>';
  return s + '<div class="rt"><table>' + _olmL.map(function (r, i) { return '<tr' + (r.ben ? ' style="font-weight:800;color:var(--acc2)"' : '') + '><td>' + (['🥇', '🥈', '🥉'][i] || (i + 1) + '.') + '</td><td>' + kkArma(r.arma) + kkEsc(r.ad) + '</td><td>' + fmt(r.ol) + ' ⚔️</td></tr>'; }).join('') + '</table></div><p class="eff" style="margin:6px 0 0"><small>' + kkL('Savaşta, savunmada ve kuşatmada yendiğin düşman askerleri sayılır; ay başında sıfırlanır.', 'Enemy soldiers defeated in battle, defence and sieges count; resets each month.') + '</small></p>';
}
function olmRender() { const el = $('olmv'); if (!el) return; const h = olmHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; } }
/* ---------- görünüm ---------- */
// 16.3: adı tyHtml idi; tacyolu.js'teki aynı adlı işlev bunu eziyor, sohbet kartında Taç yolu görünüyordu
function tySohbetHtml() {
  let s = '<div class="top"><h3>' + kartIk('loncayardim', '🤝') + ' ' + kkL('Lonca yardımı ve sohbet', 'Guild help and chat') + (typeof bilgiDugme === 'function' ? bilgiDugme('loncayardim') : '') + '</h3>';
  if (!tyKod()) return s + '</div><p class="eff" style="margin:0">' + kkL('Loncaya katılınca üyeler birbirinin inşaatına yardım eder ve burada sohbet edersiniz.', 'In a guild, members help each other’s builds and chat here.') + '</p>';
  const T = ty(), bek = (T.ist || []).filter(function (r) { return !r.ettim; }), now = Date.now();
  s += '<span class="lv">' + (T.gn || 0) + '/' + TY_GUN + kkL(' yardım bugün', ' helps today') + '</span></div>';
  s += '<div class="tyb"><b>' + kkL('Yardım bekleyenler', 'Waiting for help') + ' <small>' + bek.length + '</small></b>' + (bek.length ? '<button class="sm" data-ty="hep">🤝 ' + kkL('Hepsine yardım et', 'Help everyone') + '</button>' : '') + '</div>';
  s += bek.length ? bek.slice(0, 6).map(function (r) { return '<div class="tyr"><span>' + kkEsc(r.ad) + ' · ' + kkEsc(kkT(D[r.k].n)) + ' Sv ' + r.lv + ' <small>' + (typeof kkSure === 'function' ? kkSure(Math.max(0, r.e - now)) : '') + ' · ' + r.n + '/' + TY_MAX + '</small></span><button class="sm g" data-tyy="' + kkEsc(r.uid) + '" data-tyi="' + kkEsc(r.id) + '">' + kkL('Yardım', 'Help') + '</button></div>'; }).join('') : '<p class="eff" style="margin:2px 0 6px"><small>' + kkL('Şu an yardım bekleyen inşaat yok.', 'No builds waiting for help right now.') + '</small></p>';
  const B = T.benim || [];
  s += '<p class="eff" style="margin:6px 0 8px"><small>' + (B.length ? kkL('Senin isteklerin: ', 'Your requests: ') + B.map(function (r) { return kkT(D[r.k].n) + ' Sv ' + r.lv + ' (' + r.n + '🤝)'; }).join(', ') : kkL('3 dakikadan uzun süren inşaatların loncaya kendiliğinden yardım isteği olarak gider.', 'Builds longer than 3 minutes are posted to your guild automatically.')) + (T.hata ? ' · ⚠️ ' + kkL('bağlantı yok', 'offline') : '') + '</small></p>';
  const M = tySus(), G = (T.akis || []).filter(tyGorunur).slice(-12), gizli = (T.akis || []).length - (T.akis || []).filter(tyGorunur).length;
  T.akisG = G;
  s += '<div class="tys">' + (G.length ? G.map(function (x, i) { const mt = tyMetin(x); if (!mt) return '<div class="tym gz"><small style="margin:0">🚩 ' + kkL('Bir mesaj uygun olmayan söz içerdiği için gösterilmedi', 'A message was hidden for inappropriate language') + '</small></div>'; return '<div class="tym' + (x.ben ? ' ben' : '') + '"><b>' + kkEsc(x.ad) + '</b> ' + kkEsc(mt) + '<small>' + new Date(x.t).toLocaleTimeString(kkL('tr-TR', 'en-GB'), { hour: '2-digit', minute: '2-digit' }) + '</small>' + (x.ben || !x.u ? '' : '<button class="tymm" data-tym="' + i + '" aria-label="' + kkL('Sustur veya bildir', 'Mute or report') + '" title="' + kkL('Sustur veya bildir', 'Mute or report') + '">⋯</button>') + '</div>'; }).join('') : '<p class="eff" style="margin:0"><small>' + kkL('Henüz mesaj yok. İlk selamı sen ver!', 'No messages yet. Say hello first!') + '</small></p>') + '</div>';
  const nSus = Object.keys(M).length, nRap = (T.rap || []).length;
  if (gizli > 0 || nSus || nRap) s += '<p class="eff" style="margin:4px 0 0"><small>' + (gizli > 0 ? kkL(gizli + ' mesaj gizlendi', gizli + ' hidden') : '') + (nSus ? (gizli > 0 ? ' · ' : '') + '<a href="#" data-ty="sus">🔇 ' + kkL(nSus + ' susturulan', nSus + ' muted') + '</a>' : '') + (nRap ? ((gizli > 0 || nSus) ? ' · ' : '') + '<a href="#" data-ty="rap">🚩 ' + kkL(nRap + ' bildirim', nRap + (nRap === 1 ? ' report' : ' reports')) + '</a>' : '') + '</small></p>';
  s += '<div class="tyg"><button class="sm" data-ty="yaz">💬 ' + kkL('Sohbeti aç ve yaz', 'Open chat and type') + '</button><button class="sm g" data-ty="sec">' + kkL('Hazır mesaj', 'Ready message') + '</button></div>';
  s += '<p class="eff" style="margin:6px 0 0"><small>' + kkL('Kötü sözler, bağlantılar ve telefon numaraları otomatik engellenir. Hazır mesajlar her oyuncuya kendi dilinde görünür. Rahatsız eden üyeyi ⋯ ile susturabilir ya da bildirebilirsin. ', 'Bad words, links and phone numbers are blocked automatically. Ready messages show in each player’s own language. Use ⋯ on a message to mute or report a member. ') + '<a href="/gizlilik.html" target="_blank" rel="noopener">' + kkL('Gizlilik', 'Privacy') + '</a> · <a href="/kullanim.html" target="_blank" rel="noopener">' + kkL('Kurallar', 'Terms') + '</a></small></p>';
  return s;
}
function tyRender() {
  const el = $('tyv'); if (!el) return; if (!kkGorunur(el) && el._h) return;
  const h = tySohbetHtml(); if (el._h === h) return; el._h = h; el.innerHTML = h;
  const sc = el.querySelector('.tys'); if (sc) sc.scrollTop = sc.scrollHeight;
  if (tyAcik()) { ty().gor = Date.now(); }
}
function toplulukRender() { try { tyRender(); } catch (e) { } try { olmRender(); } catch (e) { } }
function toplulukInit() {
  const st = document.createElement('style');
  st.textContent = '.tyb{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:2px 0 4px}.tyb small{color:var(--mute);font-weight:600}.tyr{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 0;border-top:1px solid var(--line);font-size:13.5px}.tyr small{color:var(--mute)}' +
    '.tys{max-height:220px;overflow:auto;display:flex;flex-direction:column;gap:5px;padding:8px;border-radius:10px;background:color-mix(in srgb,var(--line) 35%,transparent)}.tym{font-size:13.5px;line-height:1.4;word-break:break-word}.tym small{margin-left:6px;color:var(--mute);font-size:11px}.tym.ben b{color:var(--acc2,var(--acc))}.tym.gz{opacity:.75;font-style:italic}#tyv .tymm{float:right;min-width:0!important;width:auto!important;height:auto!important;padding:0 6px!important;margin:-2px 0 0 4px;background:none!important;border:0!important;color:var(--mute)!important;font-size:16px;line-height:1.2;cursor:pointer;box-shadow:none!important;text-shadow:none!important}#tyv a{color:var(--acc2,var(--acc))}' +
    '.tyg{display:flex;gap:6px;margin-top:8px}.tyg button{flex:1}' +
    '.tyh{max-height:min(62vh,520px);overflow:auto;padding-right:2px}.tyh>b{display:block;margin:10px 0 6px;font-size:13px;color:var(--mute)}.tyh>b:first-child{margin-top:0}.tyh>div{display:flex;flex-wrap:wrap;gap:6px}.tyh button{width:auto!important;min-width:0!important;text-align:left;font-size:13.5px;padding:7px 10px!important;line-height:1.25}';
  document.head.appendChild(st);
  const lav = $('lav') || $('lhv') || $('loncav');
  if (lav && !$('tyv')) {
    const a = document.createElement('article'); a.className = 'card'; a.id = 'tyv';
    lav.parentNode.insertBefore(a, lav.nextSibling);
    a.addEventListener('click', function (e) {
      const l = e.target.closest('a[data-ty]'); if (l) { e.preventDefault(); return l.dataset.ty === 'sus' ? tySusPencere() : tyRaporPencere(); }
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.tym != null) return tyMesajPencere(+b.dataset.tym);
      if (b.dataset.ty === 'hep') return tyHepsineYardim();
      if (b.dataset.ty === 'sec') return tyHazirPencere();
      if (b.dataset.ty === 'yaz') { if (typeof skAc === 'function') return skAc('l'); return; }
      if (b.dataset.tyy) { if (tyYardimEt(b.dataset.tyy, b.dataset.tyi)) { const r = (ty().ist || []).find(function (x) { return x.uid === b.dataset.tyy && x.id === b.dataset.tyi; }); if (r) r.ettim = 1; try { sfx('coin'); } catch (x) { } save(); tyRender(); tySenk(true); } }
    });
  }
  // Arena: çevrim içi skor tablosunun altına aylık fatihler
  const albo = $('albo'), kart = albo && albo.closest('article');
  if (kart && !$('olmv')) { const a = document.createElement('article'); a.className = 'card'; a.id = 'olmv'; kart.parentNode.insertBefore(a, kart.nextSibling); }
  setInterval(function () { try { tySenk(false); } catch (e) { } try { if ($('olmv') && kkGorunur($('olmv'))) olmOku(false); } catch (e) { } }, 15000);
  setTimeout(function () { try { tySenk(true); } catch (e) { } }, 6000);
  document.addEventListener('click', function (e) { const t = e.target.closest && e.target.closest('.tab[data-t="a"],.tab[data-t="n"]'); if (t) setTimeout(function () { try { tySenk(true); olmOku(false); } catch (x) { } }, 200); });
}
