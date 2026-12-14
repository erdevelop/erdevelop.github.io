/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Sohbet süzgeci (17.153)
   Erdal serbest yazıyı yasaklı kelime listesiyle geri istedi (lonca + dünya sohbeti). Süzgeç hem gönderirken hem gösterirken çalışır:
   kurcalanmış bir istemciden gelen kötü mesaj da diğer oyunculara "gösterilmedi" diye görünür.
   Atlatma oyunlarına karşı metin önce sadeleşir: küçük harf, Türkçe harfler İngilizce karşılığına, leetspeak (0→o, 1→i, 3→e, 4→a,
   5→s, 7→t, @→a, $→s), harf dışı her şey boşluk, art arda aynı harf teke iner ("yarrrak" → "yarak"). Sonra üç denetim:
     · SK_TAM: sözcüğün kendisi listede (kısa ve başka sözcüklerin içinde geçen kökler: "sik", "amk" …); SK_TR yalnız Türkçe
       harfle yazılınca ("göt", "piç"; İngilizce "got", "pic" masum), SK_MASUM şık/sık/sıkıcı gibi sözcükleri korur
     · SK_KOK: sözcük bu kökle başlıyor (kökü ayırt edici olanlar: "orospu", "siktir", "fuck" …)
     · SK_ICI: boşluklar atılmış bütün metnin içinde geçiyor ("s i k t i r", "o.r.o.s.p.u" gibi bölmeler); yalnız uzun, yanlış alarm
       vermeyen kökler.
   Ayrıca bağlantı (http, www, .com …) ve telefon numarası (7+ rakam) engellenir.
   Listeye ekleme: kökü sadeleşmiş biçimde (Türkçe harfsiz, çift harfsiz) uygun listeye yaz. "sıkıcı → sikici" gibi masum sözcükler
   SK_TAM'da olmadığı sürece yakalanmaz; SK_KOK'a kısa kök ekleme (ör. "sik" → "sikici"yi de keser). */

const SK_TAM = ['amk', 'amq', 'mk', 'sik', 'sikim', 'sikik', 'sikis', 'sikiyim', 'sikime', 'sikimi', 'sikin', 'sikem', 'sikerim', 'siker', 'sikeyim', 'siktim', 'sikmis', 'sikmek', 'skm', 'sktr', 'sg', 'siktirgit',
  'ibne', 'ibneler', 'gotu', 'gotun', 'gotunu', 'gotune', 'gotlek', 'gotos', 'yarak', 'amina', 'amini', 'amcik', 'anani', 'bacini', 'bacin',
  'gavat', 'kaltak', 'kahpe', 'surtuk', 'pust', 'godos', 'yavsak', 'serefsiz', 'gerizekali', 'salak', 'aptal', 'dangalak', 'pezo', 'pzvnk',
  'fuck', 'fck', 'fuk', 'fucker', 'fucking', 'fuckin', 'shit', 'bitch', 'cunt', 'dick', 'cock', 'pussy', 'whore', 'slut', 'bastard', 'asshole', 'nigger', 'nigga', 'faggot', 'fag', 'retard', 'wtf', 'stfu', 'kys', 'porn', 'porno', 'sex', 'seks'];
// Yalnız Türkçe harfle yazılınca yasak olanlar (İngilizce "got", "pic" masum): sadeleşmeden önceki sözcükle karşılaştırılır
const SK_TR = ['göt', 'götü', 'götün', 'götüne', 'götünü', 'götlek', 'pıç'], SK_TR_KOK = ['piç'];
// Bu kalıpla başlayan Türkçe sözcükler "sik" ailesine düşmesin: şık, sık, sıkı, sıkıcı, sıkıntı …
const SK_MASUM = /^(şı|sı|şi)k/;
const SK_KOK = ['siktir', 'sikerim', 'sikeyim', 'sikicem', 'sikecem', 'sikiyo', 'siktig', 'orospu', 'orosbu', 'orspu', 'kahpe', 'pezevenk', 'yavsak', 'kaltak', 'gotveren', 'ibnelik', 'amcik', 'aminako', 'aminak', 'amcig',
  'yarak', 'dalyarak', 'serefsiz', 'gerizekal', 'pust', 'surtuk', 'kancik', 'gavat', 'godos', 'amk',
  'fuck', 'motherf', 'bullshit', 'bitch', 'cunt', 'nigga', 'faggot', 'asshole', 'dickhead', 'pussy', 'whore', 'porn'];
const SK_ICI = ['siktir', 'sikerim', 'sikeyim', 'orospu', 'orosbu', 'pezevenk', 'yavsak', 'amcik', 'aminakoy', 'gotveren', 'dalyarak', 'serefsiz', 'gerizekali',
  'fuck', 'motherfuck', 'bullshit', 'faggot', 'asshole'];

