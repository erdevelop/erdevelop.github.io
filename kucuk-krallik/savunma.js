/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Savunma: düşman baskınları, savunma savaşı, misilleme, revir ve taktik.
   Ana oyun betiğinden ayrıldı; ana betikten ÖNCE yüklenir ve yalnızca tanımlar içerir. */

function raidName(){return RAIDN[S.draid&&S.draid.id?S.draid.id%RAIDN.length:(Math.random()*RAIDN.length)|0]}
/* Yeni oyuncu koruması: oyunun ilk 24 saatinde baskın gelmez */
const KK_KORUMA_MS=864e5;
function kkKorumaKalan(){return Math.max(0,(S.t0||0)+KK_KORUMA_MS-Date.now())}
function raidActive(){return kkKorumaKalan()<=0&&stg(S.lv)>=2&&(S.wave||1)>1&&((S.lv.inf||0)||(S.lv.spear||0)||(S.lv.arch||0)||(S.lv.cav||0))}
function raidInterval(){return (7+Math.random()*6)*60000}
function raidThreat(){return Math.max(1,Math.round((S.wave||1)*0.6+(S.lv.main||1)*0.5+Object.keys(S.ter||{}).length))}
function raidForce(f){const P=Object.keys(U).reduce((a,k)=>a+(S.ar[k]||0),0),w=raidThreat(),base=enemy(w),bt=tot(base)||1;
 const target=Math.max(4,Math.round((P*(f||0.7)+w*3)*(0.8+Math.random()*0.4))),scale=target/bt,E={};
 for(const k in base)E[k]=Math.max(1,Math.round(base[k]*scale));return E}
