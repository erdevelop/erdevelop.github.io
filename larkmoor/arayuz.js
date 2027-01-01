/* Larkmoor: ekranlar, paneller ve oyun döngüsü */
(function () {
'use strict';
const LM = window.LM, Y = LM.YER, ek = LM.ek, $ = i => document.getElementById(i), GUN = 1440, AN = 'larkmoor-1';
const kac = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const S = {
  hikaye: '<path d="M12 6c-2.5-1.7-5.5-2-9-1.500v14c3.500-.500 6.500-.200 9 1.500 2.500-1.700 5.500-2 9-1.500v-14c-3.500-.500-6.500-.200-9 1.500zM12 6v14"/>', hafta: '<path d="M4 6l7 6-7 6zM12 6l7 6-7 6z"/>', yaprak: '<path d="M5 19C4 10 10 4 20 4c0 10-6 16-15 15zM5 19l8-8"/>', yara: '<path d="M12 20S3 14.500 3 8.800A4.800 4.800 0 0112 6.500a4.800 4.800 0 019 2.300C21 14.500 12 20 12 20zM12 6.500l-2 4 4 2-2 4"/>',
  fis: '<path d="M8 12a4 4 0 014-4 4 4 0 014 4c0 3-3 3-3 6M12 21v.1M4 12a8 8 0 0116 0"/>', haber: '<path d="M4 10v4h3l7 5V5L7 10zM17.5 9a4 4 0 010 6"/>', herkes: '<circle cx="12" cy="12" r="2.5"/><path d="M7.5 7.5a6.4 6.4 0 000 9M16.5 7.5a6.4 6.4 0 010 9M4.5 4.5a10.6 10.6 0 000 15M19.5 4.5a10.6 10.6 0 010 15"/>', tum: '<path d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z"/>', huy: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>', unut: '<path d="M14 4l6 6-9 9H7l-4-4zM8.5 9.5l6 6M12 20h8"/>',
  karanlik: '<path d="M9 18h6M10 21h4M8 14a6 6 0 118 0c-.8.8-1 1.5-1 2.5H9c0-1-.2-1.7-1-2.5zM4 3l16 18"/>', uyku: '<path d="M5 8h6l-6 7h6M14 5h5l-5 6h5"/>', kapi: '<path d="M6 21V4h10v17M3 21h18M13 12.5v.2"/>', geri: '<path d="M14 6l-6 6 6 6"/>', sandik: '<path d="M4 11h16v9H4zM4 11a5 5 0 015-6h6a5 5 0 015 6M12 11v4"/>',
  dur: '<path d="M8 5v14M16 5v14"/>', bir: '<path d="M8 5l10 7-10 7z"/>', sabah: '<path d="M3 18h18M6 18a6 6 0 0112 0M12 5v3M4.5 9.5l2 2M19.5 9.5l-2 2"/>', mektup: '<path d="M3 6h18v12H3zM3 7l9 7 9-7"/>', firtina: '<path d="M7 15a4 4 0 010-8 5.5 5.5 0 0110.5 1A3.5 3.5 0 0117 15M13 11l-3 5h4l-3 5"/>', yabanci: '<path d="M5 8h14v11H5zM9 8V5h6v3M5 13h14"/>', senlik: '<path d="M3 5c6 5 12 5 18 0M7 8v4M12 9v4M17 8v4"/><circle cx="7" cy="15" r="2.4"/><circle cx="12" cy="16" r="2.4"/><circle cx="17" cy="15" r="2.4"/>', kese: '<path d="M9 7h6M9 3l1.5 4h3L15 3M9.5 7C5 11 4 14 4 16.500A4 4 0 008 21h8a4 4 0 004-4.500C20 14 19 11 14.500 7"/>', gazete: '<path d="M4 4h13v16H6a2 2 0 01-2-2zM17 9h3v9a2 2 0 01-2 2M7.500 8h6M7.500 12h6M7.500 16h4"/>', kisiler: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0113 0M16 4.800a3.500 3.500 0 010 6.400M18 14.500a6.500 6.500 0 013.500 5.500"/>', dosya: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21M8.700 8.800a2 2 0 013.800.800c0 1.300-2 1.500-2 2.600"/>', kapat: '<path d="M6 6l12 12M18 6L6 18"/>', kalp: '<path d="M12 20S3 14.500 3 8.800A4.800 4.800 0 0112 6.500a4.800 4.800 0 019 2.300C21 14.500 12 20 12 20z"/>', soz: '<path d="M4 5h16v11H10l-4 4v-4H4zM8 9h8M8 12.500h5"/>', kav: '<path d="M12 4v9M12 18v.500"/>', kilit: '<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3"/>', zincir: '<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500"/>', el: '<path d="M12 3l2.200 5.800L20 11l-5.800 2.200L12 19l-2.200-5.800L4 11l5.800-2.200z"/>', defter: '<path d="M6 3h13v18H6zM6 3a2 2 0 00-2 2v14a2 2 0 002 2M9.500 8h6M9.500 12h6"/>', goz: '<path d="M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="2.800"/>', ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', bos: '<circle cx="12" cy="12" r="8"/>', kulak: '<path d="M7 10a5 5 0 0110 0c0 4-4 4-4 7.500a2.800 2.800 0 01-5.300 1M10 10a2 2 0 014 0"/>', gulus: '<circle cx="12" cy="12" r="8.500"/><path d="M8.500 14a4 4 0 007 0M9 9.500v.500M15 9.500v.500"/>'
};
const ik = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${S[n].replace(/\.(\d)00/g, '.$1')}</svg>`;
let sim, dun, yuz = {}, hiz = 1, birik = 0, sec = null, secYer = null, acikP = null, sonGun = 0, sonEvT = 0, atla = false, sonPanel = 0, ilk = null, gazeteYeni = false, durak = false;
const HIZ = [0, 3, 10, 30], HAVA = { gunes: 'Güneşli', bulut: 'Bulutlu', yagmur: 'Yağmurlu', firtina: 'Fırtına', sis: 'Sisli' };
const k2 = n => String(n).padStart(2, '0'), saatY = t => k2(Math.floor(t % GUN / 60)) + '.' + k2(t % 60);
const resim = (i, s = '') => `<img class="yuz" alt="" src="${yuz[sim.ad(i)] || ''}" ${s}>`;

/* ---------- kayıt ---------- */
function kaydet() { try { localStorage.setItem(AN, JSON.stringify({ z: Date.now(), d: sim.d, ilk })); } catch (e) { } }
function yukle() { try { const k = JSON.parse(localStorage.getItem(AN)); if (k && k.d && k.d.v === 1) { k.d.kisi.forEach(p => { if (p.ey && p.yol && p.ey.son == null) p.ey.son = 1e12; }); return k; } } catch (e) { } return null; }
function bildir(m) { const o = $('bildir').lastChild; if (o && o.textContent === m) o.remove(); const p = document.createElement('p'); p.textContent = m; $('bildir').append(p); while ($('bildir').children.length > 2) $('bildir').firstChild.remove(); setTimeout(() => p.remove(), 4200); }

/* ---------- üst ve alt çubuk ---------- */
function cubuk() {
  $('hiz').innerHTML = [[0, 'dur', 'Durdur'], [1, null, 'Normal hız'], [2, null, '3 kat hız'], [3, null, '10 kat hız']].map(([h, i, a]) => `<button data-h="${h}" aria-label="${a}" aria-pressed="${h === hiz}">${i ? ik(i) : ['', '1×', '3×', '10×'][h]}</button>`).join('') + `<button class="sabah" data-h="s" aria-label="Sabaha geç">${ik('sabah')}<span>Sabaha geç</span></button><button class="sabah hf" data-hafta aria-label="Bir hafta ileri">${ik('hafta')}<span>Bir hafta</span></button>`;
  const d = sim.d, G = [['fis', 'Fısılda', 1], ['duygu', 'Duygu', 1], ['mektup', 'Mektup', 1], ['haber', 'Haber', 2], ['herkes', 'Herkes', 4], ['tum', 'Hepsi', 0]];
  $('guc').innerHTML = `<div class="etki" title="Etki gücün. Her sabah 4 artar."><span>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<i class="${d.serbest || i < d.etki ? 'v' : ''}"></i>`).join('')}</span>${d.serbest ? 'Sınırsız' : 'Etki ' + d.etki}</div>` + G.map(([k, a, b]) => `<button data-g="${k}" ${yet(b) ? '' : 'disabled'}>${simge(k)}${a}${b && !d.serbest ? `<small>${b}</small>` : ''}</button>`).join('');
  $('menu').innerHTML = [['gazete', 'Gazete'], ['hikaye', 'Hikâyeler'], ['kisiler', 'Kişiler'], ['dosya', 'Dosyalar']].map(([k, a]) => `<button data-m="${k}" class="${k === 'gazete' && gazeteYeni || k === 'hikaye' && d.hik.some(h => h.sor && !h.sec) ? 'yeni' : ''}">${ik(k)}${a}</button>`).join('');
}
const hv = (h = sim.d.hava, m = sim.mevsim) => h === 'yagmur' && m === 3 ? 'Karlı' : HAVA[h];
function saatYaz() { const t = sim.d.t; $('saat').textContent = `${sim.gun}. gün, ${LM.gunAd(sim.gun)} ${saatY(t)}${innerWidth > 820 ? `, ${LM.MEVSIM[sim.mevsim].toLocaleLowerCase('tr')}, ${hv().toLocaleLowerCase('tr')}` : ''}`; }
function akis() {
  const l = sim.d.ev.filter(e => sim.d.bilinen[e.id] && e.t > 0 && e.tip !== 'eski' && sim.d.t - e.t < GUN).slice(-4).reverse();
  $('akis').innerHTML = l.map(e => `<button data-ev="${e.id}" class="${e.onem >= 4 && sim.d.t - e.t < 120 ? 'onemli' : ''}"><small>${saatY(e.t)}</small>${kac(e.metin)}</button>`).join('');
}
const GOREV = [['kisi', 'Birine dokun, aklından geçeni gör'], ['gunluk', 'Bir günlük oku'], ['neden', 'Gazetedeki haberin nedenini ara'], ['dokun', 'Birinin aklına bir şey fısılda']];
function gorev(k) { if (ilk === null) return; if (k && !ilk[k]) { ilk[k] = 1; kaydet(); } if (GOREV.every(g => ilk[g[0]])) { if (!ilk.bitti) { ilk.bitti = 1; sim.d.etki = Math.min(10, sim.d.etki + 2); bildir('İlk günün tamam. 2 etki kazandın.'); cubuk(); } $('gorev').innerHTML = ''; return; } $('gorev').innerHTML = '<b>İlk günün</b><ul>' + GOREV.map(g => `<li class="${ilk[g[0]] ? 'ok' : ''}">${ik(ilk[g[0]] ? 'ok' : 'bos')}<span>${g[1]}</span></li>`).join('') + '</ul>'; }

/* ---------- hayat ve bağlar ---------- */
let sek = 'simdi', yalA = false;
const huyYaz = (h, n = 3) => h.map((v, k) => [v, k]).sort((a, b) => Math.abs(b[0] - .5) - Math.abs(a[0] - .5)).slice(0, n).map(([v, k]) => v >= .5 ? LM.HUYAD[k] : LM.HUYTERS[k]).join(', ');
const izler = p => (p.iz || []).map(x => `<div class="iz ${x.tip}"><small>${LM.IZAD[x.tip]}, ${x.g}. gün</small><q>${kac(x.m)}</q><i><u style="width:${Math.round(x.guc)}%"></u></i></div>`).join('');
function hayati(p) {
  const B = LM.GECMIS[p.i], a = p.dogan ? [p.anne, p.baba].map(i => sim.ad(i)) : null, t = (p.tarih || []).slice().reverse(), ev = p.ani.slice().reverse().map(x => sim.bul(x.e)).filter((e, k, l) => e && e.onem >= 2 && e.onem < 4 && l.indexOf(e) === k).slice(0, 5);
  return `<div><h3>Huyu</h3><p class="huy">${LM.bb(huyYaz(p.huy))}.${p.inanan ? ' Göğe bakıp selam veriyor.' : p.direnc ? ' İçindeki sese direniyor.' : ''}</p></div>
  ${B ? `<div class="gec"><h3>Geçmişi</h3><p>${B.aile}</p><p>${B.donum}</p></div><div class="gec"><p>En çok ${B.sever} sever, ${B.korkar} korkar. ${B.alis}</p></div>` : a ? `<div class="gec"><h3>Çocukluğu</h3><p>${p.dogan}. günde bu kasabada doğdu. ${a[0]} ile ${ek(a[1], 'in')} çocuğu.</p>${(p.cocukluk || []).slice(0, 5).map(x => `<p>${kac(x.m)}</p>`).join('')}</div>` : `<div class="gec"><h3>Geçmişi</h3><p>Kasabaya vapurla geldi. Geçmişini soranlara her seferinde başka bir şehir anlatıyor.</p></div>`}
  ${(p.iz || []).length ? `<div><h3>Unutamadıkları</h3><div class="izl">${izler(p)}</div></div>` : ''}
  <div><h3>Hayat çizgisi</h3>${t.length ? `<ol class="ciz">${t.map(x => `<li class="${x.b ? '' : 'kl'}"><small>${x.g}. gün</small>${x.b ? kac(x.m) : 'Burada bir şey oldu. Günlüğünde yazıyor olabilir.'}</li>`).join('')}</ol>` : '<p class="huy">Henüz büyük bir şey yaşamadı.</p>'}</div>
  ${ev.length ? `<div><h3>Küçük olaylar</h3><div class="olay">${ev.map(olayKart).join('')}</div></div>` : ''}`;
}
function baglari(p) {
  const d = sim.d, A = [], kb = (q, a) => `<button data-kisi="${q.i}">${resim(q.i, q.oldu ? 'style="filter:grayscale(1)"' : '')}<span>${q.ad}</span><em>${a}${q.oldu ? ', anısına' : ''}</em></button>`, cb = (c, a) => `<button data-cocuk="${c.id}">${cres(c)}<span>${c.ad}</span><em>${a}, ${sim.cYas(c)} yaşında</em></button>`;
  if (p.dogan) { A.push(kb(d.kisi[p.anne], 'annesi'), kb(d.kisi[p.baba], 'babası')); d.cocuk.filter(c => c.anne === p.anne || c.baba === p.baba).forEach(c => A.push(cb(c, 'kardeşi'))); d.kisi.filter(q => q !== p && q.dogan && (q.anne === p.anne || q.baba === p.baba)).forEach(q => A.push(kb(q, 'kardeşi'))); }
  if (p.es != null) A.push(kb(d.kisi[p.es], p.evli ? 'eşi' : 'sevgilisi')); sim.cocuklari(p.i).forEach(c => A.push(cb(c, c.c === 'k' ? 'kızı' : 'oğlu'))); sim.yetiskinCocuk(p.i).forEach(q => A.push(kb(q, q.cins === 'k' ? 'kızı' : 'oğlu')));
  const il = d.kisi.filter(q => q !== p && !q.gitti && q.i !== p.es).map(q => [q, ...iliski(p.i, q.i)]).sort((a, b) => Math.abs(b[3]) - Math.abs(a[3])).slice(0, 9);
  return `<div><h3>Ailesi</h3>${A.length ? `<div class="ilis">${A.join('')}</div>` : '<p class="huy">Bu kasabada ailesi yok.</p>'}</div><div><h3>Kimle arası nasıl?</h3><div class="ilis">${il.map(([q, a, c, v]) => `<button data-kisi="${q.i}">${resim(q.i)}<span>${q.ad}</span><em class="${c}">${a}</em></button>`).join('')}</div></div>`;
}
/* günü: son 24 saat, düzeni ve alışkanlıkları */
function gunuCiz(p) {
  const d = sim.d, R = sim.duzen(p), coz = d.cozulen[p.i], L = R.gunce, t0 = d.t - GUN, g = sim.gun, M = LM.mesai(p, g); if (p.gitti) return '<p class="huy">Artık kasabada değil.</p>';
  const P = L.map((x, n) => ({ ...x, bs: Math.max(t0, x.t), b: n + 1 < L.length ? L[n + 1].t : d.t })).filter(x => x.b > t0 && x.b > x.bs);
  const gor = P.slice(-9).reverse(), al = R.al.map(x => { const a = LM.ALIS[x.a], bu = LM.alisGunu(x.a, g), ol = x.son === g, at = x.atla === g || x.sayil === g, gec = sim.saat > a.s + 1.5, k = x.k != null ? sim.ad(x.k) : '';
    return `<div class="alk"><div><b>${a.ad}</b><small>${LM.bb(LM.alisNe(x.a))}${k ? ', ' + ek(k, 'le') : ''}${x.seri > 1 ? `. Üst üste ${x.seri} kez` : ''}</small></div>${!bu ? '' : ol ? '<em>Bugün yaptı</em>' : at ? '<em class="kotu">Bugün atladı</em>' : p.ey.al === x.a ? '<em>Şimdi</em>' : ''}${bu && !ol && !at && !gec ? `<button class="dg" data-alboz="${x.a}" ${yet(1) ? '' : 'disabled'}>Bugün vazgeçir</button>` : ''}</div>`; }).join('');
  return `${sim.hastaMi(p) ? '<div class="uyan"><b>Hasta. Birkaç gün evinden çıkmayacak.</b></div>' : ''}<div><h3>Son 24 saat</h3><div class="srt" role="img" aria-label="Son 24 saatin dağılımı">${P.map(x => `<i class="s-${LM.sinif(x.c)}" style="flex:${x.b - x.bs}"></i>`).join('')}</div><div class="srl"><span>${LM.saatYaz(sim.saat)}</span><span>${LM.saatYaz((sim.saat + 12) % 24)}</span><span>şimdi</span></div><div class="ack">${[['uyu', 'Uyku'], ['is', 'İş'], ['ye', 'Yemek'], ['ev', 'Ev işi'], ['al', 'Alışkanlık'], ['gez', 'Dışarıda']].map(([k, a]) => `<span><i class="s-${k}"></i>${a}</span>`).join('')}</div>
  ${gor.length ? `<ol class="ciz">${gor.map(x => `<li><small>${LM.saatYaz((x.t % GUN) / 60)}</small>${kac(sim.gunceNe(p, x, coz))}${x.f ? ' <strong>Sen fısıldadın.</strong>' : ''}</li>`).join('')}</ol>` : '<p class="huy">Günü yeni başlıyor.</p>'}</div>
  <div><h3>Alışkanlıkları</h3>${al || '<p class="huy">Şu an şaşmaz bir alışkanlığı yok.</p>'}<button class="yal" data-yal>${yalA ? 'Vazgeç' : 'Yeni bir alışkanlık ver'}</button>${yalA ? `<div class="tip">${LM.ALISVER.filter(a => !R.al.some(x => x.a === a)).map(a => `<button data-alver="${a}" ${yet(1) ? '' : 'disabled'}><b>${LM.ALIS[a].ad}</b>${LM.bb(LM.alisNe(a))}</button>`).join('')}</div>` : ''}${d.serbest ? '' : '<p style="font-size:14px;margin-top:8px">Vazgeçirmek ya da yeni alışkanlık vermek 1 etki harcar.</p>'}</div>
  <div><h3>Düzeni</h3><div class="dzn"><span>Kalkar</span><b>${LM.saatYaz(R.kal)}</b><span>Yatar</span><b>${LM.saatYaz(R.yat)}</b><span>Bugün iş</span><b>${M ? LM.saatYaz(M[0]) + ' - ' + LM.saatYaz(M[1]) : p.is ? 'Tatil' : 'İşsiz'}</b></div></div>`;
}
/* portreler: sonradan doğanlar için gerektikçe çizilir */
function yuzTamam() { const l = []; for (const c of sim.d.cocuk) if (!yuz[c.ad]) l.push(c); for (const p of sim.d.kisi) if (!yuz[p.ad]) l.push({ ad: p.ad, g: p.g, c: p.cins }); if (l.length) Object.assign(yuz, LM.Dunya.portreler(l)); }
const cres = c => `<img class="yuz" alt="" src="${yuz[c.ad] || ''}">`;
function cocukAc(id) {
  const c = sim.d.cocuk.find(x => x.id === id); if (!c) return; const y = sim.cYas(c), a = sim.d.kisi[c.anne], b = sim.d.kisi[c.baba], f = (p) => c.huy.reduce((t, v, n) => t + Math.abs(v - p.huy[n]), 0), k = sim.cKonum(c), ne = c.kayip ? 'Kimse nerede olduğunu bilmiyor.' : k.a ? 'Yolda, zıplayarak.' : y < 3 ? 'Beşiğinde.' : k.uyu ? 'Uyuyor.' : Y[k.yer].ev !== undefined ? 'Evde.' : k.yer === 'kutuphane' ? 'Okulda.' : `${LM.bb(Y[k.yer].de)} oynuyor.`;
  pencere(`<div class="frm"><div class="satir" style="align-items:center;gap:14px"><img class="yuz" alt="" style="width:92px;height:92px" src="${yuz[c.ad] || ''}"><div><h2>${c.ad}</h2><p>${y < 1 ? 'Yeni doğdu' : y + ' yaşında'}. ${ne}</p></div></div><div class="gec"><p>${a.ad} ile ${ek(b.ad, 'in')} ${c.c === 'k' ? 'kızı' : 'oğlu'}. ${LM.bb(huyYaz(c.huy, 2))}, daha çok ${f(a) < f(b) ? 'annesine' : 'babasına'} benziyor. Yaşadıkları huyunu değiştirir. Her gün bir yaş büyür, on sekizinde kendi hayatını kurar.</p></div>${c.an.length ? `<div><h3>Hatırlayacakları</h3><ol class="ciz">${c.an.slice().reverse().map(x => `<li><small>${x.g}. gün</small>${kac(x.m)}</li>`).join('')}</ol></div>` : ''}<div class="satir"><button class="dg" data-kisi="${c.anne}">${ek(a.ad, 'e')} bak</button><button class="dg" data-kisi="${c.baba}">${ek(b.ad, 'e')} bak</button></div></div>`);
}

/* ---------- uzun hikâyeler ---------- */
function hikayeler() {
  const d = sim.d, yz = l => `<div class="hyz">${l.map(i => resim(i)).join('')}</div>`, ad = l => `<ol class="ciz">${l.map(x => `<li><small>${x.g}. gün</small>${kac(x.m)}</li>`).join('')}</ol>`;
  pencere(`<div class="frm"><h2>Hikâyeler</h2><p>Günlerce süren büyük olaylar. Karışmazsan huylarına göre ilerler, istersen yönünü sen seçersin.</p>${d.hik.map(h => `<section class="hk"><header>${yz(h.k)}<h3>${LM.HIKAYE[h.tip].ad}</h3></header>${ad(h.iz)}${h.sec ? `<p class="hs">Yönü seçtin: ${kac((h.sor.find(x => x[0] === h.sec) || [])[1] || '')}. Devamı ${h.g > sim.gun ? h.g - sim.gun + ' gün sonra' : 'bugün'}.</p>` : h.sor ? `<div><h3>Sence ne olsun?</h3><div class="tip">${h.sor.map(([k, a, b]) => `<button data-hik="${h.no}:${k}" ${yet(1) ? '' : 'disabled'}><b>${a}</b>${b}</button>`).join('')}</div>${d.serbest ? '' : '<p style="font-size:14px;margin-top:6px">Yön vermek 1 etki harcar.</p>'}</div>` : '<p class="hs">Devamı yakında.</p>'}</section>`).join('') || `<p class="durum">${sim.gun < 3 ? 'İlk büyük hikâye ikinci ya da üçüncü gün başlar.' : 'Şu an süren bir hikâye yok. Birkaç gün içinde yenisi başlar.'}</p>`}
  ${d.hikSon.length ? `<div><h3>Bitenler</h3>${d.hikSon.map(h => `<details class="hk"><summary>${yz(h.k)}<b>${LM.HIKAYE[h.tip].ad}</b></summary>${ad(h.iz)}</details>`).join('')}</div>` : ''}<div class="satir"><button class="dg ac" data-hafta>${ik('hafta')}Bir hafta ileri</button></div></div>`);
}
function hafta() {
  const t0 = sim.d.t, g0 = sim.gun, e0 = sim.d.evNo; pencereKapat(); icKapat(); panelKapat(); sim.ilerle((g0 + 6) * GUN + 360 - t0); sonGun = sim.gun; birik = 0; atla = false; gazeteYeni = true; yuzTamam(); for (const i in dun.kisi) dun.kisi[i].yeni = 1;
  const l = sim.d.ev.filter(e => e.id >= e0 && e.onem >= 4 && sim.d.bilinen[e.id]), sir = { bebek: 9, vefat: 9, dugun: 8, resit: 8, hikaye: 7, ifsa: 7 }, s = l.sort((a, b) => (sir[b.tip] || b.onem) - (sir[a.tip] || a.onem)).slice(0, 12).sort((a, b) => a.t - b.t); let g = 0;
  $('bildir').innerHTML = ''; sonEvT = sim.d.ev[sim.d.ev.length - 1].id; cubuk(); akis(); kaydet(); pencere(`<div class="frm"><h2>Bir hafta geçti</h2><p>${g0}. günden ${sim.gun}. güne, mevsim ${LM.MEVSIM[sim.mevsim].toLocaleLowerCase('tr')}.</p><div class="olay">${s.map(e => { const n = Math.floor(e.t / GUN) + 1, b = n !== g ? `<h3>${n}. gün</h3>` : ''; g = n; return `${b}<button data-ev="${e.id}">${kac(e.metin)}${e.neden.length ? ' <strong>Neden?</strong>' : ''}</button>`; }).join('') || '<div>Sakin bir haftaydı.</div>'}</div><div class="satir"><button class="dg ana" data-m="gazete">${ik('gazete')}Sabah gazetesi</button><button class="dg" data-m="hikaye">${ik('hikaye')}Hikâyeler</button></div></div>`);
}
/* evdeki bir eşyaya dokunmak */
function nesneAc(n) {
  const o = dun.ic && dun.ic.nesne[n]; if (!o) return; const p = sim.d.kisi[o.i], B = LM.GECMIS[p.i]; let h = '';
  if (o.tip === 'esya') { const [a, m] = p.dogan ? ['Çocukluğundan kalan ayı', `${p.ad} onu herkesten saklar ama hiç atmadı.`] : B ? B.esya : ['Yarı açık bavul', 'Hâlâ tam boşaltılmamış. Kalıp kalmayacağını kendisi de bilmiyor gibi.']; h = `<h2>${a}</h2><p>${m}</p>${B ? `<div class="gec"><p>${B.donum}</p></div>` : ''}`; }
  else if (o.tip === 'aile') { const l = sim.d.kisi.filter(q => q.ev === dun.ic.id && !q.gitti), c = sim.d.cocuk.filter(x => sim.cEv(x) === dun.ic.id), y = sim.d.kisi.filter(q => q.oldu && (q.ev === dun.ic.id || l.some(z => z.anne === q.i || z.baba === q.i))); h = `<h2>Şöminenin üstündeki fotoğraflar</h2><div class="kisiler">${l.map(q => `<button data-kisi="${q.i}">${resim(q.i)}${q.ad}<small>${q.yas} yaşında</small></button>`).join('')}${c.map(x => `<button data-cocuk="${x.id}">${cres(x)}${x.ad}<small>${sim.cYas(x)} yaşında</small></button>`).join('')}${y.map(q => `<button data-kisi="${q.i}">${resim(q.i, 'style="filter:grayscale(1)"')}${q.ad}<small>anısına</small></button>`).join('')}</div>${l.filter(q => LM.GECMIS[q.i]).map(q => `<div class="gec"><p>${LM.GECMIS[q.i].aile}</p></div>`).join('')}`; }
  else { const l = sim.d.kisi.filter(q => q.ev === dun.ic.id && !q.gitti), v = l.filter(q => (q.iz || []).length); h = `<h2>Kitaplıktaki anı kutusu</h2>${v.map(q => `<div><h3>${ek(q.ad, 'in')} unutamadıkları</h3><div class="izl">${izler(q)}</div></div>`).join('') || '<p>Kutu boş. Henüz saklamaya değer bir şey yaşamadılar.</p>'}`; }
  pencere(`<div class="frm">${h}<div><button class="dg" data-kisi="${o.i}">${ek(p.ad, 'e')} bak</button></div></div>`);
}

/* ---------- kişi paneli ---------- */
function iliski(i, j) {
  const d = sim.d, p = d.kisi[i], a = d.A[i][j];
  if (p.es === j) return [p.evli ? 'eşi' : 'sevgilisi', 'kalp', 200]; if (sim.kusmu(i, j)) return ['küs', 'kotu', -200];
  const s = p.sir, q = d.kisi[j].sir; if (s && d.cozulen[i] && s.tip === 'kardes' && s.h === j || q && d.cozulen[j] && q.tip === 'kardes' && q.h === i) return ['kardeşi', 'iyi', 190];
  return a > 48 ? ['çok yakın', 'iyi', a] : a > 24 ? ['arkadaş', 'iyi', a] : a > -6 ? ['tanıdık', '', a] : a > -28 ? ['gergin', 'kotu', a] : ['sevmiyor', 'kotu', a];
}
function olayKart(e) { const b = sim.d.bilinen[e.id], z = e.neden.length; return `<button data-ev="${e.id}"><small>${e.t ? Math.floor(e.t / GUN) + 1 + '. gün, ' + saatY(e.t) : 'Eskiden'}</small>${b ? kac(e.metin) : `<span class="kl">${kac(e.bas || 'Aralarında bir şey oldu')}</span>`} ${z ? '<strong>Neden?</strong>' : ''}</button>`; }
function kisiAc(i, kal) {
  const p = sim.d.kisi[i]; if (!p) return; if (!kal) { sec = i; secYer = null; dun.izle = i; if (dun.ic && (p.yol || p.yer !== dun.ic.id)) icKapat(); if (dun.cam.hd > 44) dun.cam.hd = 34; if (!p.yol) dun.onden(p.yer); gorev('kisi'); const g = sim.gozle(i); if (g !== null) { bildir(`${ek(p.ad, 'i')} gece yalnız yakaladın. Yeni ipucu!`); kaydet(); } }
  acikP = 'kisi'; const d = sim.d, P = $('panel'), eski = P.querySelector('.ic'), ky = kal && eski ? eski.scrollTop : 0;
  const s = p.sir, coz = d.cozulen[i], n = sim.ipSay(i), T = s && s.h != null ? sim.ad(s.h) : '', sirAd = s && LM.SIR[s.tip].ad(T);
  const akil = p.gitti || p.ey.tip === 'uyu' && !p.yol ? '' : p.akil.map(a => { let m = a.n; if (a.tip === 'sir' && !coz) m = 'Sana göstermediği bir neden'; else if (a.giz && !coz) m = 'Aklı birinde'; return `<div class="${a.s ? 's' : ''}"><u style="width:${a.y}%"></u><span>${kac(m)}</span><em>%${a.y}</em></div>`; }).join('');
  const ol = (a, v, y) => `<div class="${v < 32 ? 'az' : ''}"><span>${a}</span><i><u style="width:${Math.round(v)}%"></u></i><b>${y || ''}</b></div>`, duy = v => v > 78 ? 'harika' : v > 58 ? 'iyi' : v > 38 ? 'idare eder' : v > 20 ? 'kötü' : 'çok kötü';
  const kon = p.kon && !p.yol ? LM.replik(sim, p.kon.b ? p : d.kisi[p.kon.k], p.kon.b ? d.kisi[p.kon.k] : p) : null, ka = kon && (p.kon.b ? p.i : p.kon.k), kb = kon && (p.kon.b ? p.kon.k : p.i);
  const okundu = p.okundu === sim.gun;
  const h = `<div class="bas">${resim(i)}<div><h2>${p.ad}</h2><p>${p.yas} yaşında, ${kac(p.rol)}</p><p>${p.es != null ? `${ek(sim.ad(p.es), 'in')} ${p.evli ? 'eşi' : 'sevgilisi'}` : 'Bekâr'}${p.gebe ? ', bebek bekliyor' : ''}</p></div><button class="kapat" data-k aria-label="Kapat">${ik('kapat')}</button></div><div class="ic ic-${sek}"><div class="sek" role="tablist">${[['simdi', 'Şimdi'], ['gun', 'Günü'], ['hayat', 'Hayatı'], ['bag', 'Bağları']].map(([k, a]) => `<button role="tab" data-sek="${k}" aria-selected="${sek === k}">${a}</button>`).join('')}</div>${sek === 'gun' ? gunuCiz(p) : sek === 'hayat' ? hayati(p) : sek === 'bag' ? baglari(p) : `
  <div class="durum">${kac(!coz && p.ey.tip === 'sir' ? (p.yol ? 'Sessizce bir yere gidiyor' : LM.bb(Y[p.yer].ev !== undefined ? 'bir evin önünde bekliyor' : Y[p.yer].de + ' tek başına')) : sim.durum(p))}</div>
  ${kon ? `<div><h3>Kulak ver</h3><div class="defter"><p><b style="display:inline">${sim.ad(ka)}</b> ${kac(kon[0])}</p><p><b style="display:inline">${sim.ad(kb)}</b> ${kac(kon[1])}</p></div></div>` : ''}
  ${p.gitti ? '' : `<div class="satir"><button class="dg ana" data-g="fis" ${yet(1) ? '' : 'disabled'}>${ik('fis')}Fısılda</button><button class="dg" data-g="duygu" ${yet(1) ? '' : 'disabled'}>${ik('kalp')}Duygu ver</button><button class="dg" data-g="tum">${ik('tum')}Hepsi</button>${!p.yol && dun.girilir(p.yer) && !(dun.ic && dun.ic.id === p.yer) ? `<button class="dg ac" data-ic="${p.yer}">${ik('kapi')}İçeride gör</button>` : ''}</div>${(p.uyan || 0) > 25 ? `<div class="uyan"><b>${p.uyan >= 60 ? 'Birinin onu yönettiğini biliyor' : 'Birinin onu yönettiğinden şüpheleniyor'}</b><i><u style="width:${Math.round(p.uyan)}%"></u></i></div>` : ''}`}
  ${akil ? `<div><h3>Aklından geçenler</h3><div class="akil">${akil}</div></div>` : ''}
  ${s ? `<div class="sir"><h3>${ik(coz ? 'goz' : 'kilit')}${coz ? 'Sırrı' : 'Bir sırrı var'}</h3>${coz ? `<p><b>${kac(sirAd)}.</b> ${coz === 'sen' ? 'Bunu sen çözdün.' : 'Artık bütün kasaba biliyor.'}${!s.acik && coz === 'sen' ? ' Kasaba henüz bilmiyor.' : ''}</p>` : ''}${s.ip.map((v, k) => v && !(coz === 'ifsa') ? `<q>${kac(LM.SIR[s.tip].ipucu[k](T))}</q>` : '').join('')}${coz ? '' : n < 2 ? `<p class="kl">${n}/3 ipucu. Günlüğünü oku ya da gece dışarıda yakala. İki ipucuyla tahmin edebilirsin.</p>` : s.yanlis === sim.gun ? '<p class="kl">Bugünkü tahminin yanlıştı. Yarın yeniden dene.</p>' : `<p><b>Sence ${p.ad} neyi saklıyor?</b></p><div class="scn">${sim.secenekler(i).map(q => `<button data-tah="${q.k}">${kac(q.ad)}</button>`).join('')}</div>`}</div>` : ''}
  ${s && !p.gitti ? `<div><h3>Günlüğü</h3>${okundu || p.gunluk.length === 0 && p.okundu ? (p.gunluk.slice(-3).reverse().map(g => `<div class="defter" style="margin-bottom:8px"><b>${g.g}. gün</b>${g.m.map(m => `<p>${kac(m)}</p>`).join('')}${g.ip != null && s.ip[g.ip] ? `<p class="ip">${kac(LM.SIR[s.tip].ipucu[g.ip](T))}</p>` : ''}</div>`).join('') || `<div class="defter"><p>Bu defterin ilk sayfası.</p><p class="ip">${kac(LM.SIR[s.tip].ipucu[0](T))}</p></div>`) : `<button class="dg ac" data-oku="${i}" ${d.okuma < 1 && !d.serbest ? 'disabled' : ''}>${ik('defter')}Günlüğünü oku</button> <span style="font-size:14px;color:var(--soluk)">${d.serbest ? '' : `Bugün ${d.okuma} hakkın var`}</span>`}</div>` : ''}
  <div class="olc">${ol('Keyfi', p.nes, duy(p.nes))}${ol('Enerjisi', p.en)}${ol('Tokluğu', p.tok)}${ol('Sohbeti', p.sos)}<div><span>Parası</span><span></span><b>${Math.round(p.para)} altın</b></div></div>
  ${p.hayal ? `<div><h3>Hayali: ${LM.HAYAL[p.hayal.tip].ad.toLocaleLowerCase('tr')}</h3><div class="olc"><div><span>Yolun</span><i><u style="width:${Math.round(p.hayal.il)}%"></u></i><b>%${Math.round(p.hayal.il)}</b></div></div></div>` : ''}
`}</div>`;
  yaz(P, h, kal); P.hidden = false; document.body.classList.add('acik'); P.querySelector('.ic').scrollTop = ky; bosluk();
}
function yerAc(id, kal) {
  const y = Y[id], d = sim.d, b = d.yer[id]; if (!kal) { sec = null; secYer = id; dun.izle = null; if (dun.ic && dun.ic.id !== id) icKapat(); dun.git(y.x + y.dx * 3, y.z + y.dz * 3, Math.min(dun.cam.hd, 36)); dun.onden(id); } acikP = 'yer';
  const sak = d.kisi.filter(p => p.ev === id && !p.gitti), ic = d.kisi.filter(p => p.yer === id && !p.yol && !p.gitti), cal = d.kisi.filter(p => p.is === id && !p.gitti), ol = d.ev.filter(e => e.yer === id && (d.bilinen[e.id] || e.bas) && e.onem >= 2).slice(-5).reverse();
  const coc = d.cocuk.filter(c => sim.cEv(c) === id); const ad = y.ev !== undefined ? (sak.length ? sak.map(p => ek(p.ad, 'in')).join(' ve ') + ' evi' : 'Boş ev') : id === 'bos' && b.tabela ? ek(b.tabela, 'in') + ' dükkânı' : y.ad, P = $('panel'), eski = P.querySelector('.ic'), ky = kal && eski ? eski.scrollTop : 0;
  const lis = (l, a) => l.length ? `<div><h3>${a}</h3><div class="ilis">${l.map(p => `<button data-kisi="${p.i}">${resim(p.i)}<span>${p.ad}</span><em>${p.is === id ? (b.sahip === p.i ? 'sahibi' : 'çalışan') : ''}</em></button>`).join('')}</div></div>` : '';
  yaz(P, `<div class="bas"><div><h2>${ad}</h2><p>${y.dukkan ? (b.acik ? (b.kasa < -20 ? 'Zor günler geçiriyor' : b.un > 65 ? 'Kasabanın gözdesi' : 'Açık') : 'Kapalı') : y.ev !== undefined ? '' : 'Herkese açık'}${b.hasar ? ', fırtına hasarı var' : ''}</p></div><button class="kapat" data-k aria-label="Kapat">${ik('kapat')}</button></div><div class="ic">${dun.girilir(id) && !(dun.ic && dun.ic.id === id) ? `<div><button class="dg ana" data-ic="${id}">${ik('kapi')}İçeri gir</button></div>` : ''}${y.dukkan && b.acik ? `<div class="olc"><div class="${b.un < 32 ? 'az' : ''}"><span>Ünü</span><i><u style="width:${b.un}%"></u></i><b>%${Math.round(b.un)}</b></div><div><span>Kasası</span><span></span><b>${Math.round(b.kasa)} altın</b></div></div>` : ''}${y.ev !== undefined && sak.length ? (H => `<p class="huy">${H.kir > 80 ? 'Ev çok dağınık, bulaşıklar birikmiş.' : H.kir > 50 ? 'Ev biraz dağınık.' : 'Ev derli toplu.'} ${H.dolap < 1 ? 'Dolap boş.' : H.dolap < 4 ? 'Dolapta az yiyecek kalmış.' : 'Dolap dolu.'}</p>`)(sim.evHal(id)) : ''}${lis(cal, 'Burada çalışanlar')}${lis(ic, 'Şu an burada')}${coc.length ? `<div><h3>Bu evin çocukları</h3><div class="ilis">${coc.map(c => `<button data-cocuk="${c.id}">${cres(c)}<span>${c.ad}</span><em>${sim.cYas(c)} yaşında</em></button>`).join('')}</div></div>` : ''}${!ic.length && !cal.length ? '<div class="durum">Şu an kimse yok.</div>' : ''}${ol.length ? `<div><h3>Burada olanlar</h3><div class="olay">${ol.map(olayKart).join('')}</div></div>` : ''}</div>`, kal);
  P.hidden = false; document.body.classList.add('acik'); P.querySelector('.ic').scrollTop = ky; bosluk();
}
/* yalnız değişen bölümü yeniler: düğmeler parmağın altından kaybolmaz */
let basili = 0; addEventListener('pointerdown', () => { basili = performance.now(); }, true); addEventListener('pointerup', () => { basili = 0; }, true); addEventListener('pointercancel', () => { basili = 0; }, true);
function yaz(P, h, kal) {
  const t = document.createElement('div'); t.innerHTML = h; const a = P.querySelector('.ic'), b = t.querySelector('.ic');
  if (!kal || !a || a.children.length !== b.children.length) { P.innerHTML = h; return; }
  const es = (x, y) => { [...y.children].forEach((n, i) => { const e = x.children[i]; if (e.outerHTML !== n.outerHTML) e.replaceWith(n.cloneNode(true)); }); }; es(a, b);
  const c = P.querySelector('.bas'), d = t.querySelector('.bas'); if (c.children.length === d.children.length) es(c, d);
}
function panelKapat() { $('panel').hidden = true; acikP = null; sec = null; secYer = null; dun.izle = null; document.body.classList.remove('acik'); bosluk(); }
function bosluk() { const a = !$('panel').hidden, dar = innerWidth <= 820; dun.sagBos = a && !dar ? 392 : 0; dun.altBos = a && dar ? innerHeight * .58 : 0; }

/* ---------- içerisi ---------- */
const yet = n => sim.d.serbest || sim.d.etki >= n;
function yerAd(id) { const y = Y[id], s = sim.d.kisi.filter(p => p.ev === id && !p.gitti); return y.ev !== undefined ? (s.length ? s.map(p => ek(p.ad, 'in')).join(' ve ') + ' evi' : 'Boş ev') : id === 'bos' && sim.d.yer.bos.tabela ? ek(sim.d.yer.bos.tabela, 'in') + ' dükkânı' : y.ad; }
function icAc(id) { dun.icGir(id, sim); secYer = id; if (innerWidth <= 820) panelKapat(); icUst(); tazele(); }
function icKapat() { dun.icCik(); icUst(); }
function icUst() {
  const I = dun.ic, el = $('icust'); el.hidden = !I; document.body.classList.toggle('icte', !!I); if (!I) return; const d = sim.d, var1 = I.isik && I.isik.visible, hak = d.serbest || d.arama > 0;
  const h = `<button class="dg ac" data-cik>${ik('geri')}Dışarı çık</button><b>${yerAd(I.id)}</b>${var1 ? `<button class="dg ana" data-ara="${I.id}" ${hak ? '' : 'disabled'}>${ik('sandik')}${hak ? 'Sandığı aç' : 'Yarın arayabilirsin'}</button>` : ''}`; if (el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; }
}
function nesneler() { const N = $('nesne'), I = dun.ic, l = I && I.nesne || []; if (N.no !== I) { N.no = I; N.innerHTML = l.map((n, k) => `<button data-nes="${k}" aria-label="${{ esya: 'Kişisel eşya', aile: 'Aile fotoğrafları', ani: 'Anı kutusu' }[n.tip]}">${ik({ esya: 'el', aile: 'kisiler', ani: 'defter' }[n.tip])}</button>`).join(''); } l.forEach((n, k) => { const q = dun.nesneEkran(n), b = N.children[k]; if (b && q) b.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-50%)`; }); }
function ara(id) {
  const r = sim.ara(id); if (r === null) return bildir('Bugünkü arama hakkın bitti.'); if (r === 'yok') return bildir('Sandık boş.'); const p = sim.d.kisi[r], s = p.sir, k = s.ip.lastIndexOf(1), n = sim.ipSay(r);
  if (!sim.d.kisi.some(q => q.ev === id && q.sir && !q.sir.acik && !sim.d.cozulen[q.i] && q.sir.ip.includes(0)) && dun.ic && dun.ic.isik) dun.ic.isik.visible = false; kaydet(); icUst();
  pencere(`<div class="frm"><h2>${ek(p.ad, 'in')} sandığı</h2><div class="bulgu">${ik('sandik')}<b>${LM.ESYA[s.tip]}</b></div><div class="defter"><p class="ip">${kac(LM.SIR[s.tip].ipucu[k](s.h != null ? sim.ad(s.h) : ''))}</p></div><p>${n}/3 ipucun var.${n > 1 ? ' Artık sırrını tahmin edebilirsin.' : ''}</p><div><button class="dg ana" data-kisi="${r}">${ek(p.ad, 'e')} bak</button></div></div>`);
}

/* ---------- yönlendirme pencereleri ---------- */
let F = null;
const DUY = { nese: ['Neşe', 'Derdini unutur, yüzü güler.'], ofke: ['Öfke', 'En sevmediği kişiden hesap sormak ister.'], keder: ['Keder', 'Eve kapanır, işini aksatır.'], huzur: ['Huzur', 'Derdi ve kırgınlıkları diner.'], korku: ['Korku', 'Evinden çıkmak istemez.'], ask: ['Aşk', 'Seçtiğin kişiye tutulur.'] };
const FIS = { git: 'Bir yere git', sohbet: 'Biriyle konuş', flort: 'Birine kur yap', ilan: 'Aşkını söyle', evlen: '', ayril: '', ozur: 'Özür dile', tartis: 'Kavga et', sirac: 'Sırrını anlat', cocuk: '', hayal: 'Hayalin için çalış', istifa: 'İşi bırak', cal: 'Bir kasadan para al', uyu: 'Eve git, uyu' };
const HAB = { hirsiz: ['Hırsız', 'Evinde çalıntı mal bulunmuş. Herkes ondan soğur.'], kahraman: ['Gizli kahraman', 'Herkese yardım ediyormuş. Herkes onu sever.'], zengin: ['Miras', 'Zengin olmuş. Etrafı birden kalabalıklaşır.'], dugun: ['Gizli nişan', 'İki kişi nişanlanmış. Eşleri ne yapacak?'], iflas: ['Dükkânda fare', 'Müşteri kaçar, kasası erir.'] };
const HER = { meydan: ['Meydana çağır', 'Herkes ne yapıyorsa bırakıp meydana yürür.'], dogru: ['Doğruluk günü', 'Kimse yalan söyleyemez. İki sır ortaya dökülür.'], ask: ['Kalpleri hızlandır', 'Herkes birine tutulur.'], ofke: ['Sinirleri ger', 'Herkes en sevmediğinin üstüne yürür.'], baris: ['Küsleri barıştır', 'Bütün küslükler silinir.'], uyku: ['Uyut', 'Bütün kasaba evine gidip uyur.'] };
const TUM = [['Bir kişiye', [['fis', 'Fısılda', 1, 'Aklına bir fikir sok, kendi fikri sansın.'], ['duygu', 'Duygu ver', 1, 'Neşe, öfke, korku ya da aşk.'], ['mektup', 'İsimsiz mektup', 1, 'Doğru ya da yalan, sen yaz.'], ['kese', 'Para kesesi', 1, 'Kapısına 120 altın bırak.'], ['huy', 'Huyunu değiştir', 2, 'Çekingeni cesur, dürüstü kaypak yap. Kalıcıdır.'], ['unut', 'Unuttur', 2, 'Birini aklından tamamen sil.']]], ['Bütün kasabaya', [['haber', 'Haber yazdır', 2, 'Uydurma haber basılır, herkes inanır.'], ['herkes', 'Herkese dokun', 4, 'Aynı anda bütün kasabayı yönet.'], ['karanlik', 'Elektriği kes', 1, 'Karanlıkta eller kasaya, kalpler birbirine uzanır.'], ['senlik', 'Şenlik', 2, 'Akşam herkes meydanda buluşur.'], ['firtina', 'Fırtına', 2, 'Çatılar uçar, kahramanlar çıkar.'], ['yabanci', 'Yabancı çağır', 3, 'Tüccar, şair, ozan ya da müfettiş.']]]];
const simge = k => ik(k === 'duygu' ? 'kalp' : k), UC = { fis: 1, duygu: 1, huy: 2, unut: 2, haber: 2, herkes: 4 };
const kl2 = (b, l, v, sc) => `<div><h3>${b}</h3><div class="kisiler">${l.map(p => `<button data-y="${v}:${p.i}" aria-pressed="${sc === p.i}">${resim(p.i)}${p.ad}</button>`).join('')}</div></div>`;
const tp = (l, sc) => `<div class="tip iki">${l.map(([k, a, b]) => `<button data-y="tip:${k}" aria-pressed="${sc === k}"><b>${a}</b>${b || ''}</button>`).join('')}</div>`;
const yl = (b, l, sc) => `<div><h3>${b}</h3><div class="satir">${l.map(k => `<button class="dg ${sc === k ? 'ac' : ''}" data-y="yer:${k}">${yerAd(k)}</button>`).join('')}</div></div>`;
function tumGuc() {
  const s = sim.d.serbest, var1 = sec != null && !sim.d.kisi[sec].gitti;
  pencere(`<div class="frm"><h2>${var1 ? `${ek(sim.ad(sec), 'e')} ne yapalım?` : 'Bütün güçlerin'}</h2>${TUM.map(([a, l]) => `<div><h3 style="margin-bottom:7px">${a}</h3><div class="tip iki">${l.map(([k, n, c, t]) => `<button class="gc" data-g="${k}" ${yet(c) ? '' : 'disabled'}>${simge(k)}<span><b>${n}${s ? '' : `<em>${c}</em>`}</b>${t}</span></button>`).join('')}</div></div>`).join('')}<label class="ser"><input type="checkbox" id="serbest" ${s ? 'checked' : ''}><span><b>Sınırsız güç</b>Etki harcanmaz, günlük ve sandık hakkı bitmez.</span></label></div>`);
}
function yonlendir(g, i) { F = { g, i: i === undefined ? null : i, tip: null, k: null, k2: null }; yonCiz(); }
function yonCiz() {
  const f = F, d = sim.d, p = f.i != null ? d.kisi[f.i] : null, hep = sim.burada, dk = Object.keys(Y).filter(k => Y[k].dukkan && d.yer[k].acik), eski = $('perde').querySelector('.icerik'), ky = eski ? eski.scrollTop : 0;
  const ad = { fis: ['Aklına fısılda', 'Fısılda'], duygu: ['Duygu ver', 'Ver'], huy: ['Huyunu değiştir', 'Değiştir'], unut: ['Unuttur', 'Sil'], haber: ['Gazeteye haber yazdır', 'Bas'], herkes: ['Bütün kasabaya dokun', 'Dokun'] }[f.g]; let h = '', tam = false, soz = '';
  if (UC[f.g] && !['haber', 'herkes'].includes(f.g) && !p) h = kl2('Kime?', hep, 'i');
  else {
    if (p) h += `<div class="satir" style="align-items:center">${resim(p.i, 'style="width:54px;height:54px"')}<b>${p.ad}</b><button class="dg" data-y="i:-1">Değiştir</button></div>`;
    if (f.g === 'fis') {
      h += tp(Object.keys(FIS).filter(t => ['git', 'hayal', 'uyu'].includes(t) || t === 'cal' && dk.length || t === 'istifa' && p.is && d.yer[p.is].sahip !== p.i || sim.fisKim(p.i, t).length).map(t => [t, t === 'evlen' ? `${ek(sim.ad(p.es), 'e')} evlenme teklif et` : t === 'ayril' ? `${ek(sim.ad(p.es), 'den')} ayrıl` : t === 'cocuk' ? `${ek(sim.ad(p.es), 'le')} çocuk sahibi ol` : FIS[t]]), f.tip);
      if (f.tip) { const l = sim.fisKim(p.i, f.tip); if (['evlen', 'ayril', 'cocuk'].includes(f.tip)) f.k = p.es; else if (l.length) h += kl2(f.tip === 'sohbet' || f.tip === 'tartis' ? 'Kiminle?' : f.tip === 'ozur' ? 'Kimden?' : 'Kime?', l, 'k', f.k); else if (f.tip === 'git') h += yl('Nereye?', Object.keys(Y).filter(k => Y[k].ev === undefined), f.k); else if (f.tip === 'cal') h += yl('Hangi kasadan?', dk, f.k); tam = ['hayal', 'uyu', 'istifa'].includes(f.tip) || f.k != null; if (tam) soz = `Dinleme ihtimali %${sim.fisSans(p.i, f.tip, typeof f.k === 'number' ? f.k : null)}`; }
    } else if (f.g === 'duygu') { const u = hep.filter(q => sim.uygun(p.i, q.i)); h += tp(Object.entries(DUY).filter(([k]) => k !== 'ask' || u.length).map(([k, v]) => [k, ...v]), f.tip); if (f.tip === 'ask') h += kl2('Kime tutulsun?', u, 'k', f.k); tam = f.tip && (f.tip !== 'ask' || f.k != null); }
    else if (f.g === 'huy') { h += tp(p.huy.map((v, n) => [String(n), LM.bb(v >= .5 ? LM.HUYTERS[n] : LM.HUYAD[n]) + ' yap', 'Şu an ' + (v >= .5 ? LM.HUYAD[n] : LM.HUYTERS[n]) + '.']), f.tip); tam = f.tip != null; }
    else if (f.g === 'unut') { h += kl2('Kimi unutsun?', hep.filter(q => q !== p), 'k', f.k); tam = f.k != null; }
    else if (f.g === 'haber') { h += tp(Object.entries(HAB).map(([k, v]) => [k, ...v]), f.tip); if (f.tip === 'iflas') h += yl('Hangi dükkân?', dk, f.k); else if (f.tip) { h += kl2('Kimin hakkında?', hep, 'k', f.k); if (f.tip === 'dugun' && f.k != null) h += kl2('Kiminle?', hep.filter(q => q.i !== f.k), 'k2', f.k2); } tam = f.tip && f.k != null && (f.tip !== 'dugun' || f.k2 != null); }
    else { h += tp(Object.entries(HER).map(([k, v]) => [k, ...v]), f.tip); tam = !!f.tip; }
  }
  pencere(`<div class="frm"><h2>${ad[0]}</h2>${h}${tam ? `<div class="son"><button class="dg ana" data-yon>${simge(f.g)}${ad[1]}${d.serbest ? '' : `, ${UC[f.g]} etki`}</button>${soz ? `<p>${soz}</p>` : ''}</div>` : ''}</div>`); F = f;
  if (eski) { const q = $('perde').querySelector('.icerik'), im = f.tip + '|' + f.k + '|' + f.k2; q.parentNode.style.animation = 'none'; q.scrollTop = f.i != null || !('im' in f) ? ky : 0; if (f.im !== im && (f.tip || f.k != null)) q.scrollTop = q.scrollHeight; f.im = im; }
}
function yonYap() {
  const f = F, n = f.i != null ? sim.ad(f.i) : ''; let r, m;
  if (f.g === 'fis') { r = sim.fisilda(f.i, f.tip, f.k === null ? undefined : f.k); m = r === 'hayir' ? `${n} sesi duydu ama dinlemedi` : `${n} bunu kendi fikri sanıyor`; }
  else if (f.g === 'duygu') { r = sim.duygu(f.i, f.tip, f.k); m = `${n} bir anda değişti`; }
  else if (f.g === 'huy') { r = sim.huyDegis(f.i, +f.tip, sim.d.kisi[f.i].huy[+f.tip] >= .5 ? -1 : 1); m = `${n} artık başka biri`; }
  else if (f.g === 'unut') { r = sim.unuttur(f.i, f.k); m = `${n} artık ${ek(sim.ad(f.k), 'i')} hatırlamıyor`; }
  else if (f.g === 'haber') { r = sim.haber(f.tip, f.k, f.k2); m = 'Ek baskı sokakta'; } else { r = sim.herkes(f.tip); m = 'Bütün kasaba hissetti'; }
  if (!r) return bildir('Şu an olmuyor.'); pencereKapat(); bildir(m); gorev('dokun'); cubuk(); kaydet(); if (f.i != null) { if (!dun.ic || innerWidth > 820) kisiAc(f.i); } else if (f.g === 'herkes') { icKapat(); panelKapat(); dun.git(0, 0, 52); } akis();
}

/* ---------- pencereler ---------- */
let geri = null;
function pencere(h, c = '') { durak = true; $('perde').innerHTML = `<div class="pen ${c}" role="dialog" aria-modal="true"><button class="kapat" data-pk aria-label="Kapat">${ik('kapat')}</button><div class="icerik">${h}</div></div>`; $('perde').hidden = false; }
function pencereKapat() { $('perde').hidden = true; $('perde').innerHTML = ''; durak = false; geri = null; form = null; F = null; }
function gazete(k, yok) {
  const d = sim.d, l = d.gazete, g = l[k === undefined ? l.length - 1 : k]; if (!g) return; const n = l.indexOf(g); if (n === l.length - 1) { gazeteYeni = false; cubuk(); }
  const e = g.man && sim.bul(g.man), bil = x => d.bilinen[x.id], gov = x => bil(x) ? kac(x.metin) : `Kimse tam olarak ne olduğunu bilmiyor. Cevap ${x.kim.slice(0, 2).map(i => ek(sim.ad(i), 'de')).join(' ve ')}.`;
  pencere(`${yok ? `<div class="yok">${yok}</div>` : ''}<div class="gz"><div class="kun">Larkmoor Postası</div><div class="tar"><span>${g.g}. gün</span><span>${LM.MEVSIM[LM.mevsim(g.g)]}, ${hv(g.hava, LM.mevsim(g.g)).toLocaleLowerCase('tr')}</span><span>2 altın</span></div>
  ${e ? `<div class="man"><div><h2>${kac(e.bas)}</h2><p>${gov(e)}</p>${e.neden.length ? `<button class="dg ana" data-ned="${e.id}">${ik('dosya')}Neden?</button>` : ''}</div><div class="kisi">${e.kim.slice(0, 2).map(i => resim(i)).join('')}</div></div>` : `<div class="man"><div><h2>Dün hiçbir şey olmadı</h2><p>Martılar bile sıkıldı. Belki bu kasabanın küçük bir dokunuşa ihtiyacı var.</p></div></div>`}
  <div class="alt"><div>${g.yan.map(i => sim.bul(i)).filter(Boolean).map(x => `<article><h3>${kac(x.bas)}</h3><p>${gov(x)}</p>${x.neden.length ? `<button class="nd" data-ned="${x.id}">Neden?</button>` : ''}</article>`).join('') || '<article><h3>Kısa kısa</h3><p>Başka haber yok.</p></article>'}</div>
  <div>${g.kose ? `<div class="kose"><h3>İsimsiz köşe</h3><q>${kac(g.kose)}</q><small>Yazarı bilinmiyor</small></div>` : ''}${g.mutlu != null ? `<article><h3>Kasabanın nabzı</h3><p>En keyifli: ${sim.ad(g.mutlu)}<br>En dertli: ${sim.ad(g.uzgun)}</p></article>` : ''}${g.ilan.length ? `<article><h3>İlanlar</h3><p>${g.ilan.map(kac).join('<br>')}</p></article>` : ''}</div></div>
  <div class="satir">${n === l.length - 1 ? `<button class="dg ac" data-hafta>${ik('hafta')}Bir hafta ileri</button>` : ''}${n > 0 ? `<button class="dg" data-gz="${n - 1}">Önceki sayı</button>` : ''}${n < l.length - 1 ? `<button class="dg" data-gz="${n + 1}">Sonraki sayı</button>` : ''}</div></div>`); geri = null;
}
function neden(id) {
  gorev('neden'); const z = sim.nedenZinciri(id); if (!z) return; const coz = sim.dosyaKontrol(id); if (coz) { bildir('Dosya çözüldü. 1 etki kazandın.'); cubuk(); kaydet(); }
  const kl = sim.kilit(z), dg = n => {
    let h = ''; if (n.tip === 'olay') { const e = n.e, gk = (e.t ? `${Math.floor(e.t / GUN) + 1}. gün, ${saatY(e.t)}` : 'Kasabanın eski günlerinden'); h = n.acik ? `<div class="dug">${ik(['sevgili', 'flort', 'dugun', 'ilan', 'red', 'kalp'].includes(e.tip) ? 'kalp' : ['tartis', 'kus', 'yuzles', 'kiskan'].includes(e.tip) ? 'kav' : e.tip === 'mektup' ? 'mektup' : 'soz')}<div><small>${gk}</small>${kac(e.metin)}</div></div>` : `<div class="dug kilit">${ik('kilit')}<div>Burada bilmediğin bir şey var. ${e.kim.slice(0, 2).map(i => sim.ad(i)).join(' ya da ')} günlüğüne yazmış olabilir.<div class="satir">${e.kim.slice(0, 2).filter(i => d2(i)).map(i => `<button class="dg" data-okun="${i}">${ik('defter')}${ek(sim.ad(i), 'in')} günlüğü</button>`).join('')}</div></div></div>`; }
    else if (n.tip === 'sir') { const p = sim.d.kisi[n.k], s = p.sir; h = n.acik ? `<div class="dug">${ik('goz')}<div><small>${ek(p.ad, 'in')} sırrı</small>${kac(LM.SIR[s.tip].ad(s.h != null ? sim.ad(s.h) : ''))}.</div></div>` : `<div class="dug kilit">${ik('kilit')}<div>Bunun altında ${ek(p.ad, 'in')} sırrı yatıyor. ${sim.ipSay(n.k)}/3 ipucun var.<div class="satir"><button class="dg" data-kisi="${n.k}">${ek(p.ad, 'e')} bak</button></div></div></div>`; }
    else h = `<div class="dug ${n.tip}">${ik(n.tip === 'sen' ? 'el' : 'gulus')}<div>${kac(n.m)}</div></div>`;
    return `<li>${h}${n.alt.length ? `<ol>${n.alt.map(dg).join('')}</ol>` : ''}</li>`; }, d2 = i => sim.d.kisi[i].sir;
  pencere(`<div class="zin"><h2>Neden?</h2><p>${kl ? `Zincirde ${kl} kilitli halka var. Günlükleri okuyup sırları çözdükçe açılır.` : 'Bütün halkaları biliyorsun. Dosya kapandı.'}</p><ol>${dg(z)}</ol></div>`); geri = id;
}
function kisiler() { const d = sim.d, cz = d.kisi.filter(p => p.sir && d.cozulen[p.i]).length; pencere(`<div class="frm"><h2>Kasabalılar</h2><p>${cz}/12 sır çözüldü.</p><div class="kisiler">${d.kisi.filter(p => !(p.i > 11 && p.gitti && !p.oldu)).sort((a, b) => !!a.oldu - !!b.oldu).map(p => `<button data-kisi="${p.i}">${resim(p.i, p.oldu ? 'style="filter:grayscale(1)"' : p.gitti ? 'style="opacity:.4"' : '')}<span>${p.ad}</span><small>${p.oldu ? 'anısına' : p.gitti ? 'gitti' : p.dogan ? 'burada doğdu' : p.sir ? (d.cozulen[p.i] ? 'sırrı çözüldü' : sim.ipSay(p.i) + '/3 ipucu') : p.misafir ? 'misafir' : 'yeni kasabalı'}</small></button>`).join('')}</div>${d.cocuk.length ? `<h3>Çocuklar</h3><div class="kisiler">${d.cocuk.map(c => `<button data-cocuk="${c.id}">${cres(c)}<span>${c.ad}</span><small>${sim.cYas(c)} yaşında</small></button>`).join('')}</div>` : ''}</div>`); }
function dosyalar() {
  const d = sim.d, l = d.ev.filter(e => e.bas && e.onem >= 3 && e.neden.length && (d.t - e.t < 7 * GUN || d.cozulen['d' + e.id])).reverse(), a = l.filter(e => !d.cozulen['d' + e.id] && sim.kilit(sim.nedenZinciri(e.id)) > 0).slice(0, 8), b = l.filter(e => d.cozulen['d' + e.id]).slice(0, 8);
  const cz = d.kisi.filter(p => p.sir && d.cozulen[p.i]).length, dg = d.ev.filter(e => e.tip === 'dugun').length, ifl = d.ev.filter(e => e.tip === 'iflas').length;
  pencere(`<div class="frm"><h2>Dosyalar</h2><p>Bir olayın bütün nedenlerini bulursan dosya kapanır, 1 etki kazanırsın.</p><div class="olay"><h3>Açık dosyalar</h3>${a.map(olayKart).join('') || '<div>Açık dosya yok. Sabah gazetesini bekle.</div>'}</div>${b.length ? `<div class="olay"><h3>Kapananlar</h3>${b.map(olayKart).join('')}</div>` : ''}<div class="olay"><h3>Kasabanın defteri</h3><div>${sim.gun}. gün. ${cz} sır çözüldü, ${d.sayac.dosya || 0} dosya kapandı, ${dg} düğün, ${d.cocNo - 1} bebek, ${ifl} iflas, ${d.sayac.mektup || 0} isimsiz mektup.</div></div><div class="satir"><button class="dg" data-pay>Kasabanın hikâyesini kopyala</button><button class="dg" data-yeni>Yeni kasaba kur</button></div></div>`);
}
function hikaye() { const d = sim.d, l = d.ev.filter(e => d.bilinen[e.id] && e.onem >= 4 && e.t > 0).slice(-8); return `Larkmoor kasabam, ${sim.gun}. gün\n\n` + l.map(e => `${Math.floor(e.t / GUN) + 1}. gün: ${e.metin}`).join('\n') + `\n\nKimse onlara ne yapacağını söylemedi.`; }

/* ---------- güçler ---------- */
let form = null;
const MT = { sever: ['"Seni seviyor"', 'Birinin ona âşık olduğunu yazarsın. Doğru olmak zorunda değil.', 1], kotu: ['"Arkandan konuşuyor"', 'Aralarına şüphe düşer.', 1], ozur: ['"Barışmak istiyor"', 'Bir küslüğü bitirebilir.', 1], hayal: ['"Hayalinin peşinden git"', 'Üç gün boyunca cesareti artar.', 0], sir: ['"Sırrını biliyorum"', 'Ya itiraf eder ya da birinden şüphelenir.', 0] };
function mektup(kime) { form = { kime: kime === undefined ? null : kime, tip: null, kim: null }; mektupCiz(); }
function mektupCiz() {
  const f = form, d = sim.d, kl = (ad, l, v) => `<div><h3>${ad}</h3><div class="kisiler">${l.map(p => `<button data-f="${v}:${p.i}" aria-pressed="${f[v] === p.i}">${resim(p.i)}${p.ad}</button>`).join('')}</div></div>`, h = sim.burada;
  const K = f.kime != null ? sim.ad(f.kime) : '', B = f.kim != null ? sim.ad(f.kim) : '…', tam = f.kime != null && f.tip && (!MT[f.tip][2] || f.kim != null);
  const m = f.tip && { sever: `${K},\n${B} seni seviyor. Kendisi söyleyemez, ben söylüyorum.`, kotu: `${K},\n${B} arkandan konuşuyor. Bilmen gerekir.`, ozur: `${K},\n${B} barışmak istiyor ama çekiniyor. İlk adımı sen at.`, hayal: `${K},\nhayalinin peşinden git. Zaman sandığından az.`, sir: `${K},\nsırrını biliyorum.` }[f.tip];
  const P = $('perde').querySelector('.icerik'), sc = P ? P.scrollTop : 0; pencere(`<div class="frm"><h2>İsimsiz mektup</h2>${f.kime == null ? kl('Kime?', h, 'kime') : `<div class="satir" style="align-items:center">${resim(f.kime, 'style="width:54px;height:54px"')}<b>${ek(K, 'e')}</b><button class="dg" data-f="kime:-1">Değiştir</button></div><div><h3>Ne yazıyorsun?</h3><div class="tip">${Object.entries(MT).filter(([k]) => k !== 'sir' || d.kisi[f.kime].sir && !d.kisi[f.kime].sir.acik).map(([k, v]) => `<button data-f="tip:${k}" aria-pressed="${f.tip === k}"><b>${v[0]}</b>${v[1]}</button>`).join('')}</div></div>${f.tip && MT[f.tip][2] ? kl('Kimden söz ediyorsun?', h.filter(p => p.i !== f.kime), 'kim') : ''}${tam ? `<div class="mek">${kac(m).replace('\n', '<br>')}</div><button class="dg ana" data-gon>${ik('mektup')}Kapısına bırak, 1 etki</button>` : ''}`}</div>`); form = f; if (P) { const q = $('perde').querySelector('.icerik'); q.parentNode.style.animation = 'none'; q.scrollTop = tam ? q.scrollHeight : sc; }
}
function guc(k) {
  const kim = sec != null && !sim.d.kisi[sec].gitti ? sec : undefined; if (k === 'tum') return tumGuc(); if (['fis', 'duygu', 'huy', 'unut'].includes(k)) return yonlendir(k, kim); if (k === 'haber' || k === 'herkes') return yonlendir(k);
  if (k === 'mektup') return mektup(sec == null || sim.d.kisi[sec].gitti ? undefined : sec);
  if (k === 'kese') { if (sec != null && !sim.d.kisi[sec].gitti) return keseVer(sec); return pencere(`<div class="frm"><h2>Para kesesi</h2><p>Birinin kapısına 120 altın bırakırsın. Saklar mı, paylaşır mı, huyuna bağlı.</p><div class="kisiler">${sim.burada.map(p => `<button data-kes="${p.i}">${resim(p.i)}${p.ad}<small>${Math.round(p.para)} altın</small></button>`).join('')}</div></div>`); }
  const T = { firtina: ['Fırtına gönder', 'Yedi saat sürer. Çatılar uçabilir, tekneler zarar görür. Ama aynı yerde sığınanlar yakınlaşır, biri birinin hayatını kurtarabilir.', 'Gökyüzünü karart, 2 etki'], karanlik: ['Elektriği kes', 'Gündüz kesersen etkisi akşam görünür. Karanlıkta biri kasaya uzanabilir, iki kişi aynı mumun başında kalabilir.', 'Işıkları söndür, 1 etki'], senlik: ['Şenlik kur', 'Meydana fenerler asılır, akşam herkes toplanır. Kalabalıkta aşk da başlar kavga da.', 'Fenerleri as, 2 etki'] }[k];
  if (T) return pencere(`<div class="frm"><h2>${T[0]}</h2><p>${T[1]}</p><div><button class="dg ana" data-yap="${k}">${ik(k)}${T[2]}</button></div></div>`);
  const Yb = { tuccar: 'Zordaki dükkânları satın alır. Kimi kurtulur, kimi pişman olur.', sair: 'Kalpleri karıştırır. Evli, bekâr dinlemez.', ozan: 'Meydanda şarkı söyler. Romantikler dayanamaz.', mufettis: 'Soru sorar, sırları ortaya döker. Senden önce davranabilir.' };
  const var1 = sim.d.kisi.find(p => p.misafir && !p.gitti); pencere(`<div class="frm"><h2>Kasabaya bir yabancı</h2><p>${var1 ? `${var1.ad} hâlâ kasabada. O gitmeden yenisi gelmez.` : 'İlk vapurla gelir, altı gün handa kalır. Sonrası kasabaya bağlı.'}</p><div class="kisiler" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${Object.entries(LM.MISAFIR).map(([t, m]) => `<button data-yab="${t}" ${var1 ? 'disabled style="opacity:.5"' : ''}><img class="yuz" alt="" style="width:84px;height:84px" src="${yuz[m.ad]}">${m.ad}<small>${m.rol}. ${Yb[t]}</small></button>`).join('')}</div></div>`);
}
function keseVer(i) { if (sim.kese(i)) { pencereKapat(); bildir(`Kese ${ek(sim.ad(i), 'in')} kapısında.`); cubuk(); gorev(); kaydet(); tazele(); } }
function tazele() { akis(); if (acikP === 'kisi') kisiAc(sec, 1); else if (acikP === 'yer') yerAc(secYer, 1); }
function yeniKasaba() { try { localStorage.removeItem(AN); } catch (e) { } sim = LM.Sim.yeni((Math.random() * 2 ** 31) | 0); for (const i in dun.kisi) { dun.s.remove(dun.kisi[i].m); } dun.kisi = {}; sek = 'simdi'; icKapat(); sonGun = sim.gun; gazeteYeni = true; pencereKapat(); panelKapat(); dun.git(0, 2, 74); cubuk(); akis(); kaydet(); setTimeout(() => gazete(), 900); }

/* ---------- tıklamalar ---------- */
document.addEventListener('click', o => {
  const b = o.target.closest('button'); if (!b) { if (o.target === $('perde') && !form && !F) pencereKapat(); return; } const q = b.dataset, v = k => q[k] !== undefined;
  if (v('h')) { if (q.h === 's') { atla = true; if (!$('perde').hidden) pencereKapat(); bildir('Zaman akıyor'); } else { hiz = +q.h; atla = false; cubuk(); } }
  else if (v('g')) guc(q.g); else if (v('m')) ({ gazete: () => gazete(), kisiler, dosya: dosyalar, hikaye: hikayeler })[q.m]();
  else if (v('yal')) { yalA = !yalA; kisiAc(sec, 1); } else if (v('alboz')) { const r = sim.alisBoz(sec, q.alboz); bildir(r === true ? `${ek(sim.ad(sec), 'i')} bugün vazgeçirdin` : r === 'hayir' ? `${sim.ad(sec)} seni dinlemedi` : 'Bu artık olmaz.'); cubuk(); kaydet(); kisiAc(sec, 1); } else if (v('alver')) { yalA = false; if (sim.alisVer(sec, q.alver)) bildir(`${ek(sim.ad(sec), 'in')} yeni bir alışkanlığı var`); cubuk(); kaydet(); kisiAc(sec, 1); }
  else if (v('sek')) { sek = q.sek; kisiAc(sec, 1); $('panel').querySelector('.ic').scrollTop = 0; } else if (v('cocuk')) cocukAc(+q.cocuk); else if (v('nes')) nesneAc(+q.nes); else if (v('hafta')) { bildir('Günler akıyor'); setTimeout(hafta, 60); }
  else if (v('hik')) { const [n, k] = q.hik.split(':'); if (sim.hikYon(+n, k)) { bildir('Hikâyenin yönü değişti'); cubuk(); kaydet(); const P = $('perde').querySelector('.icerik'), y = P.scrollTop; hikayeler(); const R = $('perde').querySelector('.icerik'); R.parentNode.style.animation = 'none'; R.scrollTop = y; } else bildir('Etkin yetmiyor.'); }
  else if (v('ic')) icAc(q.ic); else if (v('cik')) { icKapat(); tazele(); } else if (v('ara')) ara(q.ara); else if (v('yon')) yonYap();
  else if (v('y')) { const k = q.y.split(':')[0], x = q.y.split(':')[1]; if (k === 'i') { F.i = +x < 0 ? null : +x; F.tip = F.k = null; } else if (k === 'tip') { F.tip = x; F.k = F.k2 = null; } else if (k === 'yer') F.k = x; else { F[k] = +x; if (k === 'k') F.k2 = null; } yonCiz(); }
  else if (v('k')) panelKapat(); else if (v('pk')) pencereKapat();
  else if (v('kisi')) { pencereKapat(); kisiAc(+q.kisi); }
  else if (v('ned') || v('ev')) neden(+(q.ned || q.ev)); else if (v('gz')) gazete(+q.gz);
  else if (v('mek')) mektup(+q.mek); else if (v('kes')) keseVer(+q.kes);
  else if (v('oku') || v('okun')) { const i = +(q.oku || q.okun), r = sim.oku(i); if (!r) { bildir('Bugünkü günlük hakkın bitti. Yarın 3 yeni hakkın olacak.'); return; } gorev('gunluk'); bildir(r.ipucu !== null ? 'Günlükte yeni bir ipucu var' : r.acilan ? 'Günlük bilmediğin bir şeyi açtı' : 'Bugün günlükte yeni bir şey yok'); kaydet(); if (v('okun') && geri) { neden(geri); } tazele(); if (v('oku')) { const s = $('panel').querySelector('.defter'); s && s.scrollIntoView({ block: 'nearest' }); } }
  else if (v('tah')) { const r = sim.tahmin(sec, q.tah); if (r === true) bildir(`Doğru! ${ek(sim.ad(sec), 'in')} sırrını çözdün. 1 etki kazandın.`); else if (r === false) bildir('Hayır, o değil. Yarın yeniden dene.'); cubuk(); tazele(); kaydet(); }
  else if (v('f')) { const [k, x] = q.f.split(':'); form[k] = k === 'tip' ? x : +x < 0 ? null : +x; if (k === 'tip' && !MT[x][2]) form.kim = null; if (k === 'kime') { form.tip = null; form.kim = null; } mektupCiz(); }
  else if (v('gon')) { const f = form; if (sim.mektupGonder(f.kime, f.tip, f.kim)) { pencereKapat(); bildir(`Mektup yola çıktı. ${sim.ad(f.kime)} bulduğunda akışta görürsün.`); cubuk(); gorev('dokun'); kaydet(); tazele(); } }
  else if (v('yap')) { const r = q.yap === 'firtina' ? sim.firtina() : q.yap === 'karanlik' ? sim.karanlik() : sim.senlikYap(); pencereKapat(); bildir(r ? ({ firtina: 'Ufuk kararıyor', karanlik: 'Santral sustu', senlik: 'Meydana fenerler asılıyor' })[q.yap] : 'Şu an olmuyor, zaten sürüyor.'); if (r) { icKapat(); gorev('dokun'); } if (r) { dun.izle = null; dun.git(0, 2, 60); } cubuk(); tazele(); kaydet(); }
  else if (v('yab')) { if (sim.yabanci(q.yab)) { pencereKapat(); icKapat(); panelKapat(); dun.git(0, 34, 34); bildir(`${LM.MISAFIR[q.yab].ad} iskelede`); cubuk(); akis(); kaydet(); } else bildir('Bu yabancı zaten kasabada yaşıyor.'); }
  else if (v('pay')) { navigator.clipboard.writeText(hikaye()).then(() => bildir('Hikâye kopyalandı'), () => bildir('Kopyalanamadı')); }
  else if (v('yeni')) pencere('<div class="frm"><h2>Yeni kasaba kurulsun mu?</h2><p>Bu kasaba silinir. Yenisinde sırlar, hayaller ve küslükler değişir.</p><div class="satir"><button class="dg ana" data-yenie>Evet, yenisini kur</button><button class="dg" data-pk>Vazgeç</button></div></div>'); else if (v('yenie')) yeniKasaba();
  else if (v('bas')) { ilk = ilk || {}; pencereKapat(); gorev(); gazete(); }
});
document.addEventListener('change', o => { if (o.target.id === 'serbest') { sim.d.serbest = o.target.checked; cubuk(); kaydet(); tumGuc(); bildir(sim.d.serbest ? 'Gücün artık sınırsız' : 'Etki yeniden harcanıyor'); } });
document.addEventListener('keydown', o => { if (o.key === 'Escape') { if (!$('perde').hidden) pencereKapat(); else if (dun.ic) icKapat(); else if (acikP) panelKapat(); } else if (o.target.tagName !== 'BUTTON' && o.key === ' ') { o.preventDefault(); hiz = hiz ? 0 : 1; cubuk(); } else if ('123'.includes(o.key)) { hiz = +o.key; cubuk(); } else if (o.key === 'q' || o.key === 'e') dun.cam.ha += o.key === 'q' ? -.4 : .4; });

/* ---------- baş üstü etiketleri ---------- */
const et = {};
function etiketler() {
  const yakin = dun.ic || dun.cam.d < 50, d = sim.d;
  for (const p of d.kisi) {
    const q = dun.kisiEkran(p.i); let e = et[p.i]; if (!q || q[0] < -40 || q[0] > dun.w + 40 || q[1] < -20 || q[1] > dun.h + 20) { if (e) e.el.style.display = 'none'; continue; }
    if (!e) { e = et[p.i] = { el: document.createElement('div'), s: '' }; $('etiket').append(e.el); }
    let i = '', c = ''; if (p.kon && p.kon.b && !p.yol) { const t = p.kon.t; if (['flort', 'ilan', 'evlen', 'sevgi'].includes(t)) { i = 'kalp'; c = 'ask'; } else if (['tartis', 'yuzles'].includes(t)) { i = 'kav'; c = 'kav'; } else if (['soylenti', 'sirac'].includes(t)) { i = 'kulak'; c = 'giz'; } else i = t === 'saka' ? 'gulus' : 'soz'; } else if (p.ey.tip === 'sir' && !p.yol && !d.cozulen[p.i]) { i = 'goz'; c = 'giz'; }
    if (dun.ic && p.ey.tip === 'uyu' && !p.kon) { i = 'uyku'; c = ''; }
    const ad = yakin || sec === p.i, s = i + c + ad + p.ad + (sec === p.i); if (e.s !== s) { e.s = s; e.el.className = c + (sec === p.i ? ' sec' : ''); e.el.innerHTML = (i ? `<i>${ik(i)}</i>` : '') + (ad ? `<b>${p.ad}</b>` : ''); }
    e.el.style.display = s ? '' : 'none'; e.el.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-100%)`;
  }
  for (const c of d.cocuk) { const k = 'c' + c.id, q = dun.cocukEkran(c.id); let e = et[k]; if (!q || !yakin) { if (e) e.el.style.display = 'none'; continue; } if (!e) { e = et[k] = { el: document.createElement('div'), s: '' }; $('etiket').append(e.el); } if (e.s !== c.ad) { e.s = c.ad; e.el.innerHTML = `<b class="ck">${c.ad}</b>`; } e.el.style.display = ''; e.el.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-100%)`; }
  nesneler();
  for (const k in et) if (k[0] === 'c' ? !d.cocuk.some(c => 'c' + c.id === k) : !d.kisi[k]) { et[k].el.remove(); delete et[k]; }
}

/* ---------- döngü ---------- */
let son = 0, kare = 0, yavas = 0, sonKay = 0;
function dongu(z) {
  requestAnimationFrame(dongu); const dt = Math.min(.1, (z - son) / 1000 || 0); son = z; let v = 0;
  if (!durak) {
    v = atla ? 420 : HIZ[hiz]; birik += v * dt; let n = Math.floor(birik); birik -= n;
    while (n-- > 0) { sim.tik(); if (sim.d.t % GUN === 360 && sonGun !== sim.gun) { sonGun = sim.gun; gazeteYeni = true; cubuk(); kaydet(); if (atla) { atla = false; birik = 0; setTimeout(() => gazete(), 350); break; } else bildir('Sabah gazetesi çıktı'); } }
  }
  dun.ciz(sim, dt, birik, v); etiketler();
  if (z - sonPanel > 500) { sonPanel = z; saatYaz(); if (dun.ic) icUst(); const e = sim.d.ev[sim.d.ev.length - 1]; if (e && e.id !== sonEvT) { const yn = sim.d.ev.filter(x => x.id > sonEvT && x.tip === 'hikaye' && sonEvT); sonEvT = e.id; akis(); yuzTamam(); if (yn.length) { cubuk(); bildir(sim.d.hik.some(h => h.sor && !h.sec) ? 'Bir hikâye ilerledi, yönünü seçebilirsin' : 'Bir hikâye ilerledi'); } } if (acikP === 'kisi' && !durak && !(basili && z - basili < 3000)) kisiAc(sec, 1); else if (acikP === 'yer' && !durak) yerAc(secYer, 1); }
  if (z - sonKay > 12000) { sonKay = z; kaydet(); }
  kare++; if (dt > .037) yavas++; if (kare === 90) { if (yavas > 45) { if (dun.kalite > 1) { dun.kalite = Math.max(1, dun.kalite * .78); dun.r.setPixelRatio(dun.kalite); } else dun.sade(); } kare = yavas = 0; }
}
async function basla() {
  const ad = (m, y) => { $('yuklem').textContent = m; $('cubuk').style.width = y + '%'; return new Promise(r => setTimeout(r, 30)); };
  try { await Promise.race([Promise.all([document.fonts.load('40px "Young Serif"', 'Çiçekçi ğış'), document.fonts.load('700 16px Figtree', 'ğış')]), new Promise(r => setTimeout(r, 2500))]); } catch (e) { }
  await ad('Kasabalılar uyanıyor', 35); const k = yukle(); let yok = '';
  if (k) { if (k.d.serbest == null) k.d.serbest = false; if (k.d.arama == null) { k.d.arama = 1; k.d.etki = Math.max(k.d.etki, 6); } sim = new LM.Sim(k.d); ilk = k.ilk; const sa = (Date.now() - k.z) / 36e5; if (sa > 2) { const g = Math.min(3, 1 + Math.floor(sa / 8)); const hedef = (sim.gun - 1 + g) * GUN + 360; sim.ilerle(Math.max(0, hedef - sim.d.t)); yok = `Sen yokken kasabada ${g} gün geçti.`; } } else sim = LM.Sim.yeni((Math.random() * 2 ** 31) | 0);
  sonGun = sim.saat < 6 ? sim.gun - 1 : sim.gun;
  try { yuz = LM.Dunya.portreler(LM.KISI.concat(Object.values(LM.MISAFIR))); await ad('Ada kuruluyor', 60); dun = new LM.Dunya($('sahne')); } catch (e) { $('yuklem').textContent = 'Bu cihaz 3D çizimi açamadı. Tarayıcında WebGL kapalı olabilir.'; console.error(e); return; }
  await ad('Işıklar yanıyor', 90); dun.tik = (t, i) => { if (t === 'kisi') kisiAc(i); else if (t === 'yer') yerAc(i); else if (acikP) panelKapat(); };
  addEventListener('resize', () => { dun.boyut(); bosluk(); }); addEventListener('pagehide', kaydet); document.addEventListener('visibilitychange', () => { if (document.hidden) kaydet(); });
  if (innerWidth < 820) dun.cam.d = dun.cam.hd = 88; window.LMOYUN = { get sim() { return sim; }, dun, set hiz(v) { hiz = v; cubuk(); }, set atla(v) { atla = v; } };
  yuzTamam(); cubuk(); saatYaz(); akis(); gorev(); dun.ciz(sim, .016, 0, 0); requestAnimationFrame(dongu); $('yukle').style.opacity = 0; setTimeout(() => $('yukle').remove(), 550);
  if (yok) gazete(undefined, yok); else if (!k) pencere(`<div class="res">${[0, 7, 4, 11, 6].map(i => resim(i)).join('')}</div><div class="mt"><h2>Bu kasaba sensiz de yaşıyor</h2><p>Larkmoor'da 12 kişi var. Kimse onlara ne yapacağını söylemez: işe gider, âşık olur, küser, iflas ederler. Her birinin bir geçmişi, bir hayali ve bir sırrı var. Çocukları olur, büyür, yaşlanırlar.</p><p>Sen görünmez bir güçsün. Akıllarına fikir fısıldar, duygularını değiştirir, evlerinin içine girersin. Ama çok dokunursan birinin onları yönettiğini anlarlar.</p><button class="dg ana" data-bas>Kasabaya bak</button></div>`, 'hos');
}
basla();
})();
