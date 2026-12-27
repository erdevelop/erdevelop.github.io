/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Ses: efektler ve müzik.
   Ana oyun betiğinden ayrıldı; ana betikten ÖNCE yüklenir ve yalnızca tanımlar içerir. */

/* 17.195: efektler yumuşadı. Hepsi ortak alçak geçiren süzgeçten (2 kHz) geçer; giriş 20 ms'de yumuşak açılır,
   çıkış biraz uzar. Frekanslar ve dalga türleri SFX tanımında (GameKingdom10.html) inceltildi. */
let sfxOut=null;
function sfxCikis(a){if(!sfxOut){try{const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2000;lp.Q.value=.5;const g=a.createGain();g.gain.value=.8;lp.connect(g);g.connect(a.destination);sfxOut=lp}catch(e){return a.destination}}return sfxOut}
function beep(f,d,ty,v,sl){const a=ac();if(!a||!sesOn())return;if(a.state==='suspended')try{a.resume()}catch(e){}const t=a.currentTime,o=a.createOscillator(),g=a.createGain(),pk=Math.max(.0001,(v||.12)*(kAyar.sesVol==null?1:kAyar.sesVol));o.type=ty||'sine';o.frequency.setValueAtTime(f,t);if(sl)o.frequency.exponentialRampToValueAtTime(sl,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(pk,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d+.06);o.connect(g);g.connect(sfxCikis(a));o.start(t);o.stop(t+d+.1)}
function sfx(n){try{if(sesOn()&&SFX[n])SFX[n]()}catch(e){}}
function sfxIcon(){const b=$('sfxBtn');if(b){b.textContent=sesIkon();b.title=kkL('Ses','Sound');b.setAttribute('aria-label',b.title)}}
/* ---- Müzik: ortaçağ havasında, akorlu ve tekrar eden ezgili 4 parça ----
   Arp akor çözer, flüt ezgiyi çalar, alttan yumuşak bir bas ve fon sesi gelir; hafif yankı eklenir.
   Notalar rastgele değil: her parçanın akor dizisi ve ezgi kalıbı var, parçalar sırayla döner.
   17.383: bulunulan yere göre müzik (musYer): şehir (MUS), dünya haritası (MUS_HARITA, gergin) ve bina içi (MUS_IC, sakin).
   Yer değişince eski parça kısılır, yenisi açılır; şehre dönünce parça kaldığı ölçüden sürer. */
let musRev=null,musSong=0,musBar=0,musNext=0,musPrev=69;
const MUS=[
 {ad:'Köy sabahı',bpm:76,v:6,sc:[2,4,5,7,9,11,0],ch:[[50,53,57],[48,52,55],[50,53,57],[45,48,52],[46,50,53],[48,52,55],[45,48,52],[50,53,57]],arp:[0,1,2,3,2,1],ry:[[[0,2],[2,1],[3,3]],[[0,3],[3,3]],[[0,1],[1,1],[2,1],[3,3]],[[0,2],[2,4]]],seed:3},
 {ad:'Yol türküsü',bpm:88,v:8,sc:[7,9,11,0,2,4,5],ch:[[43,47,50],[41,45,48],[48,52,55],[43,47,50],[40,43,47],[48,52,55],[41,45,48],[43,47,50]],arp:[0,2,1,2,3,2,1,2],ry:[[[0,2],[2,2],[4,2],[6,2]],[[0,3],[3,1],[4,4]],[[0,1],[1,1],[2,2],[4,4]],[[0,4],[4,4]]],seed:11},
 {ad:'Akşam ateşi',bpm:62,v:6,sc:[9,11,0,2,4,5,7],ch:[[45,48,52],[41,45,48],[43,47,50],[40,43,47],[45,48,52],[38,41,45],[40,44,47],[45,48,52]],arp:[0,1,2,3,2,1],ry:[[[0,3],[3,3]],[[0,2],[2,1],[3,3]],[[0,6]],[[0,1],[1,2],[3,3]]],seed:7},
 {ad:'Uzak dağlar',bpm:70,v:8,sc:[4,6,7,9,11,0,2],ch:[[40,43,47],[38,42,45],[36,40,43],[38,42,45],[40,43,47],[43,47,50],[38,42,45],[40,43,47]],arp:[0,1,2,3,4,3,2,1],ry:[[[0,4],[4,4]],[[0,2],[2,2],[4,4]],[[0,3],[3,1],[4,2],[6,2]],[[0,8]]],seed:5}
];
// bina içi: ağır tempo, alçak lavta ve küçük çan ezgisi (flüt yok)
const MUS_IC=[
 {ad:'Ocak başı',can:1,bpm:54,v:6,sc:[5,7,9,11,0,2,4],ch:[[41,45,48],[43,47,50],[41,45,48],[45,48,52],[38,41,45],[43,47,50],[48,52,55],[41,45,48]],arp:[0,2,1,3,1,2],ry:[[[0,3],[3,3]],[[0,2],[2,4]],[[0,6]]],seed:13},
 {ad:'Mum ışığı',can:1,bpm:50,v:8,sc:[7,9,10,0,2,4,5],ch:[[43,46,50],[41,45,48],[48,52,55],[43,46,50],[46,50,53],[41,45,48],[38,41,45],[43,46,50]],arp:[0,2,3,2,1,2,3,2],ry:[[[0,4],[4,4]],[[0,3],[3,5]],[[0,2],[2,2],[4,4]]],seed:17}
];
// harita: alçak yaylılarda tekrar eden kalıp (os: kök üstüne yarım ses, null = sus), davul (dv: vuruş gücü), uzun ve yarım sesli boru ezgisi (bz: [vuruş, nota, uzunluk])
const MUS_HARITA=[
 {ad:'Sınır boyu',ger:1,bpm:96,v:8,kok:[50,50,51,50,50,48,51,50],os:[0,0,1,0,3,0,1,-2],dv:[1,0,0,.6,0,0,.8,.35],
  bz:[[[0,62,8]],[[0,65,5],[5,63,3]],[[0,63,8]],[[0,62,6]],[[0,69,5],[5,68,3]],[[0,67,4],[4,65,4]],[[0,63,5],[5,65,3]],[[0,62,8]]]},
 {ad:'Pusu',ger:1,bpm:80,v:6,kok:[45,45,46,45,41,41,44,45],os:[0,null,1,0,null,7],dv:[1,0,.3,0,.7,.3],
  bz:[[[0,64,6]],[[0,65,3],[3,64,3]],[[0,62,6]],[[0,60,3],[3,59,3]],[[0,60,6]],[[0,65,4],[4,64,2]],[[0,62,3],[3,59,3]],[[0,57,6]]]}
];
const MUS_YER={sehir:MUS,harita:MUS_HARITA,ic:MUS_IC};
let musKol=null,musSimdi='sehir',musAday='',musAdayT=0;const musKal={}; // musKol: çalan parçanın kendi ses kolu; musKal[yer]: parçanın kaldığı yer
function musYer(){try{if(typeof icAcikMi==='function'&&icAcikMi())return'ic'}catch(e){}return window.mapOpen||window.gokOpen?'harita':'sehir'}
function musKolYeni(sn){const a=AC;musKol=a.createGain();musKol.gain.setValueAtTime(.0001,a.currentTime);musKol.gain.linearRampToValueAtTime(1,a.currentTime+sn);musKol.connect(musGain)}
function musYereGec(y){const a=AC,k=musKol,t=a.currentTime;musKal[musSimdi]=[musSong,musBar];
 if(k){k.gain.cancelScheduledValues(t);k.gain.setValueAtTime(k.gain.value,t);k.gain.linearRampToValueAtTime(.0001,t+1.2);setTimeout(()=>{try{k.disconnect()}catch(e){}},9000)}
 musSimdi=y;const q=musKal[y];musSong=q?q[0]:(Math.random()*MUS_YER[y].length)|0;musBar=q?q[1]:0;musPrev=69;musKolYeni(y==='harita'?.3:.8);musNext=t+(y==='harita'?.5:.8)}
function musHz(m){return 440*Math.pow(2,(m-69)/12)}
function musRng(x){return function(){x=(x*1664525+1013904223)>>>0;return x/4294967296}}
function musInit(){const a=ac();if(!a)return null;if(!musGain){musFilt=a.createBiquadFilter();musFilt.type='lowpass';musFilt.frequency.value=1250;musFilt.Q.value=.2;musGain=a.createGain();musGain.gain.value=.0001;musGain.connect(musFilt);musFilt.connect(a.destination);
 try{musRev=a.createConvolver();const n=Math.floor(a.sampleRate*2.4),bf=a.createBuffer(2,n,a.sampleRate);for(let c=0;c<2;c++){const d=bf.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2)}musRev.buffer=bf;const w=a.createGain();w.gain.value=.36;musFilt.connect(musRev);musRev.connect(w);w.connect(a.destination)}catch(e){}}return a}