function sparTahmin(opp){const A={};for(const k in U){const n=S.ar[k]||0;if(n>0)A[k]=n}if(tot(A)<1)return 'ordun yok';const B={};for(const k in (opp.ordu||{}))if(U[k]&&opp.ordu[k]>0)B[k]=opp.ordu[k];if(tot(B)<1)return 'rakip zay\u0131f';const oA=mA,oB=mB,oHA=hA,oHB=hB;const cm=(1+.005*Math.min(kkTacKaz(),60))*(1+.01*S.sk.war)*(1+.01*(S.rel||0))*(1+wonV('zafer'))*(1+crB('savas'))*komMul();mA=(1+kkEgitBon(S.lv.tatk))*(1+vb())*cm;hA=(1+kkEgitBon(S.lv.tdef))*(1+vb())*cm;const ob=1+.03*Math.max(0,(opp.sv||1)-1);mB=ob;hB=ob;const lg={},fr=fight(Object.assign({},A),Object.assign({},B),lg),a=fr[0],b=fr[1];mA=oA;mB=oB;hA=oHA;hB=oHB;const sa=tot(a),sb=tot(b),win=sb<.5&&sa>=.5;if(win){const keep=sa/tot(A);return keep>.65?'kolay kazan\u0131rs\u0131n':'kazan\u0131rs\u0131n';}return sb<tot(B)*.35?'\u00e7ok zorlu':'kaybedersin';}
function misilleme(){const _r0=kkRap0();window.kkCap={};const _nm=(S.misilleme||{}).nm;try{misilleme0()}finally{const c=window.kkCap;window.kkCap=null;if(c&&c.A0)kkSavasBitti(null,c,kkL('Misilleme','Retaliation')+(_nm?': '+kkT(_nm):''),{r0:_r0,yer:'misilleme'});}}
function misilleme0(){const m=S.misilleme;if(!m)return;if(m.e&&m.e<Date.now()){S.misilleme=null;save();render();return toast('Misilleme s\u00fcresi doldu');}const A={};for(const k in U){const n=S.ar[k]||0;if(n>0)A[k]=n}if(tot(A)<1)return toast('\u00d6nce asker e\u011fit');const E=(m.force&&tot(m.force)>=1)?Object.assign({},m.force):raidForce();const oA=mA,oB=mB,oHA=hA,oHB=hB;const cm=(1+.005*Math.min(kkTacKaz(),60))*(1+.01*S.sk.war)*(1+.01*(S.rel||0))*(1+wonV('zafer'))*(1+crB('savas'))*komMul();mA=(1+kkEgitBon(S.lv.tatk))*(1+vb())*cm;hA=(1+kkEgitBon(S.lv.tdef))*(1+vb())*cm;mB=hB=(1+.02*((m.w||1)-1));const lg={},fr=fight(Object.assign({},A),Object.assign({},E),lg),a=fr[0],b=fr[1],win=tot(b)<.5&&tot(a)>=.5;mA=oA;mB=oB;hA=oHA;hB=oHB;let dd=0,lost=[];for(const k in U){const n=A[k]||0,mm=n?(a[k]>=.5?Math.round(a[k]):0):0;if(n>mm){const ls=n-mm,wd=revirAl(k, Math.floor(ls*woundFrac()));dd+=ls-wd;if(wd>0){if(!S.revir)S.revir={};S.revir[k]=(S.revir[k]||0)+wd}lost.push(ls+' '+U[k].n)}S.ar[k]=(S.ar[k]||0)-n+mm}S.st.dead=(S.st.dead||0)+dd;S.val=(S.val||0)+dd;if(win){const c=cap(S.lv),pl=m.pl||{},bonus=Math.round((pl.g||0)*0.5+30+(m.w||1)*10);if(pl.w)S.w=kkTas(c,(S.w||0)+pl.w);if(pl.s)S.s=kkTas(c,(S.s||0)+pl.s);if(pl.g)S.g=(S.g||0)+pl.g;S.g=(S.g||0)+bonus;S.st.g=(S.st.g||0)+bonus;S.st.mw=(S.st.mw||0)+1;toast('Misilleme ba\u015far\u0131l\u0131! Ya\u011fmalanan geri + '+fmt(bonus)+' alt\u0131n. Kay\u0131p: '+(lost.join(', ')||'yok'));sfx('win');}else{toast('Misilleme ba\u015far\u0131s\u0131z \u2014 \u00e7ete g\u00fc\u00e7l\u00fcyd\u00fc. Kay\u0131p: '+(lost.join(', ')||'yok'));sfx('lose');}S.misilleme=null;save();render();}
function renderMisilleme(){const el=$('misc');if(!el)return;try{void esc;}catch(e){return;}const now=Date.now();if(S.misilleme&&S.misilleme.e&&S.misilleme.e<now)S.misilleme=null;const m=S.misilleme;if(!m){el.classList.add('hide');return;}el.classList.remove('hide');const el2=$('misi');if(el2)el2.innerHTML='\u2694\ufe0f <b>'+esc(m.nm||'\u00c7ete')+'</b> k\u00f6y\u00fcn\u00fc ya\u011fmalad\u0131'+(m.plt?' ('+esc(m.plt)+')':'')+'. Pe\u015flerine d\u00fc\u015f \u2014 kazan\u0131rsan ya\u011fmalanan\u0131 + bonus geri al\u0131rs\u0131n (ordun kullan\u0131l\u0131r, kay\u0131p verebilir). Kalan s\u00fcre: '+tm((m.e-now)/1000);const b=$('misBtn');if(b)b.onclick=misilleme;}
function tahminEt(B,def){const A={};for(const k in U){const n=S.ar[k]||0;if(n>0)A[k]=n}if(tot(A)<1)return 'ordun yok';const BB={};for(const k in (B||{}))if(U[k]&&B[k]>0)BB[k]=B[k];if(tot(BB)<1)return 'rakip zay\u0131f';const oA=mA,oB=mB,oHA=hA,oHB=hB;const cm=(1+.005*Math.min(kkTacKaz(),60))*(1+.01*S.sk.war)*(1+.01*(S.rel||0))*(1+wonV('zafer'))*(1+crB('savas'))*komMul();mA=(1+kkEgitBon(S.lv.tatk))*(1+vb())*cm;hA=(1+kkEgitBon(S.lv.tdef))*(1+vb())*cm;mB=hB=def;const lg={},fr=fight(Object.assign({},A),Object.assign({},BB),lg),a=fr[0],b=fr[1];mA=oA;mB=oB;hA=oHA;hB=oHB;const sa=tot(a),sb=tot(b),win=sb<.5&&sa>=.5;if(win){const keep=sa/tot(A);return keep>.65?'kolay kazan\u0131rs\u0131n':'kazan\u0131rs\u0131n';}return sb<tot(BB)*.35?'\u00e7ok zorlu':'kaybedersin';}
function defend(E,auto){return kkSavun(E,auto)}
function defend0(E,auto){
 const A={};for(const k in U){const n=S.ar[k]||0;if(n>0)A[k]=n}
 const tv=Math.min(.4,(S.lv.tower||0)*0.05),E2={};for(const k in E)E2[k]=E[k]*(1-tv);
 const cm=(1+.005*Math.min(kkTacKaz(),60))*(1+.01*S.sk.war)*(1+.01*(S.rel||0))*(1+wonV('zafer'))*(1+crB('savas'))*komMul();
 mA=(1+kkEgitBon(S.lv.tatk))*(1+vb())*cm;hA=(1+kkEgitBon(S.lv.tdef))*(1+vb())*cm*(1+(S.lv.wall||0)*0.12)*(1+wonV('kale'));
 const w=raidThreat();mB=hB=(1+.02*(w-1));
 const lg={},fr=fight(Object.assign({},A),Object.assign({},E2),lg),a=fr[0],b=fr[1],win=tot(b)<.5;
 const A1={},lost=[];let dd=0;for(const k in U){const n=A[k]||0,m=n?(a[k]>=.5?Math.round(a[k]):0):0;if(n>m){const ls=n-m,wd=revirAl(k, Math.floor(ls*woundFrac()));dd+=ls-wd;if(wd>0){if(!S.revir)S.revir={};S.revir[k]=(S.revir[k]||0)+wd}lost.push(ls+' '+U[k].n+(wd>0?' ('+wd+' yaralı)':''))}S.ar[k]=(S.ar[k]||0)-n+m;if(n)A1[k]=m}
 const E1={};let esurv=0;for(const k in E){E1[k]=b[k]>=.5?Math.round(b[k]):0;esurv+=E1[k]}
 S.st.dead+=dd;S.val+=dd;S.st.kill+=Math.max(0,tot(E)-esurv);
 let t,plunder=null,gg=0;
 if(win){gg=typeof kkOdul==='function'?kkOdul('g',6+w*3,3):Math.round(6+w*3);S.g+=gg;S.st.g+=gg;S.st.rd=(S.st.rd||0)+1;t='Baskın püskürtüldü! +'+fmt(gg)+' altın'+(lost.length?'. Kayıp: '+lost.join(', '):'')}
 else{const pct=Math.max(5,25-(S.lv.wall||0)*4)/100*(typeof iseBonus==='function'?1-iseBonus('mahzen'):1),st=[],pl={};['w','s','g'].forEach(r=>{const amt=Math.floor((S[r]||0)*pct);if(amt>0){S[r]-=amt;pl[r]=amt;st.push(fmt(amt)+' '+({w:'odun',s:'taş',g:'altın'}[r]))}});S.st.rl=(S.st.rl||0)+1;plunder=st;S.misilleme={nm:raidName(),w:w,pl:pl,plt:(st.join(', ')||'yok'),force:Object.assign({},E),e:Date.now()+1800000};t='Köy yağmalandı! Kaybettiğin: '+(st.join(', ')||'yok')+(lost.length?'. Asker kaybı: '+lost.join(', '):'')+'. Peşlerine düş: Savaş sekmesinde Misilleme yap.'}
 S.draidRep={id:Date.now(),w:w,nm:raidName(),win:win,A0:A,E0:E,A1:A1,E1:E1,rounds:lg.rounds,mx:lg.mx,loot:win?[0,0,0,gg]:null,def:true,plunder:plunder};
 S.lr2=t;S.draid=null;S.raidT=Date.now()+raidInterval();
 if(!auto){toast(win?'Baskın püskürtüldü!':'Köy yağmalandı!');if(typeof sfx==='function')sfx(win?'win':'lose');save();render()}
 return win}
