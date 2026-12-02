/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Profil sayfası — seviye ve XP, sayılarla özet, son 3 haftanın grafiği, favoriler ve en çok oynananlar, rekorlar, rozetler,
   arkadaşlarla haftalık yarış (bu haftanın çevrimiçi galibiyetleri, Masa.arkadasSira). Oyun kabuğunda açılır: #o/profil.
   Favoriler: localStorage 'ob-fav' (oyun kimlikleri dizisi); oyun ekranındaki ☆ düğmesiyle eklenir. */
(function () {
'use strict';
const FAV = 'ob-fav';
const Fav = window.Fav = {
  liste() { try { const L = JSON.parse(localStorage.getItem(FAV) || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } },
  var(id) { return Fav.liste().includes(id); },
  degistir(id) { let L = Fav.liste(); L = L.includes(id) ? L.filter(x => x !== id) : [id].concat(L).slice(0, 40); try { localStorage.setItem(FAV, JSON.stringify(L)); } catch (e) { } try { window.dispatchEvent(new CustomEvent('ob-fav')); } catch (e) { } return L.includes(id); }
};
const en = () => !!(window.Dil && Dil.en), t = (tr, e) => en() ? e : tr, cv = x => window.Dil && Dil.cevir ? Dil.cevir(x) : x;
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CSS = `
.pf-mount{padding:10px!important;align-items:stretch!important;justify-content:flex-start!important}
.pf{width:min(620px,100%);margin:0 auto;display:flex;flex-direction:column;gap:12px}
.pf-kart{background:var(--card);border-radius:18px;padding:14px;box-shadow:0 1px 0 var(--line,rgba(0,0,0,.06)),0 6px 20px rgba(15,23,42,.05)}
.pf-kart h3{margin:0 0 10px;font-size:15px;font-weight:900;display:flex;align-items:center;gap:8px}.pf-kart h3 small{margin-left:auto;font-weight:700;font-size:12px;color:var(--ink-soft)}
.pf-bas{display:flex;gap:12px;align-items:center}.pf-av{width:58px;height:58px;border-radius:50%;display:grid;place-items:center;font-size:26px;font-weight:900;color:#fff;background:linear-gradient(135deg,#818cf8,#2dd4bf);flex:none}
.pf-bas b{font-size:19px;display:block}.pf-bas span{font-weight:700;color:var(--ink-soft);font-size:13px}.pf-bas .xp{flex:1;min-width:0}
.pf-bar{height:9px;border-radius:5px;background:var(--bg2);overflow:hidden;margin-top:6px}.pf-bar i{display:block;height:100%;border-radius:5px;background:linear-gradient(90deg,#818cf8,#2dd4bf)}
.pf-say{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.pf-say div{padding:10px 6px;border-radius:13px;background:var(--bg2);text-align:center}.pf-say b{display:block;font-size:21px;line-height:1.1}.pf-say small{font-size:11px;font-weight:800;color:var(--ink-soft)}
.pf-graf{display:flex;align-items:flex-end;gap:3px;height:110px;padding-top:4px}.pf-graf span{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px;height:100%;min-width:0}
.pf-graf i{width:100%;border-radius:4px 4px 2px 2px;background:var(--accent-soft);min-height:3px}.pf-graf span.bu i{background:var(--accent)}.pf-graf span.hs i{background:color-mix(in srgb,var(--accent) 45%,var(--accent-soft))}
.pf-graf small{font-size:9.5px;font-weight:800;color:var(--ink-soft);height:12px}.pf-graf em{font-style:normal;font-size:9.5px;font-weight:800;color:var(--ink-soft);height:12px}
.pf-hf{display:flex;gap:8px;margin-top:10px}.pf-hf div{flex:1;padding:8px;border-radius:12px;background:var(--bg2);font-size:12.5px;font-weight:700;color:var(--ink-soft);text-align:center}.pf-hf b{display:block;color:var(--ink);font-size:16px}
.pf-oy{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:7px}.pf-oy button{display:flex;align-items:center;gap:8px;padding:8px;border-radius:12px;background:var(--bg2);font-weight:800;font-size:13px;color:var(--ink);text-align:left;min-width:0}
.pf-oy img{width:34px;height:34px;border-radius:9px;flex:none}.pf-oy span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pf-oy small{display:block;font-weight:700;color:var(--ink-soft);font-size:11px}
.pf-bos{margin:0;font-weight:700;color:var(--ink-soft);font-size:13px;line-height:1.45}
.pf-sira{display:flex;flex-direction:column;gap:5px}.pf-sira div{display:flex;align-items:center;gap:9px;padding:9px 11px;border-radius:12px;background:var(--bg2);font-weight:800;font-size:14px}.pf-sira div.ben{box-shadow:inset 0 0 0 2px var(--accent);background:var(--accent-soft)}
.pf-sira i{font-style:normal;width:26px;text-align:center}.pf-sira span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pf-sira em{font-style:normal;font-size:12px;color:var(--ink-soft);font-weight:700}
.pf-alt{display:flex;gap:7px;flex-wrap:wrap}.pf-alt button{flex:1;padding:11px;border-radius:12px;background:var(--bg2);font-weight:800;font-size:13.5px;color:var(--ink)}
`;
const GUN = () => en() ? ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] : ['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'];
function oyunBtn(g, alt) { return `<button type="button" data-oyun="${esc(g.id)}"><img src="logo/${esc(g.id)}.svg" alt="" loading="lazy" onerror="this.style.visibility='hidden'"><span>${esc(g.title)}${alt ? `<small>${esc(alt)}</small>` : ''}</span></button>`; }
function render(root, api, ac) {
  if (!document.getElementById('pf-css')) { const s = document.createElement('style'); s.id = 'pf-css'; s.textContent = CSS; document.head.appendChild(s); }
  root.innerHTML = ''; root.classList.add('pf-mount');
  const kok = document.createElement('div'); kok.className = 'pf'; root.append(kok);
  const G = (window.GAMES || []).filter(g => !g.gizli && !g.sayfa), bul = id => G.find(g => g.id === id);
  let canli = true;
  function ciz() {
    if (!canli) return;
    const P = window.Progress, s = P ? P.state() : { level: 1, into: 0, need: 100, xp: 0, totalPlays: 0, distinct: 0, records: 0, gorevSay: 0, badges: [] }, oz = P && P.ozet ? P.ozet() : { dailyDone: 0, gorevSeri: 0, enSeri: 0 };
    const u = window.Auth && Auth.current, ad = (u && u.name) || (window.Masa && Masa.adAl && Masa.adAl()) || t('Misafir', 'Guest'), pct = Math.min(100, Math.round(s.into / Math.max(1, s.need) * 100));
    const rozet = s.badges.filter(b => b.got).length; adBen = ad;
    /* grafik: son 21 gün */
    const H = P && P.gecmis ? P.gecmis(21) : [], mx = Math.max(1, ...H.map(x => x.oyun + x.acilis * .3));
    const bu = H.slice(14).reduce((a, x) => a + x.oyun, 0), once = H.slice(7, 14).reduce((a, x) => a + x.oyun, 0), xpBu = H.slice(14).reduce((a, x) => a + x.xp, 0), aktif = H.slice(14).filter(x => x.oyun || x.acilis).length;
    /* favoriler + en çok oynananlar */
    const fav = Fav.liste().map(bul).filter(Boolean), say = P && P.sayilar ? P.sayilar() : {};
    const enCok = Object.entries(say).filter(([id]) => bul(id)).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const bests = (window.Store && Store.allBests && Store.allBests()) || {}, rek = G.filter(g => bests[g.id] > 0).sort((a, b) => bests[b.id] - bests[a.id]);
    kok.innerHTML = `
      <div class="pf-kart"><div class="pf-bas"><div class="pf-av">${esc((ad[0] || '?').toLocaleUpperCase('tr-TR'))}</div><div class="xp"><b>${esc(ad)}</b><span>${t('Seviye', 'Level')} ${s.level} · ${s.xp} XP${oz.gorevSeri ? ` · 🔥 ${oz.gorevSeri} ${t('gün görev serisi', 'day quest streak')}` : ''}</span><div class="pf-bar"><i style="width:${pct}%"></i></div><span style="font-size:11.5px">${t(`Sonraki seviyeye ${s.need - s.into} XP`, `${s.need - s.into} XP to next level`)}</span></div></div></div>
      <div class="pf-say"><div><b>${s.totalPlays}</b><small>${t('oyun bitirdin', 'games finished')}</small></div><div><b>${s.distinct}</b><small>${t('farklı oyun', 'different games')}</small></div><div><b>${oz.dailyDone}</b><small>${t('günün bulmacası', 'daily puzzles')}</small></div>
        <div><b>${s.records}</b><small>${t('rekor', 'records')}</small></div><div><b>${oz.enSeri}</b><small>${t('en uzun seri', 'longest streak')}</small></div><div><b>${rozet}/${s.badges.length}</b><small>${t('rozet', 'badges')}</small></div></div>
      <div class="pf-kart"><h3>📊 ${t('Son 3 hafta', 'Last 3 weeks')}<small>${t('günlük bitirilen oyun', 'games finished per day')}</small></h3>
        <div class="pf-graf">${H.map((x, i) => `<span class="${x.bugun ? 'bu' : i >= 14 ? 'hs' : ''}" title="${new Date(x.t).toLocaleDateString(en() ? 'en-GB' : 'tr-TR', { day: 'numeric', month: 'short' })}: ${x.oyun}"><em>${x.oyun || ''}</em><i style="height:${Math.round((x.oyun + x.acilis * .3) / mx * 80)}px"></i><small>${i % 7 === 6 || x.bugun ? GUN()[x.gun] : ''}</small></span>`).join('')}</div>
        <div class="pf-hf"><div><b>${bu}</b>${t('bu hafta oyun', 'games this week')}</div><div><b>${bu - once >= 0 ? '+' : ''}${bu - once}</b>${t('geçen haftaya göre', 'vs last week')}</div><div><b>${aktif}/7</b>${t('aktif gün', 'active days')}</div><div><b>${xpBu}</b>XP</div></div></div>
      <div class="pf-kart"><h3>⭐ ${t('Favorilerin', 'Your favourites')}<small>${fav.length}</small></h3>${fav.length ? `<div class="pf-oy">${fav.map(g => oyunBtn(g)).join('')}</div>` : `<p class="pf-bos">${t('Bir oyunu açıp üstteki ☆ düğmesine dokununca buraya eklenir; ana sayfada da “⭐ Favoriler” olarak görünür.', 'Open a game and tap the ☆ button at the top to add it here; it also appears as “⭐ Favourites” on the home page.')}</p>`}
        ${enCok.length ? `<h3 style="margin-top:14px">🕹️ ${t('En çok oynadıkların', 'Most played')}</h3><div class="pf-oy">${enCok.map(([id, n]) => oyunBtn(bul(id), `${n} ${t('kez', 'times')}`)).join('')}</div>` : ''}</div>
      <div class="pf-kart"><h3>👥 ${t('Arkadaşlarınla bu hafta', 'This week with friends')}<small id="pf-hafta"></small></h3><div id="pf-ark"><p class="pf-bos">${t('Yükleniyor…', 'Loading…')}</p></div></div>
      <div class="pf-kart"><h3>🏆 ${t('Rekorların', 'Your records')}<small>${rek.length}</small></h3>${rek.length ? `<div class="pf-oy">${rek.map(g => oyunBtn(g, String(bests[g.id]))).join('')}</div>` : `<p class="pf-bos">${t('Henüz rekor yok — bir oyun oyna!', 'No records yet — play a game!')}</p>`}</div>
      <div class="pf-kart"><h3>🏅 ${t('Rozetler', 'Badges')}<small>${rozet}/${s.badges.length}</small></h3>${['Genel', 'Günlük', 'Masa', 'Bulmaca', 'Çevrimiçi'].map(k => { const L = s.badges.filter(b => b.kat === k); if (!L.length) return '';
        return `<div class="badge-kat">${cv(k)} <small>${L.filter(b => b.got).length}/${L.length}</small></div><div class="badge-grid">${L.map(b => `<div class="badge${b.got ? ' got' : ''}" title="${esc(cv(b.desc))}"><span class="badge-emoji">${b.emoji}</span><span class="badge-name">${esc(cv(b.name))}</span><span class="badge-desc">${esc(cv(b.desc))}</span>${b.got ? '' : b.hedef > 1 ? `<span class="badge-bar"><i style="width:${Math.round(b.il / b.hedef * 100)}%"></i></span><span class="badge-il">${b.il}/${b.hedef}</span>` : ''}</div>`).join('')}</div>`; }).join('')}</div>
      <div class="pf-alt"><button type="button" data-pf="paylas">📤 ${t('Profilimi paylaş', 'Share my profile')}</button><button type="button" data-pf="hesap">${u ? '👤 ' + t('Hesap', 'Account') : '🔑 ' + t('Giriş yap', 'Sign in')}</button></div>`;
    arkadas();
  }
  let adBen = '';
  async function arkadas() {
    const el = kok.querySelector('#pf-ark'); if (!el) return;
    if (!window.Masa || !Masa.arkadasSira) { el.innerHTML = `<p class="pf-bos">${t('Çevrimiçi bölüm yüklenemedi.', 'Online features are unavailable.')}</p>`; return; }
    const A = Masa.arkadaslar ? Masa.arkadaslar() : [];
    try {
      const R = await Promise.race([Masa.arkadasSira(), new Promise((_, r) => setTimeout(() => r(new Error('zaman')), 9000))]); if (!canli || !kok.contains(el)) return;
      const h = kok.querySelector('#pf-hafta'); if (h) h.textContent = R.aralik;
      const md = ['🥇', '🥈', '🥉'];
      el.innerHTML = `<div class="pf-sira">${R.liste.map((x, i) => `<div class="${x.ben ? 'ben' : ''}"><i>${md[i] || i + 1}</i><span>${esc(x.ben && (!x.n || x.n === '?') ? adBen : x.n)}${x.ben ? ' (' + t('sen', 'you') + ')' : ''}</span><b>${x.g}</b><em>${t('galibiyet', 'wins')} · ${x.o} ${t('oyun', 'games')}</em></div>`).join('')}</div>
        <p class="pf-bos" style="margin-top:8px">${A.length ? t('Bu haftaki çevrimiçi galibiyetler sayılır (tavla, okey, batak, king ve diğer masa oyunları). Pazartesi sıfırlanır.', 'Online wins this week count (backgammon, okey, batak, king and other table games). Resets on Monday.') : t('Henüz arkadaş eklemedin. Çevrimiçi bir masa oyununda “👥 Arkadaşlar” bölümünden birlikte oynadığın kişileri ekle; burada haftalık yarışırsınız.', 'You haven’t added any friends yet. In an online table game, open “👥 Friends” and add people you played with; then you race here every week.')}</p>`;
    } catch (e) { if (canli) el.innerHTML = `<p class="pf-bos">${t('Sıralama şu an alınamadı (bağlantı yok ya da çevrimiçi hizmet kapalı).', 'Couldn’t load the ranking right now (offline or the online service is off).')}</p>`; }
  }
  kok.addEventListener('click', e => {
    const o = e.target.closest('[data-oyun]'); if (o) { const g = bul(o.dataset.oyun); if (g && ac) ac(g); return; }
    const b = e.target.closest('[data-pf]'); if (!b) return;
    if (b.dataset.pf === 'hesap') { const x = document.getElementById('accountBtn'); if (x) x.click(); }
    else if (b.dataset.pf === 'paylas') { const s = window.Progress ? Progress.state() : null; if (!s) return; const m = t(`Oyun Bahçesi’nde seviye ${s.level}: ${s.totalPlays} oyun, ${s.distinct} farklı oyun, ${s.badges.filter(x => x.got).length} rozet 🎮`, `Game Garden level ${s.level}: ${s.totalPlays} games, ${s.distinct} different games, ${s.badges.filter(x => x.got).length} badges 🎮`) + '\nerdevelop.com/oyunlar/';
      try { navigator.share ? navigator.share({ text: m }) : (navigator.clipboard.writeText(m), api.toast && api.toast(t('Kopyalandı', 'Copied'))); } catch (x) { } }
  });
  const yenile = () => ciz(); addEventListener('ob-ilerleme', yenile); addEventListener('ob-fav', yenile);
  api.onCleanup(() => { canli = false; removeEventListener('ob-ilerleme', yenile); removeEventListener('ob-fav', yenile); root.classList.remove('pf-mount'); });
  ciz();
}
window.ProfilSayfa = { render };
})();