// telli çalgı (arp/lavta): hızlı vuruş, yumuşak sönüm, parlaklığı azalan filtre
function musPluck(t,m,v,len){const a=AC,f=musHz(m),o=a.createOscillator(),o2=a.createOscillator(),lp=a.createBiquadFilter(),g=a.createGain(),g2=a.createGain();
 o.type='triangle';o.frequency.value=f;o2.type='sine';o2.frequency.value=f*2;g2.gain.value=.1;lp.type='lowpass';lp.Q.value=.3;
 lp.frequency.setValueAtTime(Math.min(1800,f*4),t);lp.frequency.exponentialRampToValueAtTime(Math.max(220,f*1.2),t+len*.6);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.028);g.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(lp);o2.connect(g2);g2.connect(lp);lp.connect(g);g.connect(musKol);o.start(t);o2.start(t);o.stop(t+len+.05);o2.stop(t+len+.05)}
// flüt: yumuşak giriş, hafif titreşim
function musFlute(t,m,dur,v){const a=AC,f=musHz(m),o=a.createOscillator(),o2=a.createOscillator(),lfo=a.createOscillator(),lg=a.createGain(),g=a.createGain(),g2=a.createGain();
 o.type='sine';o.frequency.value=f;o2.type='sine';o2.frequency.value=f*2;g2.gain.value=.06;lfo.frequency.value=4.4;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.003,t+Math.min(.6,dur*.5));lfo.connect(lg);lg.connect(o.frequency);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.2);g.gain.setValueAtTime(v,t+Math.max(.22,dur*.7));g.gain.exponentialRampToValueAtTime(.0001,t+dur+.45);
 o.connect(g);o2.connect(g2);g2.connect(g);g.connect(musKol);[o,o2,lfo].forEach(x=>{x.start(t);x.stop(t+dur+.35)})}
