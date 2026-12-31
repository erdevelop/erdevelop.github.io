/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Uygulama kabuğu: ızgara, arama, kategoriler, oyun yönlendirme, hesap. */
(function(){
  const $ = s => document.querySelector(s);
  const games = window.GAMES || [];
  games.sort((a,b)=> a.title.localeCompare(b.title,'tr'));

  // ---------- Toast ----------
  let toastT;
  window.OB_bildir = msg => toast(msg);
  function toast(msg){
    const t = $('#toast'); t.textContent = msg; t.hidden = false;
    requestAnimationFrame(()=> t.classList.add('show'));
    clearTimeout(toastT); toastT = setTimeout(()=>{ t.classList.remove('show'); setTimeout(()=>t.hidden=true,260); }, 2000);
  }

  // ---------- Tema ----------
  const THEME_KEY='ob_theme';
  function applyTheme(t){ document.documentElement.setAttribute('data-theme', t); }
  (function initTheme(){
    let site=null; try{ if(localStorage.getItem('erdevelop-mode-gun')===new Date().toDateString()) site=localStorage.getItem('erdevelop-mode'); }catch(e){}
    const saved = site || localStorage.getItem(THEME_KEY);   /* sitede bugün seçilen tema önce gelir */
    if(saved) applyTheme(saved);
    else if(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches) applyTheme('dark');
  })();
  $('#themeBtn').addEventListener('click', ()=>{
    const cur = document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark';
    applyTheme(cur); localStorage.setItem(THEME_KEY, cur); try{ localStorage.setItem('erdevelop-mode', cur); localStorage.setItem('erdevelop-mode-gun', new Date().toDateString()); }catch(e){}
  });

  // ---------- Kategoriler + ızgara ----------
  let activeCat = 'Tümü';
  let query = '';
  const vitrin = games.filter(g=>!g.gizli);   /* gizli oyunlar yalnızca doğrudan bağlantıyla açılır */
  const FAVK='⭐ Favoriler', favler=()=>window.Fav?Fav.liste():[];
  const COCK='👧 Çocuklar', COCUK=['hafiza','balon','renklitop','renksirala','kaydirma','tasesleme','kanatcirp','karsiya','cizbil','boru','kizma','yilan','bayrak','g2048'];
  const catsTum = ['Tümü', ...Array.from(new Set(vitrin.map(g=>g.category))), COCK];
  let cats = catsTum.slice();
  function catsGuncelle(){ cats = favler().length ? [catsTum[0], FAVK, ...catsTum.slice(1)] : catsTum.slice(); if(!cats.includes(activeCat)) activeCat='Tümü'; }
  catsGuncelle();

  function renderChips(){
    const nav = $('#categoryChips'); nav.innerHTML='';
    cats.forEach(c=>{
      const b = document.createElement('button');
      b.className = 'chip'+(c===activeCat?' active':'');
      b.textContent = c;
      b.onclick = ()=>{ activeCat=c; renderChips(); renderGrid(); };
      nav.append(b);
    });
  }

  function iconMarkup(g){
    return g.icon || '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="6" width="18" height="12" rx="3"/><path d="M8 12h2M9 11v2M15 11h.01M17 13h.01"/></svg>';
  }

  // ---------- Günlük görevler ----------
  function renderDaily(){
    if(!window.Progress || !Progress.gorevler) return;
    let el=$('#dailyBanner');
    if(!el){ el=document.createElement('section'); el.id='dailyBanner'; el.className='gorev-kart';
      const chips=$('#klasikH')||$('#categoryChips'); chips.parentNode.insertBefore(el, chips); }
    const G=Progress.gorevler(), bitti=G.L.filter(x=>x.bitti).length;
    el.innerHTML='<div class="gorev-ust"><span class="gorev-baslik">GÜNLÜK GÖREVLER <small>'+bitti+'/3</small></span>'+(G.seri>0?'<span class="daily-streak">🔥 '+G.seri+' gün</span>':'')+'<button class="gorev-rozet" type="button" data-rozet>🏅 Rozetler</button></div>'+
      G.L.map(t=>'<button class="gorev'+(t.bitti?' ok':'')+'" type="button"'+(t.oyun?' data-oyun="'+t.oyun+'"':'')+'><span class="gorev-ik">'+(t.bitti?'✓':'')+'</span><span class="gorev-ad">'+t.metin+'</span><span class="gorev-say">'+(t.n>1?t.il+'/'+t.n:(t.bitti?'+30':'+30 XP'))+'</span></button>').join('')+
      (G.tam?'<div class="gorev-tam">🎉 Bugünlük hepsi tamam. Yarın yeni görevler gelecek.</div>':'')+turnuvaSerit();
    el.querySelectorAll('[data-oyun]').forEach(b=> b.onclick=()=>{ const g=games.find(x=>x.id===b.dataset.oyun); if(g) openGame(g); });
    const rb=el.querySelector('[data-rozet]'); if(rb) rb.onclick=()=>openProfile();
  }
  function turnuvaSerit(){
    if(!window.Masa || !Masa.turnuva) return ''; const T=Masa.turnuva(Date.now());
    const C=Masa.sampiyon&&Masa.sampiyon(), ayAd=C?new Date(C.ay+'-15').toLocaleDateString('tr-TR',{month:'long'}):'';
    const samp=C?'<div class="tur-samp">👑 '+ayAd+' şampiyonu: <b>'+String(C.n).replace(/[<>&"]/g,'')+'</b> ('+C.p+' puan)'+(C.ben?' · sensin! 🎉':'')+'</div>':'';
    if(!T.acik && !(T.kalan<8*36e5 && !T.sayar)) return samp;
    const sa=Math.floor(T.kalan/36e5), dk=Math.floor(T.kalan/6e4)%60;
    return '<div class="tur-serit'+(T.acik?' canli':'')+'"><b>'+(T.acik?'🔴 Cumartesi Turnuvası sürüyor':'🏆 Cumartesi Turnuvası bu akşam 20.00’de')+'</b><span>'+(T.acik?'Bitimine '+(sa?sa+' sa ':'')+dk+' dk · çevrimiçi kazandığın her oyun sayılır':'Başlamasına '+(sa?sa+' sa ':'')+dk+' dk · tavla, okey, batak, king ve diğer masa oyunları')+'</span>'+
      samp+'<div>'+['okey','tavla','batak','king'].map(id=>'<button type="button" data-oyun="'+id+'">'+({okey:'Okey',tavla:'Tavla',batak:'Batak',king:'King'})[id]+'</button>').join('')+'</div></div>';
  }
  window.addEventListener('ob-ilerleme', ()=>{ if(!$('#home').hidden) renderDaily(); });

  /* ---------- Bu hafta ---------- */
  function renderHafta(){
    if(!window.Progress || !Progress.hafta) return; const H=Progress.hafta(); let el=$('#haftaKart');
    if(!(H.acilis+H.oyun)){ if(el) el.remove(); return; }
    if(!el){ el=document.createElement('section'); el.id='haftaKart'; el.className='hafta-kart'; const ch=$('#klasikH')||$('#categoryChips'); ch.parentNode.insertBefore(el, ch); }
    const GUN=['Paz','Pzt','Sal','Çar','Per','Cum','Cts'], mx=Math.max(1,...H.gunler.map(g=>g.n)), ad=id=>{ const g=games.find(x=>x.id===id); return g?g.title:id; };
    const fark=H.oyun-H.onceki.oyun, yorum=H.onceki.oyun? (fark>0?'Geçen haftadan '+fark+' oyun fazla 📈':fark<0?'Geçen haftadan '+(-fark)+' oyun az':'Geçen haftayla aynı tempo'):'';
    el.innerHTML='<div class="hafta-ust"><span class="gorev-baslik">BU HAFTA</span><button type="button" class="hafta-paylas" data-hp>Paylaş</button></div>'+
      '<div class="hafta-govde"><div class="hafta-cubuk">'+H.gunler.map(g=>'<span class="'+(g.bugun?'bugun':'')+'"><i style="height:'+Math.max(4,Math.round(g.n/mx*44))+'px'+(g.n?'':';opacity:.25')+'"></i><small>'+GUN[g.gun]+'</small></span>').join('')+'</div>'+
      '<div class="hafta-say"><b>'+H.oyun+'</b> oyun oynadın<br><b>'+H.farkli+'</b> farklı oyun · <b>'+H.aktif+'</b>/7 gün'+(H.rekor?'<br>📈 <b>'+H.rekor+'</b> rekor':'')+(H.gunluk?'<br>📅 <b>'+H.gunluk+'</b> günün bulmacası':'')+'<br>⭐ +'+H.xp+' XP</div></div>'+
      (H.en.length?'<div class="hafta-en">En çok: '+H.en.map(id=>'<button type="button" data-oyun="'+id+'">'+ad(id)+'</button>').join('')+'</div>':'')+(yorum?'<div class="hafta-yorum">'+yorum+'</div>':'');
    el.querySelectorAll('[data-oyun]').forEach(b=> b.onclick=()=>{ const g=games.find(x=>x.id===b.dataset.oyun); if(g) openGame(g); });
    el.querySelector('[data-hp]').onclick=async()=>{ const m='Oyun Bahçesi’nde bu haftam: '+H.oyun+' oyun, '+H.farkli+' farklı oyun, '+H.aktif+'/7 gün'+(H.rekor?', '+H.rekor+' rekor':'')+(H.en.length?'. En sevdiğim: '+ad(H.en[0]):'')+' 🎮\nerdevelop.com/oyunlar/';
      try{ if(navigator.share) await navigator.share({text:m}); else { await navigator.clipboard.writeText(m); toast('Kopyalandı'); } }catch(e){} };
  }
  window.addEventListener('ob-ilerleme', ()=>{ if(!$('#home').hidden) renderHafta(); });

  /* ---------- Oyun bitince öneri ---------- */
  let oneriT=0, oneriGosterildi='';
  function oneriler(g){
    const ac=new Set((window.Progress&&Progress.acilanlar)?Progress.acilanlar():[]), tok=s=>new Set(String(s||'').toLocaleLowerCase('tr').split(/[^a-zçğıöşü0-9]+/).filter(w=>w.length>3));
    const T=tok(g.tags+' '+g.title);
    return vitrin.filter(x=>x.id!==g.id).map(x=>{ let p=(x.category===g.category?3:0)+Math.random()*1.6; const t=tok(x.tags+' '+x.title); T.forEach(w=>{ if(t.has(w)) p+=1; }); if(!ac.has(x.id)) p+=2.2; return [x,p]; }).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
  }
  function oneriGoster(g){
    let el=$('#oneriSerit'); if(!el){ el=document.createElement('div'); el.id='oneriSerit'; el.className='oneri-serit'; document.body.appendChild(el); }
    const L=oneriler(g);
    el.innerHTML='<div class="oneri-ust"><b>Bunu sevdiysen şunlara da bak 👉</b><button type="button" aria-label="Kapat" data-ok>×</button></div><div class="oneri-L">'+L.map(x=>'<button type="button" data-oyun="'+x.id+'"><span class="oneri-ik">'+iconMarkup(x)+'</span><span>'+x.title+'</span></button>').join('')+'</div>';
    el.classList.add('acik'); clearTimeout(oneriT); oneriT=setTimeout(oneriKapat, 14000);
    el.querySelector('[data-ok]').onclick=oneriKapat;
    el.querySelectorAll('[data-oyun]').forEach(b=> b.onclick=()=>{ oneriKapat(); const x=games.find(y=>y.id===b.dataset.oyun); if(x) openGame(x); });
  }
  function oneriKapat(){ clearTimeout(oneriT); const el=$('#oneriSerit'); if(el) el.classList.remove('acik'); }
  window.addEventListener('ob-bitti', e=>{ const id=e.detail&&e.detail.id; if(!currentGame||$('#player').hidden||id!==currentGame.id||oneriGosterildi===id) return; oneriGosterildi=id; clearTimeout(oneriT); oneriT=setTimeout(()=>{ if(currentGame&&currentGame.id===id&&!$('#player').hidden) oneriGoster(currentGame); }, 2600); });

  /* ---------- Arama ----------
     Türkçe harf ve büyük/küçük harf farkı aranmaz ("PİŞTİ", "pisti", "Pişti" aynı). Kendi sayfası olan oyunlar (Mutfak, Kozmos, Küçük Krallık…)
     sitenin arama dizininden (/arama.json) gelir; dizin ilk aramada bir kez yüklenir, yüklenemezse yalnız buradaki oyunlar aranır. */
  const sade = s => String(s||'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const kelimeler = s => sade(s).split(/[^a-z0-9+]+/).filter(Boolean);
  let disOyunlar = [], disYukleme = null;
  function disYukle(){
    if(disYukleme) return;
    disYukleme = fetch('/arama.json').then(r=>{ if(!r.ok) throw new Error(r.status); return r.json(); }).then(j=>{
      disOyunlar = j.s.filter(x=>x.c==='Oyun' && !x.u.startsWith('/oyunlar/')).map(x=>({ u:x.u, title:(x.a||x.t).split(/\s[–—]\s/)[0], metin:sade(x.t+' '+(x.a||'')) }))
        .sort((a,b)=>a.title.localeCompare(b.title,'tr'));
      if(query.trim()) renderGrid();
    }).catch(()=>{ disYukleme=null; });
  }
  function bul(liste, metin){
    const K = kelimeler(query); if(!K.length) return query.trim() ? [] : liste;
    return liste.filter(x=>{ const m=metin(x); return K.every(k=>m.includes(k)); });
  }
  const DIS_IKON={'/GameKingdom10.html':'/kucuk-krallik/ikon-180.png','/derin-mavi.html':'/derin-mavi/ikon-192.png','/kozmos.html':'/kozmos/apple-touch-icon.png','/organizma.html':'/organizma/apple-touch-icon.png'};
  function disKart(x){
    const a=document.createElement('a'); a.className='card card-in card-dis'; a.href=x.u;
    a.innerHTML='<div class="card-icon">'+iconMarkup({})+'</div><div><div class="card-title"></div><div class="card-cat"></div></div>';
    const ik=new Image(); ik.alt=''; ik.onload=()=>a.querySelector('.card-icon').replaceChildren(ik);   /* simge yoksa genel simge kalır */
    ik.src=DIS_IKON[x.u]||'/ikon/'+x.u.slice(1).replace(/\.html$/,'').replace(/\//g,'-')+'-180.png';
    a.querySelector('.card-title').textContent=x.title;
    a.querySelector('.card-cat').textContent=(window.Dil&&Dil.t)?Dil.t('Kendi sayfasında açılır','Opens on its own page'):'Kendi sayfasında açılır';
    return a;
  }

  function renderGrid(){
    const grid = $('#gameGrid'); grid.innerHTML='';
    $('#home').classList.toggle('ariyor', !!query.trim());   /* aranırken öne çıkanlar ve görevler gizlenir, sonuçlar kutunun hemen altında görünür */
    if(activeCat===COCK){ const s=document.createElement('a'); s.href='../cocuk-oyunlari/'; s.className='cocuk-serit'; s.style.cssText='grid-column:1/-1;display:flex;align-items:center;gap:10px;padding:12px 16px;border-radius:16px;background:linear-gradient(90deg,#FCE7F3,#EDE9FE);color:#831843;font-weight:800;text-decoration:none;font-size:14px'; const tt=(x,y)=>(window.Dil&&Dil.t)?Dil.t(x,y):x; s.innerHTML='<span style="font-size:24px">👧</span><span style="flex:1">'+tt('Daha fazlası: Harf Fırını, Bakkal, Minik Mutfak, Deney Lab, Elektrik Atölyesi, Sera… <u>Çocuk oyunları sayfası →</u>','More: Letter Bakery, Corner Shop, Little Kitchen, Science Lab, Electric Workshop, Greenhouse… <u>Games for kids page →</u>')+'</span>'; grid.appendChild(s); }
    const bests = (window.Store && window.Store.allBests && window.Store.allBests()) || {};
    const list = bul(vitrin.filter(g=>
      activeCat==='Tümü' || (activeCat===FAVK ? favler().includes(g.id) : activeCat===COCK ? COCUK.includes(g.id) : g.category===activeCat)
    ), g=>sade(g.title+' '+(g.tags||'')+' '+g.category));
    const dis = query.trim() && activeCat==='Tümü' ? bul(disOyunlar, x=>x.metin) : [];
    $('#emptyState').hidden = list.length+dis.length>0;
    function seriRozet(g){ if(!(g.gunluk||g.category==='Günlük')||!window.Seri) return '';
      const z=[g.id].concat(g.id==='gunlukkelime'?['gunlukkelime-en','gunlukkelime-fr','gunlukkelime-de']:[]).map(id=>Seri.ozet(id));
      const seri=Math.max(...z.map(x=>x.seri)), bugun=z.some(x=>x.bugun);
      if(bugun) return seri? '<span class="card-seri">🔥 '+seri+'</span>':'';
      return '<span class="card-seri bekle">'+(seri?'🔥 '+seri+' · ':'')+'bugün çöz</span>'; }
    list.forEach((g,i)=>{
      const card = document.createElement('button');
      card.className='card card-in';
      card.style.animationDelay=(Math.min(i,10)*0.035)+'s';
      const best = bests[g.id];
      if(g.cover){ card.classList.add('card-kapak');
        card.innerHTML = '<div class="kapak">'+g.cover+'</div>'+
          '<div class="kapak-yazi"><div class="card-cat">'+g.category+'</div><div class="card-title">'+g.title+'</div>'+
          (g.aciklama? '<div class="card-desc">'+g.aciklama+'</div>':'')+'<span class="card-oyna">Oyna ›</span></div>'+
          (best? '<span class="card-best">★ '+best+'</span>':'')+seriRozet(g);
      } else card.innerHTML =
        '<div class="card-icon">'+iconMarkup(g)+'</div>'+
        '<div><div class="card-title">'+g.title+'</div>'+
        '<div class="card-cat">'+g.category+'</div></div>'+
        (best? '<span class="card-best">★ '+best+'</span>':'')+seriRozet(g);
      card.onclick = ()=> openGame(g);
      grid.append(card);
    });
    dis.forEach(x=> grid.append(disKart(x)));
    $('#gameCount').textContent = vitrin.length<6 ? vitrin.length+' oyun · yenileri sırayla ekleniyor' : vitrin.length+' seçme oyun';
    /* az oyun varken arama ve kategori satırı gereksiz */
    const sb=document.querySelector('.searchbar'); if(sb) sb.hidden = vitrin.length<8; $('#categoryChips').hidden = cats.length<3;
  }

  $('#search').addEventListener('input', e=>{ query=e.target.value;
    if(query.trim()){ disYukle(); if(activeCat!=='Tümü'){ activeCat='Tümü'; renderChips(); } }   /* arama seçili kategoriyle sınırlı kalmasın */
    renderGrid(); });

  // ---------- Oyun yönlendirme ----------
  let cleanupFns = [];
  function runCleanup(){ cleanupFns.forEach(fn=>{ try{fn();}catch(e){} }); cleanupFns=[]; }

  // three.js'i yalnızca bir 3D oyun açılınca yükle (açılış hızlansın)
  let threeLoading=null;
  function ensureThree(){
    if(window.THREE) return Promise.resolve();
    if(threeLoading) return threeLoading;
    threeLoading=new Promise((res,rej)=>{ const s=document.createElement('script');
      s.crossOrigin='anonymous'; s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.min.js';
      s.onload=()=>res(); s.onerror=()=>rej(new Error('three yüklenemedi')); document.head.appendChild(s); });
    return threeLoading;
  }

  /* Ana ekrana ekle: açık oyunun kendi simgesi ve adı (manifest + apple-touch-icon); ana sayfada Oyun Bahçesi'ninki.
     Liste .github/ikon/ikonlar.py ile güncellenir. */
  const IKONLU=['adamasmaca','amiral','balon','batak','bayrak','benkimim','bestebir','bilardo','bilgiyarisi','birislem','blok','bombaci','boru','casuskim','cengel','cizbil','dama','dokuztas','domino','dorttas','dusen','freecell','g2048','goktasi','gunlukkelime','hafiza','hayalet','hokey','ilbulmaca','isimsehir','istila','kakuro','kanatcirp','karsiya','kaydirma','kelimeavi','kelimemasasi','kelimeoyunu','kelimeturet','king','kizma','kopruler','kutuitme','mangala','mayin','milyoner','mucevher','neonyol','nonogram','okey','okey101','orumcek','pisti','renkkart','renklitop','renksirala','reversi','satranc','sayiavi','solitaire','sudoku','tabu','tasesleme','tavla','tektas','tombala','tugla','ulkebulmaca','vampirkoylu','xox','yilan','yildiz','zar'];
  function ikonAyarla(g){
    try{
      const h=document.head, var_=g&&IKONLU.indexOf(g.id)>=0;
      const el=(sec,yap)=>{ let e=h.querySelector(sec); if(!e){ e=yap(); h.appendChild(e); } return e; };
      const m=el('link[rel="manifest"]',()=>Object.assign(document.createElement('link'),{rel:'manifest'}));
      const a=el('link[rel="apple-touch-icon"]',()=>Object.assign(document.createElement('link'),{rel:'apple-touch-icon'}));
      const t=el('meta[name="apple-mobile-web-app-title"]',()=>Object.assign(document.createElement('meta'),{name:'apple-mobile-web-app-title'}));
      m.setAttribute('href', var_?'ikon/'+g.id+'.webmanifest':'manifest.webmanifest');
      a.setAttribute('href', var_?'ikon/'+g.id+'-180.png':'assets/icon-192.png');
      t.setAttribute('content', var_?g.title:'Oyun Bahçesi');
    }catch(e){}
  }
  let currentGame=null;
  async function openGame(g){
    runCleanup();
    currentGame=g; oneriGosterildi=''; if(typeof oneriKapat==='function') oneriKapat();
    try{ if(!g.sayfa) window.Progress && Progress.onOpen(g.id); }catch(e){}
    try{ if(!g.sayfa && window.Son) Son.ekle(g.id); }catch(e){}
    favHazirla(g); ikonAyarla(g.sayfa?null:g);
    $('#home').hidden=true; $('#player').hidden=false; window.scrollTo(0,0);
    document.body.classList.add('ob-odak'); $('#restartBtn').hidden=!!g.noRestart;
    $('#playerTitle').textContent=g.title;
    nasilHazirla(g);
    const best = (window.Store && window.Store.getBest(g.id)) || 0;
    const bb=$('#bestBadge'); if(best>0){ bb.hidden=false; bb.textContent='En iyi: '+best; } else bb.hidden=true;
    const mount=$('#gameMount');
    if(g.category==='3D' && !window.THREE){
      mount.innerHTML='<div class="g-msg">3D yükleniyor…</div>';
      try{ await ensureThree(); }catch(e){ mount.innerHTML='<div class="g-msg">3D motoru yüklenemedi. Bağlantını kontrol et.</div>'; return; }
      if(currentGame!==g) return; // kullanıcı bu arada başka yere gittiyse iptal
    }
    mountGame(g);
    try{ location.hash = 'o/'+g.id; }catch(e){}
  }

  function mountGame(g){
    const mount = $('#gameMount'); mount.innerHTML='';
    mount.classList.remove('mount-in'); void mount.offsetWidth; mount.classList.add('mount-in');
    const api = {
      user: window.Auth && window.Auth.current,
      best: (window.Store && window.Store.getBest(g.id)) || 0,
      toast,
      sound(name){ if(window.FX && typeof FX[name]==='function') FX[name](); },
      buzz(p){ if(window.FX) FX.buzz(p); },
      onCleanup(fn){ cleanupFns.push(fn); },
      async submitScore(n){
        if(!window.Store) return {best:n,isNew:true,score:n};
        const r = await window.Store.submitScore(g.id, n);
        if(r.isNew && r.best>0){
          toast('🎉 Yeni rekor: '+r.best);
          const bb=$('#bestBadge'); bb.hidden=false; bb.textContent='En iyi: '+r.best;
          if(window.FX) FX.record();
          setTimeout(pulseShare, 400);
        }
        // İlerleme: XP, seviye, rozetler, günlük görevler (bildirimleri Progress kendisi yapar)
        if(window.Progress){ try{ Progress.onGamePlayed(g.id, n, r.isNew); }catch(e){} }
        return r;
      },
      saveState(obj){ return window.Store && window.Store.saveState(g.id, obj); },
      loadState(){ return window.Store && window.Store.getState(g.id); }
    };
    try{
      const ret = g.render(mount, api);
      if(typeof ret==='function') cleanupFns.push(ret);
    }catch(e){
      console.error('Oyun hatası', g.id, e);
      mount.innerHTML = '<div class="g-msg">Bu oyun yüklenirken bir sorun oldu.</div>';
    }
  }

  function goHome(){
    runCleanup(); currentGame=null; document.body.classList.remove('ob-odak');
    ikonAyarla(null);
    $('#player').hidden=true; $('#home').hidden=false;
    renderGrid(); renderDaily(); renderHafta(); oneriKapat();
    try{ if(location.hash) location.hash=''; }catch(e){}
  }
  /* Profil sayfası ve favoriler */
  const PROFIL={ id:'profil', title:'Profilim', sayfa:true, noRestart:true, shareText(){ const s=window.Progress&&Progress.state(); return s?('Oyun Bahçesi’nde seviye '+s.level+': '+s.totalPlays+' oyun, '+s.badges.filter(x=>x.got).length+' rozet 🎮'):'Oyun Bahçesi'; }, render(root,api){ window.ProfilSayfa.render(root,api,openGame); } };
  function favHazirla(g){ const b=$('#favBtn'); if(!b) return; b.hidden=!!g.sayfa||!window.Fav; if(b.hidden) return; const v=Fav.var(g.id); b.textContent=v?'★':'☆'; b.classList.toggle('fav-on',v); b.title=v?'Favorilerden çıkar':'Favorilere ekle'; b.setAttribute('aria-label',b.title); }
  if($('#favBtn')) $('#favBtn').onclick=()=>{ if(!currentGame||!window.Fav) return; const v=Fav.degistir(currentGame.id); favHazirla(currentGame); toast(v?'⭐ Favorilere eklendi':'Favorilerden çıkarıldı'); if(window.FX&&FX.click) try{FX.click();}catch(e){} };
  window.addEventListener('ob-fav', ()=>{ catsGuncelle(); if(!$('#home').hidden){ renderChips(); renderGrid(); } });
  $('#backBtn').onclick=goHome;
  $('#homeBtn').onclick=goHome;
  /* Nasıl oynanır */
  const nasilEN = g => window.Dil && Dil.en && window.NASIL_EN && NASIL_EN[g.id];
  const nasilVeri = g => nasilEN(g) || g.nasil || (window.NASIL && window.NASIL[g.id]) || null;
  const hx = s => String(s).replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  function nasilHazirla(g){
    const b=$('#helpBtn'); if(!b) return; const v=nasilVeri(g); b.hidden=!v; b.classList.remove('yeni');
    let gor={}; try{ gor=JSON.parse(localStorage.getItem('ob-nasil')||'{}'); }catch(e){}
    if(v && !gor[g.id]) requestAnimationFrame(()=>b.classList.add('yeni'));
  }
  function nasilAc(){
    const g=currentGame, v=g && nasilVeri(g); if(!v) return;
    try{ const gor=JSON.parse(localStorage.getItem('ob-nasil')||'{}'); gor[g.id]=1; localStorage.setItem('ob-nasil', JSON.stringify(gor)); }catch(e){}
    $('#helpBtn').classList.remove('yeni');
    $('#helpBody').innerHTML = `<h3>${hx(g.title)}: nasıl oynanır?</h3>${window.Dil&&Dil.en&&!nasilEN(g)?'<p class="help-ip">🇹🇷 This game is in Turkish; here are its instructions in Turkish.</p>':''}${v.a?`<p class="help-amac">🎯 ${hx(v.a)}</p>`:''}${v.n?`<ol>${v.n.map(x=>`<li>${hx(x)}</li>`).join('')}</ol>`:''}${v.ip?`<p class="help-ip">💡 ${hx(v.ip)}</p>`:''}
      <div class="help-alt">${v.k?`<a href="${hx(v.k)}" target="_blank" rel="noopener">Ayrıntılı kurallar</a>`:''}<button id="helpTamam">Anladım</button></div>`;
    $('#helpModal').hidden=false; $('#helpTamam').onclick=nasilKapat;
  }
  function nasilKapat(){ $('#helpModal').hidden=true; }
  if($('#helpBtn')){ $('#helpBtn').onclick=nasilAc; $('#helpClose').onclick=nasilKapat; $('#helpModal').addEventListener('click', e=>{ if(e.target.id==='helpModal') nasilKapat(); }); addEventListener('keydown', e=>{ if(e.key==='Escape' && !$('#helpModal').hidden) nasilKapat(); }); }
  $('#restartBtn').onclick=()=>{ if(currentGame) mountGame(currentGame); };

  // Sosyal paylaşım: oyunu + en iyi skoru paylaş / linki kopyala
  async function shareScore(){
    if(!currentGame) return;
    const best=(window.Store && window.Store.getBest(currentGame.id))||0;
    let url;
    try{ url=location.origin+location.pathname+'#o/'+currentGame.id; }catch(e){ url='https://erdevelop.com/oyunlar/'; }
    const text = currentGame.shareText ? currentGame.shareText() : best>0
      ? 'Oyun Bahçesi\'nde "'+currentGame.title+'" oynadım, en iyi skorum '+best+'! Geçebilir misin?'
      : 'Oyun Bahçesi\'nde "'+currentGame.title+'" oynuyorum. Sen de dene!';
    const data={ title:'Oyun Bahçesi', text, url };
    try{
      if(navigator.share){ await navigator.share(data); return; }
    }catch(e){ if(e && e.name==='AbortError') return; }
    try{ await navigator.clipboard.writeText(text+' '+url); toast('🔗 Bağlantı kopyalandı'); }
    catch(e){ toast('Paylaşım bu cihazda desteklenmiyor'); }
  }
  const shareBtn=$('#shareBtn'); if(shareBtn) shareBtn.onclick=shareScore;
  function pulseShare(){ const b=$('#shareBtn'); if(!b) return; b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); }

  window.addEventListener('hashchange', ()=>{
    const h=location.hash.replace(/^#/,'');
    if(!h && currentGame) goHome();
    const m=h.match(/^o\/([a-z0-9-]+)/); if(m && (!currentGame || currentGame.id!==m[1])){ const g=m[1]==='profil'?PROFIL:games.find(x=>x.id===m[1]); if(g) openGame(g); }
  });

  // ---------- Hesap ----------
  const modal=$('#authModal'), body=$('#authBody');
  function openModal(html){ body.innerHTML=html; modal.hidden=false; }
  function closeModal(){ modal.hidden=true; body.innerHTML=''; }
  $('#authClose').onclick=closeModal;
  modal.addEventListener('click', e=>{ if(e.target===modal) closeModal(); });

  const cloud = window.Auth && window.Auth.mode==='cloud';
  function field(id,label,type,ph){
    return '<div class="field"><label for="'+id+'">'+label+'</label>'+
      '<input id="'+id+'" type="'+type+'" placeholder="'+(ph||'')+'" autocomplete="off"></div>';
  }
  function authForm(mode){ // mode: 'in' | 'up'
    const up = mode==='up';
    const note = cloud
      ? '<div class="auth-mode-note">☁️ Bulut hesabı: e-posta ve şifrenle <b>her cihazdan</b> girersin, skorların seninle gelir.</div>'
      : '<div class="auth-mode-note">📱 Yerel profil: bu cihazda saklanır. Her cihazdan giriş için site sahibinin Firebase ayarını yapması gerekir (OKUBENI.md).</div>';
    let f = note;
    f += field('f_name', up?'İsim':'İsim / Kullanıcı', 'text', 'örn. Ali');
    if(cloud) f += field('f_email','E-posta','email','ornek@mail.com');
    f += field('f_pass','Şifre','password', cloud?'en az 6 karakter':'(isteğe bağlı)');
    return '<h3 class="auth-h">'+(up?'Hesap oluştur':'Giriş yap')+'</h3>'+
      '<p class="auth-sub">Oyun bahçesine hoş geldin.</p>'+ f +
      '<button class="auth-btn" id="authSubmit">'+(up?'Oluştur':'Giriş')+'</button>'+
      '<div class="auth-err" id="authErr"></div>'+
      '<div class="auth-switch">'+(up?'Zaten hesabın var mı? ':'Hesabın yok mu? ')+
      '<button id="authSwitch">'+(up?'Giriş yap':'Hesap oluştur')+'</button></div>';
  }
  function wireAuthForm(mode){
    $('#authSwitch').onclick=()=>{ openModal(authForm(mode==='up'?'in':'up')); wireAuthForm(mode==='up'?'in':'up'); };
    $('#authSubmit').onclick=async ()=>{
      const err=$('#authErr'); err.textContent='';
      const name=($('#f_name')||{}).value||'';
      const email=($('#f_email')||{}).value||'';
      const pass=($('#f_pass')||{}).value||'';
      const btn=$('#authSubmit'); btn.disabled=true; btn.textContent='…';
      try{
        if(mode==='up') await window.Auth.signUp({name,email,pass});
        else await window.Auth.signIn({name,email,pass});
        closeModal(); toast('Hoş geldin, '+ (window.Auth.current?window.Auth.current.name:'') +'!');
      }catch(e){ err.textContent = e.message||'Bir şeyler ters gitti.'; btn.disabled=false; btn.textContent=(mode==='up'?'Oluştur':'Giriş'); }
    };
    // Enter ile gönder
    body.querySelectorAll('input').forEach(inp=> inp.addEventListener('keydown', e=>{ if(e.key==='Enter') $('#authSubmit').click(); }));
  }
  function profilePanel(u){
    const initial=(u.name||'?').trim().charAt(0).toUpperCase();
    return '<div class="profile-row"><div class="avatar">'+initial+'</div>'+
      '<div class="meta"><b>'+u.name+'</b><span>'+(u.email|| (window.Auth.mode==='cloud'?'':'yerel profil'))+'</span></div></div>'+
      '<button class="auth-btn" id="signOutBtn">Çıkış yap</button>';
  }
  $('#accountBtn').onclick=()=>{
    const u=window.Auth && window.Auth.current;
    if(u){ openModal(profilePanel(u)); $('#signOutBtn').onclick=async ()=>{ await window.Auth.signOut(); closeModal(); toast('Çıkış yapıldı.'); }; }
    else { openModal(authForm('in')); wireAuthForm('in'); }
  };

  function refreshAccountLabel(u){
    $('#accountLabel').textContent = u ? (u.name.length>10?u.name.slice(0,9)+'…':u.name) : 'Giriş';
    renderGrid();
  }

  // ---------- Profil / İlerleme ----------
  function profileHTML(){
    const bests = (window.Store && window.Store.allBests && window.Store.allBests()) || {};
    const played = games.filter(g=>bests[g.id]>0).sort((a,b)=>bests[b.id]-bests[a.id]);
    const medal=['🥇','🥈','🥉'];
    let rows=''; played.forEach((g,i)=>{ rows+='<button class="score-row" data-id="'+g.id+'">'+
      '<span class="score-rank">'+(medal[i]||(i+1))+'</span><span class="score-name">'+g.title+'</span>'+
      '<span class="score-val">'+bests[g.id]+'</span></button>'; });

    // Seviye + XP
    let xpBlock='';
    if(window.Progress){ const s=Progress.state(); const pct=Math.min(100, Math.round(s.into/s.need*100));
      const streak=(window.Daily?Daily.today().streak:0)||0;
      xpBlock='<div class="xp-card"><div class="xp-top"><span class="xp-lvl">Seviye '+s.level+'</span>'+
        (streak>0?'<span class="xp-streak">🔥 '+streak+' gün</span>':'')+'</div>'+
        '<div class="xp-bar"><i style="width:'+pct+'%"></i></div>'+
        '<div class="xp-sub">'+s.into+' / '+s.need+' XP</div></div>';
    }
    // Günlük görevler + rozetler (kategoriye göre, ilerlemeyle)
    let badges='';
    if(window.Progress){ const s=Progress.state(); const got=s.badges.filter(b=>b.got).length;
      if(Progress.gorevler){ const G=Progress.gorevler();
        badges+='<div class="sect-h">Bugünün görevleri <small>'+G.L.filter(x=>x.bitti).length+'/3</small></div><div class="gorev-liste">'+
          G.L.map(t=>'<div class="gorev'+(t.bitti?' ok':'')+'"><span class="gorev-ik">'+(t.bitti?'✓':'')+'</span><span class="gorev-ad">'+t.metin+'</span><span class="gorev-say">'+(t.n>1?t.il+'/'+t.n:(t.bitti?'✓':'+30'))+'</span></div>').join('')+'</div>'; }
      badges+='<div class="sect-h">Rozetler <small>'+got+'/'+s.badges.length+'</small></div>';
      ['Genel','Günlük','Masa','Bulmaca','Çevrimiçi'].forEach(k=>{ const L=s.badges.filter(b=>b.kat===k); if(!L.length) return;
        badges+='<div class="badge-kat">'+k+' <small>'+L.filter(b=>b.got).length+'/'+L.length+'</small></div><div class="badge-grid">'+
          L.map(b=>'<div class="badge'+(b.got?' got':'')+'" title="'+b.desc+'"><span class="badge-emoji">'+b.emoji+'</span><span class="badge-name">'+b.name+'</span>'+
            '<span class="badge-desc">'+b.desc+'</span>'+(b.got?'':(b.hedef>1?'<span class="badge-bar"><i style="width:'+Math.round(b.il/b.hedef*100)+'%"></i></span><span class="badge-il">'+b.il+'/'+b.hedef+'</span>':''))+'</div>').join('')+'</div>'; });
    }
    const scores = '<div class="sect-h">En iyi skorların</div>'+
      (played.length? '<div class="score-list">'+rows+'</div>' : '<p class="auth-sub" style="margin:4px 0 0">Henüz skor yok — bir oyun oyna!</p>');
    const loginHint = (window.Auth && window.Auth.current) ? '' : '<div class="auth-mode-note">İpucu: giriş yaparsan ilerlemen '+(cloud?'her cihazda':'bu cihazda')+' saklanır.</div>';
    return '<h3 class="auth-h">İlerlemen</h3>'+ xpBlock + badges + scores + loginHint;
  }
  function openProfile(){ openModal(profileHTML());
    body.querySelectorAll('.score-row').forEach(r=> r.onclick=()=>{ const g=games.find(x=>x.id===r.dataset.id); closeModal(); if(g) openGame(g); }); }
  const scoreBtn=$('#scoreBtn'); if(scoreBtn) scoreBtn.onclick=()=>{ if(window.ProfilSayfa) openGame(PROFIL); else openProfile(); };

  // ---------- Ses ----------
  function soundIcon(){ const b=$('#soundBtn'); if(!b||!window.FX) return;
    b.innerHTML = FX.muted
      ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M17 9l4 6M21 9l-4 6"/></svg>'
      : '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>'; }
  const soundBtn=$('#soundBtn'); if(soundBtn){ soundIcon(); soundBtn.onclick=()=>{ if(window.FX){ FX.toggle(); soundIcon(); toast(FX.muted?'🔇 Ses kapalı':'🔊 Ses açık'); } }; }

  // ---------- Dokunma sesi (tüm butonlar) ----------
  document.addEventListener('pointerdown', e=>{
    if(!window.FX || FX.muted) return;
    const t=e.target && e.target.closest && e.target.closest('button'); if(!t) return;
    if(t.closest('#gameMount')||t.classList.contains('card')||t.classList.contains('g-btn')||t.classList.contains('chip')||t.classList.contains('score-row')) FX.tap();
  }, {passive:true});

  // ---------- Easter egg: markaya 5 kez dokun ----------
  let brandTaps=0, brandT;
  $('#homeBtn').addEventListener('click', ()=>{ brandTaps++; clearTimeout(brandT); brandT=setTimeout(()=>brandTaps=0,1500);
    if(brandTaps>=5){ brandTaps=0; if(window.FX){ FX.record(); } toast('vauvvv! ✨'); } });

  // ---------- Başlat ----------
  renderChips(); renderGrid(); renderDaily(); renderHafta();
  if(window.Auth){
    window.Auth.onChange(refreshAccountLabel);
    window.Auth.init().then(()=>{ renderGrid(); });
  }
  // İlk oyunu hash'ten aç (paylaşılan link)
  window.addEventListener('load', ()=>{
    const h=location.hash.replace(/^#o\//,'');
    if(h){ const g=h==='profil'?PROFIL:games.find(x=>x.id===h); if(g) openGame(g); }
  });

  // ---------- PWA: service worker + ana ekrana ekle ----------
  if('serviceWorker' in navigator){
    window.addEventListener('load', ()=>{ navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(()=>{}); });
  }
  let deferredPrompt=null;
  const installBtn=$('#installBtn');
  window.addEventListener('beforeinstallprompt', e=>{ e.preventDefault(); deferredPrompt=e; if(installBtn) installBtn.hidden=false; });
  if(installBtn) installBtn.onclick=async ()=>{ if(!deferredPrompt) return; deferredPrompt.prompt();
    try{ await deferredPrompt.userChoice; }catch(e){} deferredPrompt=null; installBtn.hidden=true; };
  window.addEventListener('appinstalled', ()=>{ if(installBtn) installBtn.hidden=true; toast('Ana ekrana eklendi 🎉'); });
})();
