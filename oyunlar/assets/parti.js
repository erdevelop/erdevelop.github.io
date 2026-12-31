/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Parti — kalabalık oynanan çevrimiçi aile oyunlarının (Bilgi Yarışması, Casus Kim, Ben Kimim, Vampir Köylü) ortak iskeleti; oda katmanı masa.js.
   Parti.kaydet({ id, title, ..., enAz, enCok, ozel, ayar, yeni, ilerlet, ciz, tikla })
     yeni(ak, D, onceki) → durum. ak: oynayan koltuk numaraları. Durumda ortak alanlar: d aşama adı ('bitti' = oyun sonu),
       bit aşamanın bitiş anı (sunucu saati, 0 = süresiz), sure aşamanın uzunluğu, ak, P puanlar (koltuk → sayı), no (oyun sırası)
     ilerlet(d, t, var, X) → süre dolunca ya da herkes hazır olunca d'yi değiştirir; değişecek bir şey yoksa false döner.
       Önce bağlı oyunculardan ilki yürütür; onun ekranı kapalıysa birkaç saniye sonra sıradaki devralır.
     ciz(X) → aşamanın HTML'i · tikla(a, veri, X) → data-a düğmeleri · X: aşağıdaki "X" nesnesi
   Gizli bilgi (rol, kelime) durumda herkese açık durur; ekranda yalnız sahibine ve yalnız dokununca açılan kartta gösterilir. */
(function () {
'use strict';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const RENK = ['#e4728f', '#5c9fe0', '#d19a12', '#4fb37a', '#9b7be0', '#e08347', '#2fa8a8', '#c45fb5', '#7d8a2e', '#7a86a0'];
const karis = L => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
const asama = (d, ad, t, sure) => { d.d = ad; d.sure = sure || 0; d.bit = sure ? t + sure : 0; };
/* en çok oy alan; eşitlikte ya da hiç oy yoksa -1. V: { koltuk: hedef } (hedef -1 = çekimser) */
function enCokOy(V) { const S = {}; for (const p in V) S[V[p]] = (S[V[p]] || 0) + 1; const L = Object.entries(S).sort((a, b) => b[1] - a[1]); return !L.length || (L[1] && L[1][1] === L[0][1]) ? -1 : +L[0][0]; }
const ORTAK = { karis, asama, enCokOy };
if (typeof module !== 'undefined' && module.exports) { module.exports = ORTAK; return; }
const CSS = `
.pt-mount{padding:8px!important;align-items:stretch!important;justify-content:flex-start!important}
.pt{width:min(520px,100%);margin:0 auto;display:flex;flex-direction:column;gap:10px}
.pt h2{margin:4px 0 0;text-align:center;font-size:25px}.pt h3{margin:0;text-align:center;font-size:19px;line-height:1.3}.pt p{margin:0;font-weight:600;color:var(--ink-soft);line-height:1.45;font-size:14px;text-align:center}
.pt-b{padding:13px;border-radius:13px;background:var(--bg2);font-weight:800;font-size:15px;color:var(--ink);width:100%}.pt-b.ana{background:var(--accent);color:#fff}.pt-b:disabled{opacity:.45}
.pt-sat{display:flex;gap:8px}.pt-sat>*{flex:1;min-width:0}
.pt-sec{display:flex;gap:6px;align-items:center}.pt-sec>span{flex:none;width:84px;font-weight:800;font-size:13px;color:var(--ink-soft)}.pt-sec button{flex:1;min-width:0;padding:10px 2px;border-radius:11px;background:var(--bg2);font-weight:800;font-size:13.5px;color:var(--ink)}.pt-sec button.ak{background:var(--accent-soft);color:var(--accent-ink);box-shadow:inset 0 0 0 2px var(--accent)}
.pt-ust{display:flex;gap:8px;align-items:center}.pt-ust>button{flex:none;width:40px;height:40px;border-radius:12px;background:var(--bg2);font-weight:900;font-size:16px;color:var(--ink)}
.pt-ust>div{flex:1;font-weight:800;font-size:13.5px;color:var(--ink-soft);display:flex;flex-direction:column;gap:5px}.pt-ust b{color:var(--ink)}
.pt-sure{height:8px;border-radius:4px;background:var(--bg2);overflow:hidden}.pt-sure i{display:block;height:100%;width:100%;background:var(--accent);transition:width .25s linear}.pt-sure.az i{background:#f43f5e}
.pt-kutu{padding:14px;border-radius:16px;background:var(--bg2);display:flex;flex-direction:column;gap:9px}
.pt-kutu .pt-b:not(.ana),.pt-kutu .pt-etk>*{background:var(--card)}
.pt-kart{min-height:132px;padding:14px;border-radius:18px;border:0;width:100%;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;font-weight:800;display:flex;flex-direction:column;gap:6px;align-items:center;justify-content:center;text-align:center;font-size:15px;line-height:1.4}
.pt-kart big{font-size:27px;font-weight:900;line-height:1.15}.pt-kart.acik{background:linear-gradient(135deg,#334155,#1e293b)}.pt-kart small{font-weight:700;opacity:.85;font-size:13px}
.pt-kisi{display:grid;grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:7px}
.pt-kisi>*{display:flex;align-items:center;gap:7px;padding:11px 10px;border-radius:12px;background:var(--bg2);font-weight:800;font-size:14.5px;color:var(--ink);text-align:left;min-width:0;min-height:44px;border:2px solid transparent}
.pt-kisi>*::before{content:'';flex:none;width:10px;height:10px;border-radius:50%;background:var(--c)}.pt-kisi span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}.pt-kisi i{font-style:normal;font-size:12.5px;color:var(--ink-soft);flex:none}
.pt-kisi .sec{border-color:var(--accent);background:var(--accent-soft);color:var(--accent-ink)}.pt-kisi .olu{opacity:.45;text-decoration:line-through}.pt-kisi .yok{opacity:.55}
.pt-skor{display:flex;flex-direction:column;gap:5px}.pt-skor div{display:flex;gap:8px;padding:9px 12px;border-radius:11px;background:var(--bg2);font-weight:800}.pt-skor div span:first-child{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pt-skor div.ben{box-shadow:inset 0 0 0 2px var(--accent)}.pt-skor small{color:#16a34a;font-weight:800}
.pt input{width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:2px solid var(--line);background:var(--card);font:inherit;font-size:16px;font-weight:700;color:var(--ink);outline:none}.pt input:focus{border-color:var(--accent)}
.pt-etk{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.pt-etk>*{padding:7px 11px;border-radius:10px;background:var(--bg2);font-weight:800;font-size:13px;color:var(--ink)}.pt-etk .cizik{opacity:.4;text-decoration:line-through}
`;
const jOku = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) || v; } catch (e) { return v; } };