// fon: akorun yumuşak, hafif ayrık iki sinüsü
function musPad(t,ms,dur,v){ms.forEach(m=>{[-5,5].forEach(dt=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=musHz(m);o.detune.value=dt;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+dur*.4);g.gain.linearRampToValueAtTime(.0001,t+dur*1.1);o.connect(g);g.connect(musKol);o.start(t);o.stop(t+dur*1.15)})})}
function musNote(freq,dur,vol,type){const a=ac();if(!a||!musKol)return;musPluck(a.currentTime,69+12*Math.log2(freq/440),vol,dur)}
// küçük çan (bina içi): kısa vuruş, uzun sönüm
function musCan(t,m,dur,v){[[1,1],[2.76,.16]].forEach(([k,p])=>{const o=AC.createOscillator(),g=AC.createGain(),L=(dur+1.2)/k;o.type='sine';o.frequency.value=musHz(m)*k;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*p,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+L);o.connect(g);g.connect(musKol);o.start(t);o.stop(t+L+.05)})}
// alçak yaylı ve boru (harita): testere dalgası, koyu süzgeç; gir = açılış süresi
function musYay(t,m,dur,v,gir,par){const a=AC,g=a.createGain(),lp=a.createBiquadFilter();lp.type='lowpass';lp.Q.value=.6;lp.frequency.value=par;
 [-6,6].forEach(dt=>{const o=a.createOscillator();o.type='sawtooth';o.frequency.value=musHz(m);o.detune.value=dt;o.connect(lp);o.start(t);o.stop(t+dur+.4)});
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+gir);g.gain.setValueAtTime(v,t+Math.max(gir,dur*.6));g.gain.linearRampToValueAtTime(.0001,t+dur+.3);lp.connect(g);g.connect(musKol)}
// davul: tok deri vuruşu; telefon hoparlöründe de duyulsun diye tepe sesi 220 Hz'ten başlar
function musDavul(t,v){const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.setValueAtTime(220,t);o.frequency.exponentialRampToValueAtTime(62,t+.16);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.5);o.connect(g);g.connect(musKol);o.start(t);o.stop(t+.55)}
// harita ölçüsü: 0-3 davul ve dem sesi, 4-11 yaylı kalıp + boru, 12-19 sıkışan davul + yarım ses gerilimi, 20-23 geri çekilir
function musGergin(S,bar,t){const e=60/S.bpm/2,D=S.v*e,k=S.kok[bar%8],orta=bar>=12&&bar<20;
 musYay(t,k-12,D,.03,.3,420);musYay(t,k-5,D,.014,.5,520);
 S.dv.forEach((g,i)=>{if(g)musDavul(t+i*e,.15*g*(orta?1.15:bar<4||bar>=20?.7:1));else if(orta)musDavul(t+i*e,.03)});
 if(bar>=2&&bar<22)S.os.forEach((n,i)=>{if(n!=null)musYay(t+i*e,k+n,e*.55,i?.03:.042,.02,orta?1100:800)});
 if(bar>=4&&bar<20)S.bz[bar%8].forEach(([st,m,ln])=>musYay(t+st*e,m,ln*e*.9,.026,.18,950));
 if(orta&&bar%4>1){musPad(t,[k+12,k+13],D,.008)}
 return D}
