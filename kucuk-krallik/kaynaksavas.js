/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Kaynak savaşı (17.329)
   Erdal: "köylü toplamasın askerler toplasın böylece kaynak savaşları olur" + "NPC kaleler de haritada kaynak toplasın,
   casus da gönderip birliği öğrenebilelim".
   · Kaynak alanlarına köylü kafilesi değil birlik (komutanlarıyla) gider. Toplama sefer hakkından sayılır (sefSay).
     Komutanlar yükü büyütür: her komutan seviyesi +%0,5, en çok +%30 (ksKahTop).
   · NPC krallıklar alana birlik yollar ve orada kalıp toplar (S.npcY ph 'work': A birlik, al ayrılan yük, w0 başlangıç).
     Birlik NPC ordusunun %30'u (KS_PAY). Alan kartında kimin topladığı, yükü ve bitişi yazar.
   · NPC'nin topladığı alana birlik gönderirsen varışta önce onunla savaşırsın (ksVaris): kazanırsan topladığı yük de senin,
     sonra kendin toplarsın; kaybedersen kalanlar döner. Savaş raporu normal saldırı raporu gibi gelir.
   · NPC'ler bazen toplayan birliğine saldırır (ksNpcSaldiriHedef, %30): kaybedersen topladığın yükü alıp götürürler.
   · Casus: NPC'nin tuttuğu alana casus gidebilir (takHedef), rapor birliğin asker türlerini gösterir. Casustan önce kartta
     yalnız yaklaşık asker sayısı ve tahmini sonuç görünmez; casus döndükten sonra tahmin ve +güç istihbaratı gelir.
   harita.js / dunya.js / casus.js bu dosyadaki ks* işlevlerini typeof ile çağırır. Ana betikten SONRA yüklenir. */