function raidTick(){const now=Date.now();
 if(!raidActive()){S.raidT=now+raidInterval();return}
 if(!S.raidT){S.raidT=now+raidInterval();return}
 if(S.draid){if(now>=S.draid.dl)defend(S.draid.E,false);return}
 if(S.kalkan&&S.kalkan>now){if(S.raidT<S.kalkan)S.raidT=S.kalkan;return}
 if(now>=S.raidT){S.raidT=now;const warn=60000+(S.lv.tower||0)*15000;S.draid={E:raidForce(),dl:now+warn,id:now}}}
function renderRaidAlert(){const el=$('draidc');if(!el)return;const R=S.draid;el.classList.toggle('hide',!R);if(!R){lastRaid=0;return}
 const E=R.E,now=Date.now(),rem=Math.max(0,(R.dl-now)/1000);
 if(lastRaid!==R.id){el.innerHTML='<div class="top"><h3>'+kartIk('baskin','⚔️')+' Baskın geliyor!</h3><span class="lv" id="draidr"></span></div><p class="eff" id="draide"></p><div class="foot"><span class="eff" id="draidd"></span><span class="btns" style="gap:6px;flex:none"><button class="sm g" id="draids">'+kkL('Sığın','Shelter')+'</button><button id="draidb">Şimdi savun</button></span></div>';lastRaid=R.id;$('draidb').onclick=()=>{if(S.draid)defend(S.draid.E,false)};$('draids').onclick=()=>{if(S.draid)kkSigin(false)}}
 $('draidr').textContent=tm(rem);
 $('draide').textContent='Düşman: '+Object.entries(E).map(([k,n])=>Math.round(n)+' '+U[k].n).join(', ')+'. Ordun ve surların köyü savunacak.';
 $('draidd').textContent='Hazırlan: asker eğit, surları yükselt. Süre bitince otomatik savunulur.';}