// ezgi: gam içinde çoğunlukla adım adım, güçlü vuruşta akor sesi; 4 ölçüde bir uzun nota ile biter
function musMelodi(S,bar,b2,e,t){const ch=S.ch[bar%S.ch.length],pcs=ch.map(x=>x%12),SC=[];for(let m=62;m<=79;m++)if(S.sc.indexOf(m%12)>=0)SC.push(m);
 const r=musRng(S.seed*977+(bar%4)*131+(b2?59:0)),son=bar%4===3;
 let i=SC.reduce((bi,m,k)=>Math.abs(m-musPrev)<Math.abs(SC[bi]-musPrev)?k:bi,0);
 const ry=son?[[0,S.v]]:S.ry[(r()*S.ry.length)|0];
 ry.forEach(([st,ln],k)=>{if(k===0||son){let best=i,bd=99;for(let d=-3;d<=3;d++){const j=i+d;if(j<0||j>=SC.length)continue;if(pcs.indexOf(SC[j]%12)>=0&&Math.abs(d)<bd){bd=Math.abs(d);best=j}}i=best}
  else{const d=[-2,-1,-1,1,1,2][(r()*6)|0];i=Math.max(0,Math.min(SC.length-1,i+d))}
  const m=SC[i];musPrev=m;(S.can?musCan:musFlute)(t+st*e,m,Math.max(.25,ln*e*.95),son?.04:.045)})}
