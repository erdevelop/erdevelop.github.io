/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Savaş bildirimleri
   · Savaş sahnesinin altında "Bu tür savaşlarda bir daha gösterme" kutusu (tür: dalga, sefer, lord, savunma)
   · Kapatılan türde sahne açılmaz; yerine alttan kısa bir bildirim ve "Raporu aç" düğmesi çıkar
   · Ayarlar › "Savaş bildirimleri" kartı: her tür için ayrı anahtar (eski "Savaş sahnesini göster" ayarı buraya taşındı)
   Durum: kAyar.sahneKapa = { dalga: 1, ... }. Yalnızca tanımlar içerir; sbInit icerikInit içinden çağrılır. */

const SB_TUR = {
  dalga: { i: '🌊', ad: ['Dalga saldırıları', 'Wave attacks'] },
  sefer: { i: '🗺️', ad: ['Seferler', 'Marches'], alt: ['kamp, toprak, boss, ejderha, oyuncu saldırısı', 'camps, lands, bosses, dragons, player attacks'] },
  lord: { i: '👑', ad: ['Lord savaşları', 'Lord battles'] },
  zindan: { i: '🏰', ad: ['Zindan ve kule', 'Dungeon and tower'], alt: ['asker kaybı olmayan savaşlar', 'battles without troop losses'] }, // 17.396
  savunma: { i: '🛡️', ad: ['Savunma', 'Defence'], alt: ['baskın ve misilleme', 'raids and retaliation'] }
};
function sbIk(t) { if (t === 'zindan' && typeof IK_VAR !== 'undefined' && IK_VAR['b-zindan'] && typeof ikRes === 'function') return ikRes('b-zindan', SB_TUR[t].i); return typeof IK_VAR !== 'undefined' && IK_VAR['sbl-' + t] && typeof ikRes === 'function' ? ikRes('sbl-' + t, SB_TUR[t].i) : SB_TUR[t].i; }
function sbTur(d) {
  if (!d) return 'sefer';
  if (d.yer === 'zindan' || d.yer === 'kule') return 'zindan';
  if (!d.kind && d.yer && d.yer !== 'savunma' && d.yer !== 'siginma') return 'sefer'; // 17.396: haydut, destan, taht... savunma sayılıyordu // 17.350: oyuncuya giden saldırı savunma değildir
  if (d.yer === 'savunma' || !d.kind) return 'savunma';
  if (d.kind === 'wave') return 'dalga';
  if (d.kind === 'lord') return 'lord';
  return 'sefer';
}
function sbKapa() { if (!kAyar.sahneKapa || typeof kAyar.sahneKapa !== 'object') kAyar.sahneKapa = {}; return kAyar.sahneKapa; }
function sbAcik(t) { return !sbKapa()[t]; }
function sbAyarla(t, acik) { const K = sbKapa(); if (acik) delete K[t]; else K[t] = 1; try { kSak(); } catch (e) { } sbKartCiz(); }

/* sahne yerine kısa bildirim */
let _sbT = 0;
function sbBildir(d) {
  let el = $('sbBil');
  if (!el) {
    el = document.createElement('div'); el.id = 'sbBil'; el.setAttribute('role', 'status');
    el.innerHTML = '<span id="sbBilM"></span><button type="button" class="sm g" id="sbBilR"></button><button type="button" class="mini" id="sbBilX" aria-label="' + kkL('Kapat', 'Close') + '">✕</button>';
    document.body.appendChild(el);
    el.addEventListener('click', function (e) {
      if (e.target.id === 'sbBilX') { el.classList.remove('on'); return; }
      if (e.target.id === 'sbBilR') { const rid = el.dataset.rid; el.classList.remove('on'); try { if (typeof mapKapa === 'function' && window.mapOpen) mapKapa(); if (rid === 'posta') { if (typeof postaAc === 'function') postaAc('savas'); return; } kkRapGoster(+rid || rid); } catch (er) { } }
    });
  }
  const c = d.cap || {}, lost = Math.max(0, Math.round(kkTot(c.A0 || {}) - kkTot(c.A1 || {})));
  const cn = d.yer === 'canavar'; // haftalık canavara vuruş yenilgi değildir
  $('sbBilM').textContent = (cn ? '👹 ' : d.win ? '🏆 ' : '💀 ') + kkT(d.ad) + ': ' + (cn ? fmt(d.hasar || 0) + (d.dunya ? kkL(' puan', ' points') : kkL(' hasar', ' damage')) : d.win ? kkL('zafer', 'victory') : kkL('yenilgi', 'defeat')) + kkL(' · kayıp ', ' · losses ') + fmt(lost);
  const r = $('sbBilR'); r.textContent = kkL('Raporu aç', 'Open report'); r.classList.toggle('hide', !d.rid); el.dataset.rid = d.rid || '';
  el.classList.toggle('yen', !d.win); el.classList.add('on');
  clearTimeout(_sbT); _sbT = setTimeout(function () { el.classList.remove('on'); }, 6500);
}