function renderDefense(){const el=$('defi');if(!el)return;const P=Object.keys(U).reduce((a,k)=>a+(S.ar[k]||0),0);
 const wallB=Math.round((S.lv.wall||0)*12),towerB=Math.round(Math.min(.4,(S.lv.tower||0)*0.05)*100),plun=Math.max(5,25-(S.lv.wall||0)*4);
 const nx=raidActive()?(S.raidT?Math.max(0,(S.raidT-Date.now())/1000):0):null;
 {const _h=kkL('Garnizon: <b>'+fmt(P)+'</b> asker. Surlar savunanların canını <b>%'+wallB+'</b> artırır; kaybedersen kaynaklarının <b>%'+plun+'</b> kadarı yağmalanır. Gözcü kulesi gelen düşmanı <b>%'+towerB+'</b> azaltır ve daha erken uyarır.','Garrison: <b>'+fmt(P)+'</b> soldiers. Walls raise defenders\' HP by <b>'+wallB+'%</b>; if you lose, <b>'+plun+'%</b> of your resources are plundered. The watchtower cuts the incoming enemy by <b>'+towerB+'%</b> and warns you earlier.')+(nx!=null?'<br>'+kkL('Sonraki baskın: ','Next raid: ')+(nx>0?'~'+tm(nx):kkL('yakında','soon')):'<br>'+kkL('Bir kışla kurup asker eğitince baskınlar başlar.','Raids begin once you build a barracks and train soldiers.'))+(S.lr2?'<br>'+kkL('Son: ','Last: ')+kkEsc(kkT(S.lr2)):'');if(el._h!==_h){el._h=_h;el.innerHTML=_h;}}
 const dr=$('drep');if(dr){if(S.draidRep){dr.classList.remove('hide');if(dr.dataset.k!==String(S.draidRep.id)){dr.dataset.k=String(S.draidRep.id);dr.innerHTML=(S.draidRep.plunder&&S.draidRep.plunder.length?'<p class="eff" style="color:var(--lack);font-weight:700;margin:0 0 6px">Yağma: '+S.draidRep.plunder.join(', ')+'</p>':'')+repHTML(S.draidRep)}}else dr.classList.add('hide')}}