// bir ölçü yaz: 0-3 giriş, 4-11 ezgi, 12-19 ezgi + fon, 20-23 kapanış
function musOlcu(t){const S=MUS_YER[musSimdi][musSong];if(S.ger)return musGergin(S,musBar,t);const e=60/(S.bpm*.88)/2,bar=musBar,ch=S.ch[bar%S.ch.length],T=[ch[0],ch[1],ch[2],ch[0]+12,ch[1]+12];
 if(bar===23){musPluck(t,ch[0]-12,.065,4);ch.forEach((m,k)=>musPluck(t+k*.09,m,.045,4));return S.v*e*2}
 musPluck(t,ch[0]-12,.06,S.v*e*1.6);
 S.arp.forEach((ix,k)=>musPluck(t+k*e,T[ix],k===0?.055:.038,Math.min(2.4,e*4)));
 if(bar>=4&&bar<22)musPad(t,ch.map(m=>m+12),S.v*e,bar>=12&&bar<20?.014:.009);
 if(bar>=4&&bar<20)musMelodi(S,bar,bar>=12,e,t);
 return S.v*e}
function musStep(){const a=AC;if(!a||!musTimer||!musGain)return;let g=0;
 const y=musYer();if(y===musSimdi)musAday='';else if(y!==musAday){musAday=y;musAdayT=Date.now()}else if(Date.now()-musAdayT>350){musAday='';musYereGec(y)} // kısa geçişlerde (ör. içeriden haritaya) müzik iki kez değişmesin
 while(musNext<a.currentTime+.7&&g++<4){if(musBar>=24){musBar=0;musSong=(musSong+1)%MUS_YER[musSimdi].length;musNext+=musSimdi==='harita'?.6:2.5;continue}const d=musOlcu(musNext);musBar++;musNext+=d}}
function musStart(){const a=musInit();if(!a)return;if(a.state==='suspended')a.resume();if(musTimer)return;
 musGain.gain.cancelScheduledValues(a.currentTime);musGain.gain.setTargetAtTime(.3*(kAyar.muzikVol==null?1:kAyar.muzikVol),a.currentTime,2);
 if(!musKol){musSimdi=musYer();musKolYeni(.05)}
 if(musNext<a.currentTime){musNext=a.currentTime+.15;if(!musBar)musSong=(Math.random()*MUS_YER[musSimdi].length)|0}musTimer=setInterval(musStep,120);musStep()}
function musStop(){if(musTimer){clearInterval(musTimer);musTimer=null}if(musGain){const a=ac();if(a)musGain.gain.setTargetAtTime(.0001,a.currentTime,.7)}}
function muIcon(){sfxIcon();sesPopCiz()}

