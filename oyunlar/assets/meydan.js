/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Meydan okuma ve haftanın bulmacası — tohumla üretilen bulmacalar için ortak yardımcı.
   Meydan okuma bağlantısı: /oyunlar/?m=<oyun>~<seviye>~<tohum>~<süre sn>~<ad>#o/<oyun> → arkadaşın aynı bulmacayı açar, bitince süreler karşılaştırılır.
   Haftanın bulmacası: herkese aynı tohum (yıl-hafta); en iyi süre Masa.bulmacaGonder ile 'bulmaca_hafta' altına yazılır, Masa.bulmacaSira ile okunur. */
(function () {
'use strict';
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mmss = s => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`;
const t = (tr, en) => window.Dil && Dil.en ? en : tr;
let okundu = null;
const Meydan = window.Meydan = {
  /* adres çubuğundaki meydan okuma (bir kez okunur) */
  oku(id) {
    if (okundu === undefined) return null;
    const m = new URLSearchParams(location.search).get('m'); if (!m) return null;
    const [o, sev, tohum, sure, ad] = m.split('~'); if (o !== id || !tohum) return null;
    okundu = undefined; try { const u = new URL(location.href); u.searchParams.delete('m'); history.replaceState(history.state, '', u.toString()); } catch (e) { }
    return { sev, tohum: +tohum, sure: +sure || 0, ad: (ad || '').slice(0, 16) };
  },
  ad() { try { return (window.Auth && Auth.current && Auth.current.name) || (window.Masa && Masa.adAl && Masa.adAl()) || ''; } catch (e) { return ''; } },
  baglanti(id, sev, tohum, sure) { const ad = Meydan.ad().replace(/~/g, '').slice(0, 16); return `https://erdevelop.com/oyunlar/?m=${encodeURIComponent([id, sev, tohum, Math.round(sure), ad].join('~'))}#o/${id}`; },
  /* haftanın tohumu: oyun başına sabit, hafta değişince değişir */
  haftaTohum(id) { const h = window.Masa && Masa.hafta ? Masa.hafta() : '2026-01'; let x = 0; for (const c of id + h) x = (x * 31 + c.charCodeAt(0)) | 0; return Math.abs(x) % 2147483647; },
  /* sonuç ekranı için meydan okuma kutusu */
  sonucKutu(m, sure) {
    const fark = Math.round(m.sure - sure), kaz = fark > 0;
    return `<div style="padding:10px;border-radius:13px;background:${kaz ? 'rgba(34,197,94,.13)' : 'rgba(244,63,94,.1)'};font-weight:800;text-align:center;line-height:1.5">⚔️ ${esc(m.ad || t('Arkadaşın', 'Your friend'))}: ${mmss(m.sure)} · ${t('Sen', 'You')}: ${mmss(sure)}<br>${kaz ? t(`🏆 ${fark} saniye önce bitirdin!`, `🏆 You were ${fark} s faster!`) : fark === 0 ? t('Berabere!', 'A tie!') : t(`${-fark} saniye geride kaldın. Bir daha dene!`, `${-fark} s behind. Try again!`)}</div>`;
  },
  /* haftanın bulmacası sıralaması: el içine çizer; sure verilirse önce gönderir */
  async haftaPanel(el, oyun, sure) {
    if (!el) return;
    if (!window.Masa || !Masa.bulmacaSira) { el.innerHTML = ''; return; }
    el.innerHTML = `<p style="text-align:center;font-weight:700;color:var(--ink-soft)">${t('Sıralama yükleniyor…', 'Loading ranking…')}</p>`;
    const ciz = async () => {
      try {
        const R = await Promise.race([Masa.bulmacaSira(oyun), new Promise((_, r) => setTimeout(() => r(new Error('zaman')), 9000))]);
        const md = ['🥇', '🥈', '🥉'];
        el.innerHTML = `<div style="padding:12px;border-radius:16px;background:var(--bg2);display:flex;flex-direction:column;gap:5px">
          <b style="font-size:15px">🏆 ${t('Haftanın sıralaması', 'This week’s ranking')} <small style="font-weight:700;color:var(--ink-soft)">${esc(R.aralik)}</small></b>
          ${R.liste.length ? R.liste.map((x, i) => `<div style="display:flex;gap:8px;align-items:center;padding:6px 9px;border-radius:10px;font-weight:800;font-size:13.5px;${x.u === R.uid ? 'background:var(--accent-soft);box-shadow:inset 0 0 0 2px var(--accent)' : 'background:var(--card)'}"><span style="width:24px;text-align:center">${md[i] || i + 1}</span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.n)}</span><span>${mmss(x.s)}</span></div>`).join('') : `<p style="margin:0;font-weight:700;color:var(--ink-soft);font-size:13px">${t('Bu hafta henüz kimse çözmedi. İlk sen ol!', 'Nobody has solved it this week yet. Be the first!')}</p>`}
          ${R.ben && R.sira > 20 ? `<div style="font-weight:800;font-size:13px;color:var(--ink-soft);text-align:center">${t('Sen', 'You')}: ${R.sira}. · ${mmss(R.ben.s)}</div>` : ''}
          <small style="font-weight:700;color:var(--ink-soft);font-size:11.5px">${t('Her pazartesi yeni bulmaca. Her kişinin en iyi süresi sayılır; ipucu başına +30 sn.', 'A new puzzle every Monday. Everyone’s best time counts; +30 s per hint.')}</small></div>`;
      } catch (e) { el.innerHTML = `<p style="text-align:center;font-weight:700;color:var(--ink-soft);font-size:13px">${t('Sıralama şu an alınamadı.', 'Couldn’t load the ranking right now.')}</p>`; }
    };
    if (sure == null) return ciz();
    const gonder = async ad => { try { await Masa.bulmacaGonder(oyun, sure, ad); } catch (e) { if (String(e && e.message) === 'ad') return false; } return true; };
    if (!Meydan.ad()) {
      el.innerHTML = `<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;justify-content:center"><b style="width:100%;text-align:center;font-size:14px">🏆 ${t('Sıralamaya girmek için adını yaz', 'Enter your name for the ranking')}</b><input maxlength="14" placeholder="${t('Adın', 'Your name')}" style="flex:1;min-width:0;padding:10px;border-radius:11px;border:1px solid var(--line,#ccc);background:var(--card);color:var(--ink);font-weight:700"><button style="padding:10px 14px;border-radius:11px;background:var(--accent);color:#fff;font-weight:800">${t('Gönder', 'Submit')}</button></div>`;
      const inp = el.querySelector('input'); el.querySelector('button').onclick = async () => { const a = inp.value.trim(); if (a.length < 2) { inp.focus(); return; } el.innerHTML = ''; await gonder(a); ciz(); };
      return;
    }
    await gonder(); ciz();
  }
};
})();