function woundFrac(){return Math.min(.9,Math.min(.5,.12+(S.lv.revir||0)*.06)+kkWoundAdd()+(typeof kahYarali==='function'?kahYarali(window._kahAktif):0))}
// iyileşme süreyle olur: her yaralı, eğitim süresinin %75'i kadar sürede iyileşir; Revir'in her seviyesi hızı +%25 artırır.
// Yaralılar sırayla iyileşir (piyade → mızrakçı → okçu → süvari → katapult). Oyun kapalıyken geçen süre de sayılır.
// Hızlandırma: Şifa iksiri (hepsi anında) ya da altın (10 dakika ya da tamamı).
const REV_SIRA=['inf','spear','arch','cav','cat'];
/* 17.315: Revir yatak kapasitesi (RoK gibi). Kışla sınırı eğrisinin 4 katı, Revir seviyesine göre: Sv0 400, Sv1 1.000, Sv10 6.400, Sv20 12.400, sonra ×1,10/sv. Dolunca düşen asker ölür. */
const REV_KAP_X=4;
function revirKap(L){L=L||S.lv;const l=Math.max(0,L.revir||0),ta=(typeof KY!=='undefined'?KY.askTaban:10),sv=(typeof KY!=='undefined'?KY.askSv:15),y=(typeof KK_YUM_ASK!=='undefined'?KK_YUM_ASK:20),kt=(typeof KY_ASK_KAT!=='undefined'?KY_ASK_KAT:1.1),t=(ta+sv*Math.min(l,y))*(typeof KK_OLC!=='undefined'?KK_OLC:1);return Math.round((typeof iseCarp==='function'?iseCarp('revir'):1)*REV_KAP_X*(l>y?t*Math.pow(kt,l-y):t))}
try{if(typeof fight==='function'&&!fight._revT){const _f=fight;fight=function(){window._revTasB=0;return _f.apply(this,arguments)};fight._revT=1}}catch(e){}
function revirBos(){return Math.max(0,revirKap()-revirToplam())}
/* yaralı adayı w: revire sığanı döndürür (çağıran ekler), sığmayan ölür ve sayılır */
function revirAl(k,w){w=Math.max(0,Math.floor(w||0));if(!w)return 0;const g=Math.min(w,revirBos()),o=w-g;if(o>0){window._revTas=(window._revTas||0)+o;window._revTasB=(window._revTasB||0)+o;try{const d=new Date().toDateString();if(!S.revT||S.revT.d!==d)S.revT={d:d,n:0};S.revT.n+=o}catch(e){}}return g}
function revirHiz(){return (1+.25*(S.lv.revir||0))*(1+.05*kkLin(S.lv.rCerrah||0))}
function revirSn(k){let u=8;try{u=utime(k)}catch(e){u=(U[k]||{}).t||8}return Math.max(.1,u*.75)/revirHiz()}/* 17.293: asker ×10, süre ÷10 */
function revirToplam(){let n=0;for(const k in (S.revir||{}))n+=Math.floor(S.revir[k]||0);return n}
function revirKalanSn(){let t=0;for(const k in (S.revir||{})){const n=Math.floor(S.revir[k]||0);if(n>0)t+=n*revirSn(k)}return Math.max(0,t-(S.revP||0))}
function revirSay(n){const d=new Date().toDateString();if(!S.revG||S.revG.d!==d)S.revG={d:d,n:0};S.revG.n+=n}
// sn saniyelik iyileşme işle; iyileşen sayısını döndürür
function revirIsle(sn){if(!S.revir)return 0;let b=(S.revP||0)+sn,n=0;const say={};
 for(const k of REV_SIRA.concat(Object.keys(S.revir).filter(x=>REV_SIRA.indexOf(x)<0))){let w=Math.floor(S.revir[k]||0);if(w<1){delete S.revir[k];continue}const c=revirSn(k),h=Math.min(w,Math.floor(b/c));if(h>0){S.revir[k]=w-h;S.ar[k]=(S.ar[k]||0)+h;b-=h*c;n+=h;say[k]=h}if((S.revir[k]||0)<1)delete S.revir[k];else break}
 S.revP=revirToplam()?b:0;if(n){revirSay(n);window._revBirikim=(window._revBirikim||0)+n;/* her iyileşmede ses/bildirim yerine: revir boşalınca tek bildirim */if(!revirToplam()&&typeof bitti!=='undefined'&&bitti){bitti.push(kkL('Revir boşaldı: ','Infirmary empty: ')+fmt(window._revBirikim)+kkL(' asker iyileşti',' soldiers healed'));window._revBirikim=0}}return n}