/* ---- Ses penceresi: 🔊 düğmesine basınca efekt ve müzik açma/kapama ile ses düzeyi ---- */
function sesVol(k) { const v = kAyar[k]; return v == null ? 1 : v; }
function sesIkon() { return sesOn() || kAyar.muzik ? (sesOn() && sesVol('sesVol') > 0 || kAyar.muzik && sesVol('muzikVol') > 0 ? '🔊' : '🔈') : '🔇'; }
function sesPopHtml() {
  const sat = function (ad, ik, acik, vk, id) {
    const v = Math.round(sesVol(vk) * 100);
    return '<div class="spr"><button class="sm' + (acik ? '' : ' g') + '" data-sp="' + id + '" aria-pressed="' + acik + '">' + ik + ' ' + ad + ': ' + (acik ? kkL('açık', 'on') : kkL('kapalı', 'off')) + '</button>' +
      '<label class="spv"><input type="range" min="0" max="100" step="5" value="' + v + '" data-spv="' + vk + '" aria-label="' + ad + '"' + (acik ? '' : ' disabled') + '><b>' + v + '%</b></label></div>';
  };
  return '<div class="sph"><b>' + kkL('Ses', 'Sound') + '</b><button class="mini" data-spx="1" aria-label="' + kkL('Kapat', 'Close') + '">✕</button></div>' +
    sat(kkL('Efektler', 'Effects'), '🔔', sesOn(), 'sesVol', 'ses') + sat(kkL('Müzik', 'Music'), '🎵', !!kAyar.muzik, 'muzikVol', 'muzik');
}
function sesPopCiz() { const p = $('sesPop'); if (p && !p.classList.contains('hide')) p.innerHTML = sesPopHtml(); }
function sesPopAc() {
  let p = $('sesPop');
  if (!p) {
    p = document.createElement('div'); p.id = 'sesPop'; p.className = 'hide'; p.setAttribute('role', 'dialog'); document.body.appendChild(p);
    p.addEventListener('click', function (e) {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.spx) { sesPopKapat(); return; }
      if (b.dataset.sp === 'ses') { kAyar.ses = !sesOn(); kSak(); if (sesOn()) sfx('tap'); }
      if (b.dataset.sp === 'muzik') { kAyar.muzik = !kAyar.muzik; kSak(); if (kAyar.muzik) musStart(); else musStop(); }
      sesGuncelle();
    });
    p.addEventListener('input', function (e) {
      const r = e.target.closest('input[data-spv]'); if (!r) return; const k = r.dataset.spv, v = r.value / 100;
      kAyar[k] = v; kSak(); const n = r.parentNode.querySelector('b'); if (n) n.textContent = r.value + '%';
      if (k === 'muzikVol' && musGain) { const a = ac(); if (a) musGain.gain.setTargetAtTime(.3 * v, a.currentTime, .3); }
      const s = $('sfxBtn'); if (s) s.textContent = sesIkon();
      try { if (typeof ayYansit === 'function') ayYansit(); } catch (x) { }
    });
    p.addEventListener('change', function (e) { if (e.target.closest('input[data-spv="sesVol"]')) sfx('tap'); });
    document.addEventListener('pointerdown', function (e) { const q = $('sesPop'); if (q && !q.classList.contains('hide') && !q.contains(e.target) && !e.target.closest('#sfxBtn')) sesPopKapat(); }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') sesPopKapat(); });
  }
  if (!p.classList.contains('hide')) { sesPopKapat(); return; }
  p.innerHTML = sesPopHtml(); p.classList.remove('hide');
  const b = $('sfxBtn'); if (b) { const r = b.getBoundingClientRect(); p.style.top = Math.round(r.bottom + 8) + 'px'; const w = p.offsetWidth || 300; p.style.left = Math.round(Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2))) + 'px'; }
}
function sesPopKapat() { const p = $('sesPop'); if (p) p.classList.add('hide'); }
function sesGuncelle() { sfxIcon(); sesPopCiz(); try { if (typeof ayYansit === 'function') ayYansit(); } catch (e) { } }

/* ---- Tam ekran ---- */
function tamEkranVar() { const d = document; return !!(d.fullscreenEnabled || d.webkitFullscreenEnabled); }
function tamEkranMi() { const d = document; return !!(d.fullscreenElement || d.webkitFullscreenElement); }
function tamEkran() {
  const d = document, el = d.documentElement;
  try {
    if (tamEkranMi()) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); }
    else { const f = el.requestFullscreen || el.webkitRequestFullscreen; const r = f && f.call(el, { navigationUI: 'hide' }); if (r && r.catch) r.catch(function () { }); }
  } catch (e) { }
}
function tamEkranIkon() { const b = $('fsBtn'); if (!b) return; const on = tamEkranMi(); b.textContent = on ? '🗗' : '⛶'; b.title = on ? kkL('Tam ekrandan çık', 'Exit full screen') : kkL('Tam ekran', 'Full screen'); b.setAttribute('aria-label', b.title); }
function tamEkranInit() {
  const b = $('fsBtn'); if (!b) return;
  if (!tamEkranVar()) { b.remove(); return; } // iPhone Safari gibi desteklemeyen tarayıcılarda gizli
  b.onclick = tamEkran; tamEkranIkon();
  document.addEventListener('fullscreenchange', tamEkranIkon); document.addEventListener('webkitfullscreenchange', tamEkranIkon);
}