/* 17.393: sahne açılamayan savaşlar tek satırda toplanır; oyuncu ekrana dönünce (ilk dokunuşta) gösterilir */
let _sbL = [];
function sbBirik(d) {
  _sbL.push(d); if (_sbL.length > 200) _sbL.shift();
  if (!document.hidden && Date.now() - kkSonDokun <= SAH_BOSTA) sbBirikGoster();
}
function sbBirikGoster() {
  if (!_sbL.length || document.hidden) return; const L = _sbL.splice(0);
  if (L.length === 1) return sbBildir(L[0]);
  sbBildir(L[L.length - 1]);
  const z = L.filter(function (d) { return d.win; }).length, kay = L.reduce(function (a, d) { const c = d.cap || {}; return a + Math.max(0, Math.round(kkTot(c.A0 || {}) - kkTot(c.A1 || {}))); }, 0);
  $('sbBilM').textContent = '⚔️ ' + kkL(L.length + ' savaş bitti: ' + z + ' zafer' + (L.length - z ? ', ' + (L.length - z) + ' yenilgi' : ''), L.length + ' battles ended: ' + z + ' won' + (L.length - z ? ', ' + (L.length - z) + ' lost' : '')) + kkL(' · kayıp ', ' · losses ') + fmt(kay);
  $('sbBil').classList.toggle('yen', z < L.length);
  const r = $('sbBilR'); r.textContent = kkL('Raporlar', 'Reports'); r.classList.remove('hide'); $('sbBil').dataset.rid = 'posta';
}
addEventListener('pointerdown', function () { setTimeout(function () { if (!window.kkSahneAkt) sbBirikGoster(); }, 400); }, { passive: true });