function healTick(){const now=Date.now(),sn=S.healT?Math.max(0,Math.min(7*864e2*10,(now-S.healT)/1000)):0;S.healT=now;if(!revirToplam()){S.revP=0;return}if(revirIsle(sn))save()}
function revirAltinDk(){return Math.max(5,typeof kkOdul==='function'?kkOdul('g',5,1.5):5)} // 1 dakikalık hızlandırmanın altın bedeli
function revirHizlandir(dk){const kal=revirKalanSn();if(kal<=0)return;const sn=dk?Math.min(kal,dk*60):kal,bed=Math.ceil(sn/60*revirAltinDk());if((S.g||0)<bed)return toast(kkL('Altın yetmiyor','Not enough gold'));S.g-=bed;const n=revirIsle(sn+.01);if(typeof sfx==='function')sfx('coin');toast('🩹 '+(n?fmt(n)+kkL(' asker iyileşti',' soldiers healed'):kkL('İyileşme hızlandı','Healing sped up'))+' · −'+fmt(bed)+kkL(' altın',' gold'));save();render()}
function revirSureYaz(sn){sn=Math.ceil(sn);if(sn<60)return sn+kkL(' sn',' s');const m=Math.ceil(sn/60);if(m<60)return m+kkL(' dk',' min');const h=Math.floor(m/60),r=m%60;if(h<48)return h+kkL(' sa',' h')+(r?' '+r+kkL(' dk',' min'):'');return Math.floor(h/24)+kkL(' gün',' d')+' '+(h%24)+kkL(' sa',' h')}
(function(){const st=document.createElement('style');st.textContent='#revv .revl{display:flex;flex-wrap:wrap;gap:6px 14px;margin:4px 0 6px;font-size:14px}#revv .revl b{color:var(--acc2,var(--acc))}#revv .revb{height:8px;border-radius:5px;background:var(--line);overflow:hidden;margin:6px 0 4px}#revv .revb i{display:block;height:100%;background:#4caf7a;transition:width .5s}#revv .revs{display:flex;justify-content:space-between;font-size:12.5px;color:var(--mute)}#revv .btns{flex-wrap:wrap;justify-content:flex-end}#revv .revk{display:flex;justify-content:space-between;gap:8px;font-size:13.5px;margin:4px 0 0}#revv .revk.dol span:last-child{color:#e05a4f;font-weight:700}#revv .revkb{height:6px;margin:3px 0 2px}#revv .revkb i{background:#5b8fd6}#revv .revk.dol+.revkb i{background:#e05a4f}';document.head.appendChild(st)})();
function revirRender(){
 let el=$('revv');const n=revirToplam(),L=S.lv,kart=$('c-revir'),acik=kart&&!kart.classList.contains('kilit')&&(L.revir||0)>0;
 if(!n&&!acik){if(el)el.classList.add('hide');return}
 if(!el){el=document.createElement('article');el.className='card';el.id='revv';el.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.rv==='dk10')revirHizlandir(10);else if(b.dataset.rv==='hepsi')revirHizlandir(0);else if(b.dataset.rv==='sifa'&&typeof cantaKullan==='function')cantaKullan('sifa')})}
 if(acik){if(el.previousElementSibling!==kart)kart.after(el)}else{const a=$('army');if(a&&el.nextElementSibling!==a)a.before(el)}
 el.classList.remove('hide');
 const kur=Math.round(Math.min(.9,Math.min(.5,.12+(L.revir||0)*.06)+(typeof kkWoundAdd==='function'?kkWoundAdd():0))*100),hz=revirHiz(),bug=S.revG&&S.revG.d===new Date().toDateString()?S.revG.n:0;
 let h='<div class="top"><h3>'+kartIk('revir','🩹')+' '+kkL('Revir','Infirmary')+'</h3><span class="lv">'+(n?fmt(n)+kkL(' yaralı',' wounded'):kkL('boş','empty'))+'</span></div>';
 {const kp=revirKap(),dol=n>=kp,yz=kp?Math.min(100,n/kp*100):100,tg=S.revT&&S.revT.d===new Date().toDateString()?S.revT.n:0,kp2=revirKap(Object.assign({},L,{revir:(L.revir||0)+1}));
  h+='<div class="revk'+(dol?' dol':'')+'"><span>🛏️ '+kkL('Yatak','Beds')+' <b>'+fmt(n)+' / '+fmt(kp)+'</b></span><span>'+(dol?kkL('dolu','full'):fmt(kp-n)+kkL(' boş',' free'))+'</span></div><div class="revb revkb"><i style="width:'+yz.toFixed(0)+'%"></i></div>';
  h+='<p class="eff"><small>'+(dol?'<b class="lack">'+kkL('Revir dolu: yeni düşen askerler ölür. ','Infirmary full: newly fallen soldiers die. ')+'</b>':kkL('Yataklar doluyken düşenler yaralanmaz, ölür. ','Soldiers who fall while the beds are full die. '))+kkL('Sv '+((L.revir||0)+1)+': '+fmt(kp2)+' yatak.','Lv '+((L.revir||0)+1)+': '+fmt(kp2)+' beds.')+(tg?' '+kkL('Bugün revir dolu olduğu için ölen: ','Died today because it was full: ')+'<b>'+fmt(tg)+'</b>':'')+'</small></p>'}
 if(n){
  const ilk=REV_SIRA.concat(Object.keys(S.revir)).find(k=>(S.revir[k]||0)>=1),c=ilk?revirSn(ilk):1,pr=Math.min(100,(S.revP||0)/c*100),kal=revirKalanSn(),sf=(S.canta&&S.canta.sifa)||0,ad=revirAltinDk(),b10=Math.ceil(Math.min(kal,600)/60*ad),bH=Math.ceil(kal/60*ad);
  h+='<div class="revl">'+REV_SIRA.concat(Object.keys(S.revir).filter(x=>REV_SIRA.indexOf(x)<0)).filter(k=>U[k]&&(S.revir[k]||0)>=1).map(k=>'<span>'+kkT(U[k].n)+' <b>'+fmt(Math.floor(S.revir[k]))+'</b></span>').join('')+'</div>';
  h+='<div class="revb"><i style="width:'+pr.toFixed(0)+'%"></i></div><div class="revs"><span>'+kkL('Sıradaki: ','Next: ')+(ilk?kkT(U[ilk].n):'')+' · '+revirSureYaz(Math.max(0,c-(S.revP||0)))+'</span><span>'+kkL('Hepsi: ','All: ')+revirSureYaz(kal)+'</span></div>';
  h+='<p class="eff">'+kkL('Yaralılar sırayla iyileşip orduya döner, oyun kapalıyken de. Revir Sv '+(L.revir||0)+': hız ×'+hz.toFixed(2).replace('.',',')+' (her seviye +%25).','The wounded heal one by one and rejoin the army, even while the game is closed. Infirmary Lv '+(L.revir||0)+': speed ×'+hz.toFixed(2)+' (+25% per level).')+'</p>';
  h+='<div class="foot"><span class="btns">'+(sf?'<button class="sm g" data-rv="sifa" title="'+kkL('Hepsi anında iyileşir','All heal at once')+'">🧪 '+kkL('Şifa iksiri','Healing potion')+' ('+sf+')</button>':'')+(kal>600?'<button class="sm g" data-rv="dk10"'+((S.g||0)>=b10?'':' disabled')+'>⏩ 10 '+kkL('dk','min')+' · <i class="ic g"></i> '+fmt(b10)+'</button>':'')+'<button class="sm" data-rv="hepsi"'+((S.g||0)>=bH?'':' disabled')+'>⏩ '+kkL('Bitir','Finish')+' · <i class="ic g"></i> '+fmt(bH)+'</button></span></div>'}
 else h+='<p class="eff">'+kkL('Revir boş. Savaşta düşen askerlerin %'+kur+'’i ölmez, yaralı olarak buraya gelir ve zamanla iyileşip orduya döner. Revir’i yükselttikçe daha çok asker kurtulur ve iyileşme hızlanır (her seviye +%25).','The infirmary is empty. '+kur+'% of soldiers who fall in battle come here wounded instead of dying and rejoin the army over time. Upgrading the Infirmary saves more and heals faster (+25% per level).')+(bug?' <b>'+kkL('Bugün iyileşen: ','Healed today: ')+fmt(bug)+'</b>':'')+'</p>';
 if(el._h!==h){el._h=h;el.innerHTML=h}}