(function () {
  const KS_PAY = .3, KS_SALDIRI = .3;

  function isgalci(o) { return o ? (S.npcY || []).find(function (y) { return y.o === o.id && y.ph === 'work'; }) || null : null; }
  // 17.330: ortak alanda toplayan başka oyuncu (kk_alan o). Loncadaş düşman sayılmaz.
  function oc() { return (window._oal && _oal.C) || { o: {}, uid: '' }; }
  function oyKayit(o) { const C = oc(), x = o && o.oal && C.o ? C.o[o.id] : null; return x && x.u && x.u !== C.uid && +x.t1 > Date.now() && x.A && typeof x.A === 'object' ? x : null; }
  function benLonca() { return (typeof kAyar !== 'undefined' && kAyar.lonca) || ''; }
  function dost(x) { return !!(x && x.l && x.l === benLonca()); }
  function oyIsgal(o) { const x = oyKayit(o); return x && !dost(x) ? x : null; }
  window.ksIsgalci = function (o) { return isgalci(o) || oyIsgal(o); };
  // 17.344: alanda çizilen (NPC, oyuncu ya da loncadaş) birlik var mı; varsa alan sisin altında da görünür ve seçilir
  window.ksToplayan = function (o) { return !!(o && o.k === 'res' && (isgalci(o) || oyKayit(o))); };
  // 17.351: rakip oyuncu alanı bitirmiş ama birliği hâlâ orada: alan haritada kalır, birliğine ve yüküne saldırılabilir
  window.ksRakipVar = function (o) { return !!(o && o.k === 'res' && oyIsgal(o)); };
  window.ksIsgalObj = function (id) { const o = (S.mobj || []).find(function (x) { return x.id === id; }); return !!(o && o.k === 'res' && window.ksIsgalci(o)); };
  function ordTemiz(X) { const r = {}; for (const k in (X || {})) { const v = Math.round(+X[k] || 0); if (U[k] && v > 0) r[k] = v; } return r; }
  function benGuc() { try { const cm = (1 + .005 * Math.min(kkTacKaz(), 60)) * (1 + .01 * S.sk.war) * (1 + .01 * (S.rel || 0)) * (1 + wonV('zafer')) * (1 + crB('savas')) * komMul(); return Math.round((1 + kkEgitBon(S.lv.tatk)) * (1 + vb()) * cm * 100) / 100; } catch (e) { return 1; } }
  function benAd() { try { return benimAd('').slice(0, 24); } catch (e) { return 'Lord'; } }
  // kendi toplama birliğini alana yaz (ortakalan.js seferCoz0 sarmalından)
  window.ksIsgalYaz = function (m, o) {
    if (!window._oal || !_oal.isgal || !o.oal) return;
    const occ = { u: oc().uid || '', a: benAd(), l: benLonca(), A: ordTemiz(m.A), t1: Date.now() + (m.work || 0), s: m.id, p: Math.round(Math.min(1, (m.loot.amt || 0) / Math.max(1, o.max)) * 1e4) / 1e4, m: benGuc() };
    _oal.isgal(o.id, occ, function (eo) { return !eo || eo.u === occ.u || eo.s === m.ksYen; }).then(function (ok) { if (ok && oc().uid) { occ.u = oc().uid; } }).catch(function () { });
  };
  function carp(n) { return 1 + .02 * (((n && n.lv) || 1) - 1); }
  function yuk(y, now) { const f = Math.max(0, Math.min(1, (now - (y.w0 || now)) / Math.max(1, y.t1 - (y.w0 || now)))); return Math.floor((y.al || 0) * f); }
  function birlik(n) { const A = {}; for (const k in (n.ordu || {})) { const v = Math.round((n.ordu[k] || 0) * KS_PAY); if (v > 0 && U[k]) A[k] = v; } return A; }
  function ol(X) { return Object.keys(X || {}).filter(function (k) { return U[k] && X[k] >= 1; }).map(function (k) { return fmt(Math.round(X[k])) + ' ' + kkT(U[k].n); }).join(', '); }
  function casuslu(o) { return typeof csGecerli === 'function' && !!csGecerli('obj', o.id); }

  // toplama yükü komutan bonusu
  window.ksKahTop = function (m) {
    let s = 0; try { kahSeferIds(m).forEach(function (id) { const h = kahBul(id); if (h) s += h.sv || 1; }); } catch (e) { }
    return 1 + Math.min(.3, .005 * s);
  };

  // oyuncu birliği (A) ↔ NPC birliği (E); npcSavas ile aynı çarpanlar. Oyuncu kayıpları revire.
  function dovus(A, E, n, carpan) {
    const oA = mA, oB = mB, oHA = hA, oHB = hB;
    const cm = (1 + .005 * Math.min(kkTacKaz(), 60)) * (1 + .01 * S.sk.war) * (1 + .01 * (S.rel || 0)) * (1 + wonV('zafer')) * (1 + crB('savas')) * komMul();
    mA = (1 + kkEgitBon(S.lv.tatk)) * (1 + vb()) * cm; hA = (1 + kkEgitBon(S.lv.tdef)) * (1 + vb()) * cm; mB = hB = carpan || carp(n);
    let fr; try { fr = fight(Object.assign({}, A), Object.assign({}, E), {}); } finally { mA = oA; mB = oB; hA = oHA; hB = oHB; }
    const a = fr[0], b = fr[1], win = tot(b) < .5 && tot(a) >= .5;
    let dd = 0; const surv = {}, kalan = {};
    for (const k in U) { const c = A[k] || 0; if (!c) continue; const r = a[k] >= .5 ? Math.round(a[k]) : 0; if (c > r) { const ls = c - r, wd = revirAl(k, Math.floor(ls * woundFrac())); dd += ls - wd; if (wd > 0) { S.revir = S.revir || {}; S.revir[k] = (S.revir[k] || 0) + wd; } } if (r > 0) surv[k] = r; }
    for (const k in E) { const v = b[k] >= .5 ? Math.round(b[k]) : 0; if (v > 0) kalan[k] = v; }
    S.st.dead = (S.st.dead || 0) + dd; S.val = (S.val || 0) + dd; S.st.kill = (S.st.kill || 0) + Math.max(0, tot(E) - tot(kalan));
    if (win) S.st.bw = (S.st.bw || 0) + 1; else S.st.bl = (S.st.bl || 0) + 1;
    // NPC'nin ordusu da kaybettiği kadar azalır
    if (n && n.ordu && !carpan) for (const k in E) { const ls = (E[k] || 0) - (kalan[k] || 0); if (ls > 0 && n.ordu[k]) n.ordu[k] = Math.max(0, n.ordu[k] - ls); }
    return { win: win, surv: surv, kalan: kalan };
  }
  function npcAd(n) { const d = npcDef(n); return d.arma + ' ' + d.ad; }

  // 17.330: başka oyuncunun toplayan birliğine varış: önbellekteki birliğiyle savaş, sonuç kk_saldiri ile ona gider
  function oyVaris(m, o, x) {
    const A0 = ordTemiz(m.A), E0 = ordTemiz(x.A), r = dovus(m.A, E0, null, Math.max(.5, Math.min(20, +x.m || 1))), ad = String(x.a || 'Lord').slice(0, 24);
    m.A = r.surv;
    const kay = { f: oc().uid, fa: benAd(), to: x.u, t: Date.now(), tur: 'a', w: r.win ? 1 : 0, s: String(x.s || ''), A: A0, A1: ordTemiz(r.surv), E0: E0, E1: ordTemiz(r.kalan), y: { r: o.r, k: o.lv } };
    try { const p = kkRapKaro(wObjPos(o)); if (p) kay.y.xy = p; } catch (e) { } // 17.339: savunanın raporunda savaş yeri
    gonder(kay);
    if (r.win) {
      m.ksGan = Math.min(Math.round((+x.p || 0) * (o.max || 0)), o.max || 0); m.ksYen = x.s; delete oc().o[o.id];
      toast('⚔️ ' + kkL(ad + ' birliğini alandan sürdün' + (m.ksGan ? ' · ganimet +' + fmt(m.ksGan) + ' ' + RNN[o.r] : ''), ad + '’s squad driven off' + (m.ksGan ? ' · loot +' + fmt(m.ksGan) + ' ' + RNN[o.r] : ''))); try { sfx('win'); } catch (e) { }
      return tot(m.A) >= 1;
    }
    x.A = ordTemiz(r.kalan);
    try { if (_oal.isgal) _oal.isgal(o.id, Object.assign({}, x), function (eo) { return eo && eo.s === x.s; }); } catch (e) { }
    toast('⚔️ ' + kkL(ad + ' birliği alanı tuttu, ordun dönüyor', ad + '’s squad held the site, your army is returning')); try { sfx('lose'); } catch (e) { }
    return false;
  }
  function gonder(kay) {
    if (!kay.f || !kay.to || typeof bulut !== 'function') return;
    kkSureli(bulut(), 12000).then(function (h) { if (!h) return; kay.f = h.uid; if (kay.to === h.uid) return; return kkSureli(h.db.collection('kk_saldiri').add(kay), 12000); }).catch(function () { });
  }
  // savunan taraf: kk_saldiri tur 'a' (oyuncusaldiri.js gelen)
  window.ksOyuncuIsle = function (x, ad) {
    const m = (S.sefer || []).find(function (q) { return q.id === x.s; }), E0 = ordTemiz(x.E0), E1 = ordTemiz(x.E1), rad = (typeof RESAD !== 'undefined' && x.y && RESAD[x.y.r]) || kkL('Kaynak alanı', 'Resource site');
    let dd = 0, yar = 0, cal = 0;
    const yeri = kkRapKaro(x.y && x.y.xy) || (m ? kkRapSavasYeri(m) : null);
    if (m) {
      for (const k in E0) { const ls = Math.min(Math.floor(m.A[k] || 0), Math.max(0, E0[k] - (E1[k] || 0))); if (ls < 1) continue; const wd = revirAl(k, Math.floor(ls * woundFrac())); m.A[k] -= ls; if (m.A[k] < 1) delete m.A[k]; dd += ls - wd; yar += wd; if (wd > 0) { S.revir = S.revir || {}; S.revir[k] = (S.revir[k] || 0) + wd; } }
      S.st.dead = (S.st.dead || 0) + dd; S.val = (S.val || 0) + dd;
      if (x.w && m.ph === 'work') { cal = m.loot ? m.loot.amt || 0 : 0; m.loot = null; m.ph = 'back'; m.t0 = Date.now(); m.t1 = m.t0 + (m.d || 15000); }
      if (tot(m.A) < 1 && !m.loot) S.sefer = S.sefer.filter(function (q) { return q !== m; });
    }
    if (x.w) S.st.bl = (S.st.bl || 0) + 1; else S.st.bw = (S.st.bw || 0) + 1;
    let rap = null;
    try { rap = kkRaporKaydet({ yer: 'savunma', kind: 'oyuncu', xy: yeri || undefined, hedef: x.f || null, ad: ad + ' · ' + kkT(rad), win: !x.w, t: +x.t || Date.now(), A0: E0, A1: E1, E0: ordTemiz(x.A), E1: ordTemiz(x.A1), loot: cal && x.y ? (function () { const l = {}; l[x.y.r] = -cal; return l; })() : null, yarali: yar, not: [kkL('Kaynak alanında toplayan birliğine saldırı', 'Attack on your gathering squad')] }); } catch (e) { rap = null; }
    if (!rap) try { postaEkle('savunma', (x.w ? '💀 ' : '🛡️ ') + ad + ' · ' + kkT(rad), kkL(x.w ? 'Toplayan birliğin yenildi' + (cal ? ', ' + fmt(cal) + ' yük kaybedildi' : '') : 'Toplayan birliğin saldırıyı püskürttü', x.w ? 'Your gatherers were beaten' + (cal ? ', ' + fmt(cal) + ' load lost' : '') : 'Your gatherers held the site'), { ik: '⚔️' }); } catch (e) { }
    try { kkOlay((x.w ? '💀 ' : '🛡️ ') + ad + kkL(x.w ? ' toplayan birliğini yendi' : ' saldırısını toplayan birliğin püskürttü', x.w ? ' beat your gatherers' : ' — your gatherers held')); } catch (e) { }
  };

  // oyuncunun toplama birliği alana vardı: NPC tutuyorsa önce savaş. false → toplama olmaz.
  window.ksVaris = function (m, o) {
    m.ksGan = 0; m.ksYen = null; if (m.ky) return true;
    const ox = oyIsgal(o); if (ox) return oyVaris(m, o, ox);
    const y = isgalci(o); if (!y) return true;
    const n = npcBul(y.n); if (!n) { S.npcY = S.npcY.filter(function (x) { return x !== y; }); return true; }
    const now = Date.now(), r = dovus(m.A, y.A || {}, n), ad = npcAd(n);
    m.A = r.surv;
    if (r.win) {
      const g = yuk(y, now); o.amt += Math.max(0, (y.al || 0) - g); m.ksGan = g; // toplanmamış kısım alana döner
      S.npcY = S.npcY.filter(function (x) { return x !== y; });
      S.npcLog = (S.npcLog || []).concat([{ t: now, m: '⚔️ ' + ad + kkL(': toplayan birliği yenildi', ': gathering squad defeated') }]).slice(-12);
      toast('⚔️ ' + ad + kkL(' birliğini alandan sürdün' + (g ? ' · ganimet +' + fmt(g) + ' ' + RNN[o.r] : ''), '’s squad driven off' + (g ? ' · loot +' + fmt(g) + ' ' + RNN[o.r] : ''))); sfx('win');
      return tot(m.A) >= 1;
    }
    y.A = r.kalan; if (tot(y.A) < 1) S.npcY = S.npcY.filter(function (x) { return x !== y; });
    toast('⚔️ ' + ad + kkL(' birliği alanı tuttu, ordun dönüyor', '’s squad held the site, your army is returning')); sfx('lose');
    return false;
  };

  // NPC hedef seçimi: bazen toplayan oyuncunun alanı
  window.ksNpcSaldiriHedef = function (n) {
    if (Math.random() >= KS_SALDIRI || n.yenik) return null;
    const hedef = (S.npcY || []).map(function (y) { return y.o; });
    const L = (S.sefer || []).filter(function (m) { return m.res && !m.ky && m.ph === 'work' && m.t1 - Date.now() > 60000 && hedef.indexOf(m.target) < 0; })
      .map(function (m) { return (S.mobj || []).find(function (o) { return o.id === m.target; }); }).filter(function (o) { return o && (o.lv || 1) <= n.lv + 3; });
    return L.length ? L[(Math.random() * L.length) | 0] : null;
  };

  // NPC alana vardı: oyuncu topluyorsa saldırır, yoksa yerleşip toplar. Haber metnini döndürür.
  window.ksNpcVaris = function (y, o, n, d, now) {
    const ad = d.arma + ' ' + d.ad, m = (S.sefer || []).find(function (x) { return x.res && !x.ky && x.target === o.id && x.ph === 'work'; });
    if (m) {
      const E = birlik(n), A0 = Object.assign({}, m.A), r0 = kkRap0(), ic = kkIcOnce(m);
      window.kkCap = {}; let r;
      try { r = dovus(m.A, E, n); } finally { kkIcSonra(m, ic); }
      const cap = window.kkCap; window.kkCap = null;
      m.A = r.surv;
      let msg;
      if (r.win) { S.npcY = S.npcY.filter(function (x) { return x !== y; }); msg = '🛡️ ' + ad + kkL(' toplayan birliğine saldırdı, püskürttün', ' attacked your gatherers and was driven off'); }
      else {
        const cal = m.loot ? m.loot.amt : 0; y.yuk = cal; m.loot = null; m.ph = 'back'; m.t0 = now; m.t1 = now + (m.d || 15000);
        msg = '💀 ' + ad + kkL(' toplayan birliğini yendi' + (cal ? ', ' + fmt(cal) + ' ' + RNN[o.r] + ' götürdü' : ''), ' beat your gatherers' + (cal ? ' and took ' + fmt(cal) + ' ' + RNN[o.r] : ''));
      }
      let rap = false; try { if (cap && cap.A0) { kkSavasBitti({ kind: 'obj', target: o.id }, cap, ad, { r0: r0, yer: 'savunma', kah: kahSeferIds(m) }); rap = true; } } catch (e) { }
      if (!rap) try { postaEkle('savunma', msg, kkL('Ordun: ', 'Your army: ') + ol(A0) + ' → ' + (ol(m.A) || '0') + ' · ' + kkL('Düşman: ', 'Enemy: ') + ol(E) + ' → ' + (ol(r.kalan) || '0'), { ik: '⚔️' }); kkOlay(msg); } catch (e) { }
      if (tot(m.A) < 1 && !m.loot) S.sefer = S.sefer.filter(function (x) { return x !== m; });
      try { save(); render(); } catch (e) { }
      return msg;
    }
    if (!(o.amt > 0)) return '';
    const al = Math.round(o.amt * .5); o.amt -= al;
    y.ph = 'work'; y.A = birlik(n); y.al = al; y.w0 = now; y.t0 = now;
    y.t1 = now + (typeof resSure === 'function' ? resSure(o, al) : 1800) * 1000;
    return ad + kkL(': ' + (RESAD_DE[o.r] || 'Kaynak alanında') + ' toplamaya başladı', ' started gathering at a ' + (RESAD[o.r] || 'resource site'));
  };

  // haritada alanın yanında NPC birliği
  window.ksCizIsgal = function (c, y, n, d, B, now) {
    const x = B[0] + 18, yy = B[1] - 4;
    try { if (typeof hbToplama === 'function') { const o = (S.mobj || []).find(function (q) { return y && q.id === y.o; }); hbToplama(c, x, yy, (o && o.r) || (y && y.r) || 'w', y && y.w0 ? (now - y.w0) / Math.max(1, y.t1 - y.w0) : .5, now, d.col, y && (y.id || y.o)); } } catch (e) { }
    try { if (typeof hbBirlik === 'function' && hbIm('harita/b-inf')) hbBirlik(c, x, yy + 6, ['inf', 'spear', 'arch'], false, d.col, now, '⛏️', true); else throw 0; }
    catch (e) { c.beginPath(); c.arc(x, yy, 9, 0, 6.3); c.fillStyle = '#FAFCF8'; c.fill(); c.lineWidth = 2; c.strokeStyle = d.col; c.stroke(); c.font = '10px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(d.arma, x, yy + 1); }
    try { wLabel(c, x, yy - 34, d.arma + ' ' + tm(Math.max(0, (y.t1 - now) / 1000))); } catch (e) { }
  };

  const eZ = window.npcCizYuruyus;
  if (typeof eZ === 'function') window.npcCizYuruyus = function (c, now) {
    const r = eZ.apply(this, arguments);
    try {
      (S.mobj || []).forEach(function (o) {
        const x = oyKayit(o); if (!x) return; const p = wObjPos(o), B = wIso(p[0], p[1]);
        window.ksCizIsgal(c, { t1: +x.t1 }, null, { col: dost(x) ? '#3c8a5a' : '#b9473a', arma: dost(x) ? '🤝' : '⚔️', ad: x.a }, B, now);
      });
    } catch (e) { }
    return r;
  };

  /* ---------- sarmallar: hedef düşmanı, casus, kart ---------- */
  const eT = window.wTargetEnemy;
  if (typeof eT === 'function') window.wTargetEnemy = function (e) {
    if (e && e.k === 'obj' && e.o && e.o.k === 'res') { const x = oyIsgal(e.o); if (x) return casuslu(e.o) ? [ordTemiz(x.A), +x.m || 1] : null; const y = isgalci(e.o), n = y && npcBul(y.n); return y && n && casuslu(e.o) ? [Object.assign({}, y.A || {}), carp(n)] : null; }
    return eT.apply(this, arguments);
  };
  const eD = window.kkHedefDusman;
  if (typeof eD === 'function') window.kkHedefDusman = function (kind, target) {
    if (kind === 'obj') { const o = (S.mobj || []).find(function (x) { return x.id === target; }); if (o && o.k === 'res') { const x = oyIsgal(o); if (x) return [ordTemiz(x.A), +x.m || 1]; const y = isgalci(o), n = y && npcBul(y.n); return y && n ? [Object.assign({}, y.A || {}), carp(n)] : null; } }
    return eD.apply(this, arguments);
  };
  const eH = window.takHedef;
  if (typeof eH === 'function') window.takHedef = function (e) {
    if (e && e.k === 'obj' && e.o && e.o.k === 'res') return window.ksIsgalci(e.o) ? ['obj', e.o.id] : null;
    return eH.apply(this, arguments);
  };
  // komutansız oyuncuda Otomatik: casusla birliği bilinen işgalli alana, düşmana göre ordu
  const eA = window.w2AutoSel;
  if (typeof eA === 'function') window.w2AutoSel = function (e, risk) {
    try { if (e && e.k === 'obj' && e.o && e.o.k === 'res' && !(typeof kahAcik === 'function' && kahAcik())) { const T = wTargetEnemy(e); if (T) { window.w2AI = autoOrdu(T[0], T[1], risk); if (window.w2AI) return; } } } catch (x) { }
    return eA.apply(this, arguments);
  };
  const eC = window.w2Card;
  if (typeof eC === 'function') window.w2Card = function () {
    let html = eC.apply(this, arguments);
    let e = null; try { if (window.selKind === 'obj') e = wEnts().find(wSelIs); } catch (x) { }
    if (!e || e.k !== 'obj' || !e.o || e.o.k !== 'res' || typeof html !== 'string') return html;
    const ox = oyKayit(e.o);
    if (ox) {
      const now = Date.now(), sp = casuslu(e.o), dst = dost(ox), say = tot(ordTemiz(ox.A)), yaklas = Math.round(say / 50) * 50 || say;
      const s2 = '<p class="eff kssat" style="margin:6px 0;padding:6px 8px;border-radius:8px;background:' + (dst ? 'rgba(60,138,90,.12)' : 'rgba(185,71,58,.12)') + '">' + (dst ? '🤝 ' : '⚔️ ') +
        kkL('<b>' + kkEsc(String(ox.a || 'Lord')) + '</b> (oyuncu' + (dst ? ', loncadaşın' : '') + ') burada topluyor · ' + tm(Math.max(0, (ox.t1 - now) / 1000)) + ' sonra döner.<br>', '<b>' + kkEsc(String(ox.a || 'Lord')) + '</b> (player' + (dst ? ', guildmate' : '') + ') is gathering here · leaves in ' + tm(Math.max(0, (ox.t1 - now) / 1000)) + '.<br>') +
        (dst ? kkL('Loncadaşına saldırılmaz; sen de yanında toplayabilirsin.', 'Guildmates are not attacked; you can gather beside them.') :
          (sp ? kkL('Birlik (casus): ', 'Squad (spy): ') + ol(ox.A) : kkL('Birlik: yaklaşık ' + fmt(yaklas) + ' asker · türleri için casus gönder', 'Squad: about ' + fmt(yaklas) + ' soldiers · send a spy for the types')) + '<br>' +
          kkL('Toplamaya gidersen önce onunla savaşırsın; kazanırsan topladığı yük de senin. Alandaki askerleri kale kalkanı korumaz.', 'If you go gathering you fight it first; win and its load is yours too. Castle shields do not protect soldiers on a site.')) + '</p>';
      if (!dst) html = html.replace('⛏️ Toplamaya gönder', '⚔️ ' + kkL('Saldır ve topla', 'Attack and gather'));
      const at2 = html.indexOf('<div class="cssat"') >= 0 ? html.indexOf('<div class="cssat"') : html.lastIndexOf('<div class="foot"');
      return at2 < 0 ? html : html.slice(0, at2) + s2 + html.slice(at2);
    }
    const y = isgalci(e.o), n = y && npcBul(y.n); if (!y || !n) return html;
    const now = Date.now(), d = npcDef(n), sp = casuslu(e.o), say = tot(y.A || {}), yaklas = Math.round(say / 50) * 50 || say;
    const s = '<p class="eff kssat" style="margin:6px 0;padding:6px 8px;border-radius:8px;background:rgba(185,71,58,.12)">⚔️ ' +
      kkL('<b>' + kkEsc(d.ad) + '</b> (Sv ' + n.lv + ') birliği burada topluyor · yükü <b>' + fmt(yuk(y, now)) + '</b> / ' + fmt(y.al || 0) + ' ' + RNN[e.o.r] + ' · ' + tm(Math.max(0, (y.t1 - now) / 1000)) + ' sonra döner.<br>',
        '<b>' + kkEsc(d.ad) + '</b> (Lv ' + n.lv + ') is gathering here · load <b>' + fmt(yuk(y, now)) + '</b> / ' + fmt(y.al || 0) + ' ' + RNN[e.o.r] + ' · leaves in ' + tm(Math.max(0, (y.t1 - now) / 1000)) + '.<br>') +
      (sp ? kkL('Birlik (casus): ', 'Squad (spy): ') + ol(y.A) : kkL('Birlik: yaklaşık ' + fmt(yaklas) + ' asker · türleri için casus gönder', 'Squad: about ' + fmt(yaklas) + ' soldiers · send a spy for the types')) + '<br>' +
      kkL('Toplamaya gidersen önce onunla savaşırsın; kazanırsan topladığı yük de senin.', 'If you go gathering you fight it first; win and its load is yours too.') + '</p>';
    html = html.replace('⛏️ Toplamaya gönder', '⚔️ ' + kkL('Saldır ve topla', 'Attack and gather'));
    const at = html.indexOf('<div class="cssat"') >= 0 ? html.indexOf('<div class="cssat"') : html.lastIndexOf('<div class="foot"');
    return at < 0 ? html : html.slice(0, at) + s + html.slice(at);
  };
})();