function kaydet(O) {
  registerGame({
    id: O.id, title: O.title, category: O.category, tags: O.tags, noRestart: true, aciklama: O.aciklama, cover: O.cover, icon: O.icon,
    shareText() { return this._paylas || `${O.title}: ailecek oynayalım mı?`; },
    render(root, api) {
      const oyun = this;
      if (!document.getElementById('pt-css')) { const s = document.createElement('style'); s.id = 'pt-css'; s.textContent = CSS; document.head.appendChild(s); }
      if (O.css && !document.getElementById('pt-css-' + O.id)) { const s = document.createElement('style'); s.id = 'pt-css-' + O.id; s.textContent = O.css; document.head.appendChild(s); }
      root.innerHTML = ''; root.classList.add('pt-mount');
      const kok = E('div', { class: 'pt' }); root.append(kok); const q = s => kok.querySelector(s);
      const D = Object.assign({ v: 1, oyn: 0, galip: 0 }, ...(O.ayar || []).map(a => ({ [a.k]: a.v })), (api.loadState && api.loadState()) || {});
      const sakla = () => { try { api.saveState && api.saveState(D); } catch (e) { } };
      const ses = n => { try { api.sound && api.sound(n); } catch (e) { } };
      let S = null, oda = null, birak = null, lobi = null, sohbetK = null, saat = 0, mod = '', ben = -1, sonHtml = '', sonAsama = '', hazir = 0, hazirAsama = '', isleniyor = false, sayilan = '', basla = 0;
      const simdi = () => mod === 'ag' ? Masa.simdi() : Date.now();
      const koltuk = p => { const K = oda ? oda.koltuklar() : []; return K[p]; };
      const varMi = p => mod === 'yz' ? true : !!(koltuk(p) && koltuk(p).var);
      const X = {
        esc, karis, D, ses, y: {}, get S() { return S; }, get ben() { return ben; }, get izle() { return ben < 0 || !S || !S.ak.includes(ben); }, get yz() { return mod === 'yz'; }, simdi, varMi,
        ad: p => mod === 'yz' ? (p === ben ? 'Sen' : ['', 'Deniz', 'Ada', 'Can'][p]) : koltuk(p) ? koltuk(p).n : 'Oyuncu ' + (p + 1),
        adR: p => `<span style="color:${RENK[p]};font-weight:900">${esc(X.ad(p))}</span>`,
        /* kişi listesi. s: { a: düğme eylemi, sec: seçili koltuk, sinif(p), ek(p), kapali(p) } */
        kisiler: (L, s) => `<div class="pt-kisi">${L.map(p => { const kap = !s.a || (s.kapali && s.kapali(p)), t = kap ? 'div' : 'button'; return `<${t} style="--c:${RENK[p]}" data-p="${p}" ${kap ? "" : `data-a="${s.a}"`} class="${s.sec === p ? 'sec ' : ''}${varMi(p) ? '' : 'yok '}${(s.sinif && s.sinif(p)) || ''}"><span>${esc(X.ad(p))}${p === ben ? ' (sen)' : ''}</span><i>${(s.ek && s.ek(p)) || (varMi(p) ? '' : 'koptu')}</i></${t}>`; }).join('')}</div>`,
        /* gizli kart: dokununca açılır, yeniden dokununca kapanır */
        kart: (ic, kapali) => `<button class="pt-kart ${X.y.kart ? 'acik' : ''}" data-a="_kart">${X.y.kart ? ic + '<small>Gizlemek için dokun</small>' : `<big>🂠</big>${kapali || 'Kartını görmek için dokun'}<small>Ekranını kimseye gösterme!</small>`}</button>`,
        skor: (ek) => `<div class="pt-skor">${S.ak.slice().sort((a, b) => (S.P[b] || 0) - (S.P[a] || 0)).map((p, i) => `<div class="${p === ben ? 'ben' : ''}"><span>${i + 1}. ${X.adR(p)}</span>${ek && ek(p) ? `<small>${ek(p)}</small>` : ''}<b>${S.P[p] || 0}</b></div>`).join('')}</div>`,
        /* durumu güvenli değiştir */
        async isle(f) { if (mod === 'yz') { const y = JSON.parse(JSON.stringify(S)); if (f(y) === false) return false; S = y; goster(); return true; }
          try { return await oda.isle(f); } catch (e) { api.toast && api.toast('Bağlantı kesildi, yeniden dene.'); return false; } },
        goster, tazele() { sonHtml = ''; goster(); },
        soyle(m) { if (!D.anlat) return; try { const u = new SpeechSynthesisUtterance(m); u.lang = 'tr-TR'; speechSynthesis.speak(u); } catch (e) { } },
        /* çevrimiçi sonuç (haftalık sıralama, son oynananlar): anahtar aynı sonucun iki kez sayılmasını önler */
        sonuc(kazandi, anahtar, puan) { const k = (oda ? oda.kod : 'yz' + basla) + ':' + anahtar; if (sayilan === k || X.izle) return; sayilan = k; D.oyn++; if (kazandi) { D.galip++; try { window.FX && FX.confetti(); } catch (e) { } } sakla();
          api.submitScore(puan == null ? D.galip : puan); ses(kazandi ? 'win' : 'lose'); if (mod === 'ag') Masa.sonuc(oda, kazandi ? 1 : 0, anahtar); },
        paylas(m) { oyun._paylas = m + '\nerdevelop.com/oyunlar/#o/' + O.id; },
      };
      function temizle() { clearInterval(saat); try { speechSynthesis.cancel(); } catch (e) { } if (sohbetK) sohbetK.kapat(); sohbetK = null; if (lobi) { const x = lobi.kapat(); lobi = null; if (x) x.ayril(); } if (birak) birak(); birak = null; if (oda) oda.ayril(); oda = null; S = null; mod = ''; ben = -1; sonHtml = sonAsama = ''; X.y = {}; }
      function menu() {
        temizle();
        kok.innerHTML = `<h2>${O.emoji} ${O.title}</h2><p>${O.tanit}</p>
          ${(O.ayar || []).map(a => `<div class="pt-sec"><span>${a.ad}</span>${a.sec.map(([v, t]) => `<button data-s="${a.k}" data-v="${v}" class="${D[a.k] === v ? 'ak' : ''}">${t}</button>`).join('')}</div>`).join('')}
          <button class="pt-b ana" data-a="_ag">🌐 Ailenle, arkadaşlarınla oyna (${O.enAz}–${O.enCok} kişi)</button>${O.yz ? '<button class="pt-b" data-a="_yz">🤖 Bilgisayara karşı</button>' : ''}
          <p style="font-size:13px">${O.ozel ? '🎙️ Aynı odadayken ya da görüntülü/sesli aramadayken en keyiflisi. ' : ''}${(O.ayar || []).length ? 'Seçimler, oyunu başlatan kişininkidir.' : ''}${D.oyn ? ` · ${D.oyn} oyun, ${D.galip} galibiyet` : ''}</p>`;
        if (new URLSearchParams(location.search).get('masa') && location.hash.startsWith('#o/' + O.id) && !kaydet[O.id]) { kaydet[O.id] = true; agLobi(); }
      }
      function agLobi() {
        temizle(); if (!window.Masa) { kok.innerHTML = '<p>Çevrimiçi bölüm yüklenemedi.</p><button class="pt-b" data-a="_menu">‹ Geri</button>'; return; }
        const oturan = o => o.koltuklar().map((k, i) => k && k.var ? i : -1).filter(i => i >= 0);
        lobi = Masa.lobi(kok, { oyun: O.id, koltuk: O.enCok, koltukSec: [O.enAz, O.enCok], enAz: O.enAz, eksik: true, ozel: !!O.ozel, baslik: O.title, onGeri: menu,
          onIzle: O.ozel ? null : o => { lobi = null; agBasla(o); }, baslat: o => { const L = oturan(o); if (L.length < O.enAz) return; o.baslat(yeniDurum(L, null, Masa.simdi())); }, onOda: o => { lobi = null; agBasla(o); } });
      }
      function yeniDurum(ak, onceki, t) { const d = O.yeni(ak, D, onceki, t); d.ak = ak; d.no = onceki ? (onceki.no || 1) + 1 : 1; if (!d.P) d.P = {}; return d; }
      function agBasla(o) {
        oda = o; mod = 'ag'; basla = Date.now(); kok.innerHTML = '<p>Oyun hazırlanıyor…</p>';
        birak = o.dinle(v => { if (!v) { S = null; clearInterval(saat); kok.innerHTML = '<p>Oda kapandı.</p><button class="pt-b ana" data-a="_menu">Menü</button>'; return; } const d = o.durum(); if (!d) return; ben = o.izleyici ? -1 : o.ben; S = d; goster(); });
        if (Masa.sohbet && !o.izleyici) { const yer = E('div', { class: 'pt-sat', style: { marginTop: '10px' } }); root.append(yer); const k = Masa.sohbet(o, { yer, koltuk: p => q(`.pt-kisi [data-p="${p}"]`) || q('.pt-ust>div') }); sohbetK = { kapat() { k.kapat(); yer.remove(); } }; }
        saat = setInterval(tik, 250);
      }
      function yzBasla() { temizle(); mod = 'yz'; ben = 0; basla = Date.now(); S = yeniDurum([0, 1, 2, 3], null, Date.now()); goster(); saat = setInterval(tik, 250); }
      function tik() {
        if (!S) return; const t = simdi();
        if (S.bit) { const k = Math.max(0, S.bit - t), i = q('.pt-sure i'), y = q('#pt-kalan'); if (i) { i.style.width = Math.min(100, k / S.sure * 100) + '%'; i.parentNode.classList.toggle('az', k < 6000); } if (y) { const n = Math.ceil(k / 1000); y.textContent = n >= 60 ? Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0') : n + ' sn'; } }
        if (O.tik) O.tik(X, t);
        if (S.d === 'bitti' || X.izle && mod === 'ag') return;
        const as = JSON.stringify([S.d, S.bit, S.tur]); if (as !== hazirAsama) { hazirAsama = as; hazir = 0; }
        const Y = JSON.parse(JSON.stringify(S)); if (O.ilerlet(Y, t, varMi, X) === false) { hazir = 0; return; }
        if (!hazir) hazir = Date.now(); const sira = mod === 'yz' ? 0 : Math.max(0, S.ak.filter(varMi).indexOf(ben));
        if (isleniyor || Date.now() - hazir < sira * 2500) return;
        isleniyor = true; X.isle(d => JSON.stringify([d.d, d.bit, d.tur]) !== as ? false : O.ilerlet(d, simdi(), varMi, X)).finally(() => { isleniyor = false; });
      }
      function goster() {
        if (!S) return; const as = [S.no, S.tur, S.d, S.bas || ''].join(':');
        if (as !== sonAsama) { sonAsama = as; const kart = O.kartKalir && X.y.kart; X.y = { kart }; sonHtml = ''; if (O.girince) O.girince(X); }
        const govde = O.ciz(X), ust = `<div class="pt-ust"><button data-a="_cik" aria-label="Çık">‹</button><div><span>${O.ustYazi ? O.ustYazi(X) : esc(O.title)}${S.bit ? ' · <b id="pt-kalan"></b>' : ''}</span>${S.bit ? '<div class="pt-sure"><i></i></div>' : ''}</div></div>`;
        const son = S.d !== 'bitti' ? '' : `${X.izle ? '' : `<button class="pt-b ana" data-a="_yine">🔁 ${O.yine || 'Yeniden oyna'}</button>`}<div class="pt-sat"><button class="pt-b" data-a="_paylas">Paylaş</button><button class="pt-b" data-a="_menu">Menü</button></div>`;
        const h = ust + (X.izle && mod === 'ag' ? '<p>👀 İzliyorsun</p>' : '') + govde + son; if (h === sonHtml) return; sonHtml = h;
        /* yeniden çizerken yazılmakta olan metin ve imleç korunur */
        const e = document.activeElement, od = e && kok.contains(e) && e.id ? [e.id, e.selectionStart, e.selectionEnd] : null, yazi = {}; kok.querySelectorAll('input[id]').forEach(i => { yazi[i.id] = i.value; });
        kok.innerHTML = h; for (const id in yazi) { const i = document.getElementById(id); if (i) i.value = yazi[id]; }
        if (od) { const i = document.getElementById(od[0]); if (i) { i.focus({ preventScroll: true }); try { i.setSelectionRange(od[1], od[2]); } catch (x) { } } }
        tik();
      }
      kok.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b || b.disabled || b.closest('.ms')) return;
        if (b.dataset.s) { const v = b.dataset.v; D[b.dataset.s] = isNaN(v) ? v : +v; sakla(); ses('click'); return menu(); }
        const a = b.dataset.a; if (!a) return;
        if (a === '_ag') agLobi(); else if (a === '_yz') yzBasla(); else if (a === '_menu') menu();
        else if (a === '_kart') { X.y.kart = !X.y.kart; ses('tap'); goster(); }
        else if (a === '_cik') { if (S && S.d !== 'bitti' && !b.dataset.emin) { b.dataset.emin = 1; b.textContent = '✕?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.emin; b.textContent = '‹'; } }, 2500); return; } menu(); }
        else if (a === '_paylas') { try { navigator.share ? navigator.share({ text: oyun.shareText() }).catch(() => { }) : navigator.clipboard.writeText(oyun.shareText()).then(() => api.toast && api.toast('Sonuç kopyalandı')); } catch (x) { } }
        else if (a === '_yine') { if (mod === 'yz') return yzBasla(); const L = oda.koltuklar().map((k, i) => k && k.var ? i : -1).filter(i => i >= 0); if (L.length < O.enAz) return api.toast && api.toast(`En az ${O.enAz} kişi gerekli.`);
          X.isle(d => { if (d.d !== 'bitti') return false; const y = yeniDurum(L, JSON.parse(JSON.stringify(d)), simdi()); for (const k in d) delete d[k]; Object.assign(d, y); }); }
        else if (S && !X.izle) O.tikla(a, b.dataset, X);
      });
      kok.addEventListener('keydown', e => { if (e.target.tagName !== 'INPUT' || e.target.closest('.ms')) return; e.stopPropagation(); if (e.key === 'Enter' && e.target.dataset.gir) { const b = q(`[data-a="${e.target.dataset.gir}"]`); if (b) b.click(); } });
      api.onCleanup(() => { temizle(); root.classList.remove('pt-mount'); });
      menu();
      if (/[?&]pttest/.test(location.search)) window.__pt = { X, S: () => S, oda: () => oda };
    }
  });
}
window.Parti = Object.assign({ kaydet, esc, RENK }, ORTAK);
})();