function renderTaktik(){try{revirRender()}catch(e){console.error('revir',e)}const el=$('taktv');if(!el)return;if(typeof TAKT==='undefined')return;
 if(!el.dataset.b){el.dataset.b='1';el.innerHTML=TAKT.map(t=>'<button class="sm g" data-tk="'+t[0]+'">'+t[1]+'</button>').join('');el.addEventListener('click',e=>{const b=e.target.closest('button[data-tk]');if(!b)return;S.taktik=b.dataset.tk;if(typeof sfx==='function')sfx('tap');save();renderTaktik()})}
 [...el.children].forEach(b=>b.classList.toggle('g',b.dataset.tk!==(S.taktik||'dengeli')));
 const cur=TAKT.find(t=>t[0]===(S.taktik||'dengeli'))||TAKT[0],woundN=S.revir?Object.values(S.revir).reduce((a,v)=>a+v,0):0;
 const ti=$('taki');if(ti)ti.innerHTML='Saldırı ve savunmada ordun önce seçtiğin düşman türüne yüklenir (odaklı ateş). Seçili: <b>'+cur[1]+'</b>.'+(woundN>0?'<br>🩹 Revir: <b>'+Math.round(woundN)+'</b> yaralı iyileşiyor (oynarken toparlanır).':'')}