const SK_HARF = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'İ': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u', '0': 'o', '1': 'i', '!': 'i', '|': 'i', '3': 'e', '4': 'a', '@': 'a', '5': 's', '$': 's', '7': 't', '8': 'b', '9': 'g', '€': 'e', '¢': 'c', 'q': 'k', 'w': 'v', 'x': 'ks' };
// q/w/x: "amq", "awk" gibi yazımlar; listeye "amq" de ayrıca yazılı (q→k önce "amk"ya döner)
function skSade(s) {
  s = String(s || '').normalize('NFKC').toLocaleLowerCase('tr-TR').replace(/[​-‏⁠﻿­]/g, '');
  let o = '';
  for (const ch of s) { const h = SK_HARF[ch]; o += h != null ? h : ch; }
  o = o.normalize('NFD').replace(/[̀-ͯ]/g, ''); // kalan aksanlar (é, à …)
  o = o.replace(/[^a-z]+/g, ' ').replace(/([a-z])\1+/g, '$1').trim();
  return o;
}
const SK_TAM_S = {}; SK_TAM.forEach(function (w) { SK_TAM_S[skSade(w)] = 1; });
const SK_KOK_S = SK_KOK.map(skSade), SK_ICI_S = SK_ICI.map(skSade);
function skBaglanti(s) {
  const t = String(s || '').toLowerCase();
  if (/(https?:|www\.|\b[a-z0-9-]+\.(com|net|org|io|gg|me|tv|co|ly|xyz|tr|app|link|site|info|ru)\b|discord|t\.me\/|wa\.me)/.test(t)) return 1;
  if (/\d[\d\s().-]{8,}\d/.test(t) && t.replace(/\D/g, '').length >= 7) return 1; // telefon
  if (/@[a-z0-9_.]{3,}/.test(t) && /(insta|ig|snap|tiktok|telegram)/.test(t)) return 1;
  return 0;
}
const SK_LEET = { '0': 'o', '1': 'ı', '!': 'i', '|': 'i', '3': 'e', '4': 'a', '@': 'a', '5': 's', '$': 's', '7': 't', '8': 'b', '9': 'g', '€': 'e' };
function skHam(s) { let o = ''; for (const ch of String(s || '').normalize('NFKC').toLocaleLowerCase('tr-TR').replace(/[​-‏⁠﻿­]/g, '')) { const h = SK_LEET[ch]; o += h != null ? h : ch; } return o; }
const SK_TR_S = {}; SK_TR.forEach(function (w) { SK_TR_S[w] = 1; });
function skTrKotu(h) { if (SK_TR_S[h]) return 1; for (let j = 0; j < SK_TR_KOK.length; j++) if (h.indexOf(SK_TR_KOK[j]) === 0) return 1; return 0; }
// '' = temiz, 'soz' = yasaklı söz, 'link' = bağlantı/telefon
function skKotu(s) {
  if (!s) return '';
  if (skBaglanti(s)) return 'link';
  const H = skHam(s).split(/[^\p{L}]+/u).filter(Boolean); if (!H.length) return '';
  const W = [];
  for (let i = 0; i < H.length; i++) {
    const h = H[i].replace(/(\p{L})\1+/gu, '$1'); if (skTrKotu(h) || skTrKotu(H[i])) return 'soz';
    const w = skSade(H[i]).replace(/ /g, ''); W.push(w); if (!w || SK_MASUM.test(h)) continue;
    if (SK_TAM_S[w]) return 'soz';
    for (let j = 0; j < SK_KOK_S.length; j++) if (w.indexOf(SK_KOK_S[j]) === 0) return 'soz';
  }
  // bölünmüş yazım: tek harflik parçaları birleştir ("s i k" → "sik"), sonra bütün metinde ara
  let tek = '', tekH = ''; const L = [];
  for (let i = 0; i <= W.length; i++) { const w = W[i]; if (w && w.length === 1) { tek += w; tekH += H[i]; } else { if (tek.length >= 2) { L.push(tek.replace(/([a-z])\1+/g, '$1')); if (skTrKotu(tekH)) return 'soz'; } tek = ''; tekH = ''; } }
  for (let i = 0; i < L.length; i++) { if (SK_TAM_S[L[i]]) return 'soz'; for (let j = 0; j < SK_KOK_S.length; j++) if (L[i].indexOf(SK_KOK_S[j]) === 0) return 'soz'; }
  const bitisik = W.join('').replace(/([a-z])\1+/g, '$1');
  for (let j = 0; j < SK_ICI_S.length; j++) if (bitisik.indexOf(SK_ICI_S[j]) >= 0) return 'soz';
  return '';
}
function skUyari(r) { return r === 'link' ? kkL('Sohbette bağlantı ve telefon numarası paylaşılamaz.', 'Links and phone numbers cannot be shared in chat.') : kkL('Bu mesajda uygun olmayan bir söz var, gönderilmedi.', 'This message contains an inappropriate word and was not sent.'); }
// mesaj metnini temizleyip gönderime hazırla: boşlukları topla, 140 harf
function skHazirla(s) { return String(s || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140); }