/* Ayarlar kartı */
function sbKartCiz() {
  const a = $('sbKart'); if (!a) return;
  a.querySelectorAll('[data-sbt]').forEach(function (b) { const on = sbAcik(b.dataset.sbt); b.textContent = on ? kkL('Sahne açık', 'Scene on') : kkL('Yalnız bildirim', 'Notice only'); b.classList.toggle('g', !on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
}
function sbKartKur() {
  const body = document.querySelector('#ayarModal .amodal-body'); if (!body || $('sbKart')) return;
  const a = document.createElement('article'); a.className = 'card'; a.id = 'sbKart';
  a.innerHTML = '<p style="margin:0 0 4px;font-weight:800">⚔️ ' + kkL('Savaş bildirimleri', 'Battle notifications') + '</p><p class="eff" style="margin:0 0 8px;font-size:12.5px;color:var(--mute)">' + kkL('Savaş bitince sahne kendiliğinden açılsın mı? Kapalıysa yalnızca kısa bir bildirim ve “Raporu aç” düğmesi çıkar.', 'Should the battle scene open by itself? If off, only a short notice with an “Open report” button appears.') + '</p>' +
    Object.keys(SB_TUR).map(function (t) { return '<div class="kch sbs"><span>' + sbIk(t) + ' ' + kkEsc(kkL(SB_TUR[t].ad[0], SB_TUR[t].ad[1])) + (SB_TUR[t].alt ? '<small>' + kkEsc(kkL(SB_TUR[t].alt[0], SB_TUR[t].alt[1])) + '</small>' : '') + '</span><button class="sm" type="button" data-sbt="' + t + '"></button></div>'; }).join('');
  const hb = $('hbKart'), dp = $('dpKart'); if (hb) hb.after(a); else if (dp) dp.after(a); else body.appendChild(a);
  a.addEventListener('click', function (e) { const b = e.target.closest('[data-sbt]'); if (b) sbAyarla(b.dataset.sbt, !sbAcik(b.dataset.sbt)); });
  // eski tek anahtar bu karta taşındı
  const eski = $('aySahne'); if (eski) { const lb = eski.closest('label'); if (lb) lb.style.display = 'none'; }
  sbKartCiz();
}

function sbInit() {
  // eski ayar: sahne tamamen kapalıysa bütün türleri kapalı say, ana anahtarı aç
  try { if (kAyar.sahne === false) { Object.keys(SB_TUR).forEach(function (t) { sbKapa()[t] = 1; }); kAyar.sahne = true; kSak(); } } catch (e) { }
  if (typeof kkSahneOyna === 'function' && !kkSahneOyna._sb) {
    const o = kkSahneOyna;
    kkSahneOyna = function (d) { if (d && !d.izle && !sbAcik(sbTur(d))) { /* rapordan İzle'ye basılınca her zaman oynar */ try { sbBildir(d); } catch (e) { } return; } return o.apply(this, arguments); };
    kkSahneOyna._sb = 1;
  }
  if (typeof kkSahneSiradaki === 'function' && !kkSahneSiradaki._sb) {
    const o = kkSahneSiradaki;
    kkSahneSiradaki = function () {
      const r = o.apply(this, arguments);
      try {
        const ft = document.querySelector('#kkSah .kks-ft'); if (!ft) return r;
        let lb = $('sbGizle'); if (!lb) { lb = document.createElement('label'); lb.id = 'sbGizle'; lb.className = 'sbg'; lb.innerHTML = '<input type="checkbox" id="sbGizleC"> <span id="sbGizleT"></span>'; ft.appendChild(lb); }
        const d = kkSahneAkt && kkSahneAkt.d, t = sbTur(d);
        $('sbGizleC').checked = false; lb.dataset.t = t;
        $('sbGizleT').textContent = kkL('Bu tür savaşlarda bir daha gösterme', 'Don’t show for this kind of battle') + ' (' + kkL(SB_TUR[t].ad[0], SB_TUR[t].ad[1]).split(' (')[0].toLocaleLowerCase(kkL('tr', 'en')) + ')';
      } catch (e) { }
      return r;
    };
    kkSahneSiradaki._sb = 1;
  }
  if (typeof kkSahneKapat === 'function' && !kkSahneKapat._sb) {
    const o = kkSahneKapat;
    kkSahneKapat = function () {
      try {
        const c = $('sbGizleC'), lb = $('sbGizle');
        if (c && c.checked && lb && lb.dataset.t) {
          const t = lb.dataset.t; sbAyarla(t, false); c.checked = false;
          kkSahneQ = (kkSahneQ || []).filter(function (d) { if (sbTur(d) !== t) return true; try { sbBildir(d); } catch (e) { } return false; });
          setTimeout(function () { toast(kkL('Bu tür savaş sahneleri kapatıldı. Ayarlar › Savaş bildirimleri’nden geri açabilirsin.', 'These battle scenes are off. Turn them back on in Settings › Battle notifications.')); }, 300);
        }
      } catch (e) { }
      return o.apply(this, arguments);
    };
    kkSahneKapat._sb = 1;
  }
  const st = document.createElement('style');
  st.textContent = '#kkSah .sbg{flex-basis:100%;display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--mute);font-weight:700;cursor:pointer;min-height:32px}#kkSah .sbg input{width:18px;height:18px;margin:0;accent-color:var(--gold,#b8913a)}' +
    '#sbBil{position:fixed;left:12px;right:12px;margin:0 auto;width:auto;top:calc(10px + env(safe-area-inset-top,0px));transform:translateY(-16px);box-sizing:border-box;z-index:390;display:flex;align-items:center;gap:8px;max-width:560px;padding:8px 8px 8px 14px;border-radius:12px;background:linear-gradient(180deg,#3d2f20,#2a2016);color:#F6EAD0;border:1px solid var(--gold,#b8913a);box-shadow:0 6px 18px rgba(0,0,0,.4);font-weight:700;font-size:13.5px;opacity:0;pointer-events:none;transition:.25s}' +
    '#sbBil.on{opacity:1;transform:none;pointer-events:auto}#sbBil.yen{border-color:#c0504a}#sbBilM{flex:1;min-width:0}#sbBil button{flex:none;white-space:nowrap}#sbBil .mini{background:transparent;color:#F6EAD0;border:0;box-shadow:none}' +
    '#sbKart .sbs{display:flex;flex-wrap:nowrap;align-items:center;justify-content:space-between;gap:8px;padding:4px 0}#sbKart .sbs span{font-size:13.5px;flex:1;min-width:0}#sbKart .sbs span small{display:block;color:var(--mute);font-size:11.5px}#sbKart .sbs button{flex:none;min-width:104px;padding:6px 10px;font-size:12.5px}';
  document.head.appendChild(st);
  sbKartKur();
}
