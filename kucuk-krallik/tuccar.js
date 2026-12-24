/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Tüccar ve ekonomi: takas, keşif seferleri, hazine, harikalar, kervan, pazar, günlük çark ve nüfus.
   Ana oyun betiğinden ayrıldı; ana betikten ÖNCE yüklenir ve yalnızca tanımlar içerir. */

/* 17.261: kaynak üretimi katlandığı için kaynaktan altına (takas + kervan) günde en çok KK_TAKAS_ALTIN altın alınır; altından kaynağa sınırsız */
const KK_TAKAS_ALTIN=2500;
// 17.363: Ticaret şehrinin Borsa'sı günlük sınırı artırır (en çok +%15)
function kkTakasAltinSinir(){return Math.round(KK_TAKAS_ALTIN*(typeof iseCarp==='function'?iseCarp('takas'):1))}
function kkTakasAltin(){const d=dayNo();if(!S.tkg||S.tkg.d!==d)S.tkg={d:d,g:0};return S.tkg}
function kkTakasAltinKalan(){return Math.max(0,kkTakasAltinSinir()-kkTakasAltin().g)}
function kkTakasAltinYaz(n){kkTakasAltin().g+=Math.max(0,n||0)}
function tcalc(){const l=S.lv.trader,rate=l<1?0:trate(l),give0=Math.floor(S[tG]*tP),q=VAL[tG]*mkt(tG)/(VAL[tR]*mkt(tR))*rate;let get=Math.floor(give0*q),give=give0;const sp=tR==='g'?kkTakasAltinKalan():Math.floor(cap(S.lv)-S[tR]);if(get>sp){get=Math.max(0,sp);give=q?Math.ceil(get/q):0}return{give,get,rate}}
// Altından kaynağa kur sabit, üretim ise katlanır: geç oyunda binlerce altın bir saniyelik üretim bile etmez.
// Alınacak miktar 1 dakikalık üretimden azsa kaç saniyelik üretim olduğunu verir; değilse null
function kkTakasAz(c){if(tG!=='g'||tR==='g'||c.get<1)return null;let p=0;try{p=prod(S.lv)[tR]||0}catch(e){}const sn=p>0?c.get/p:Infinity;return sn<60?sn:null}
let _tkOnay={k:'',t:0};
function kkTakasOnayli(){return _tkOnay.k===tG+tR+tP&&Date.now()-_tkOnay.t<6000}
// az değerli takasta ilk dokunuş sorar, 6 sn içindeki ikinci dokunuş yapar
function kkTakasSor(c){if(kkTakasAz(c)==null||kkTakasOnayli()){_tkOnay.t=0;return false}_tkOnay={k:tG+tR+tP,t:Date.now()};renderTrade();setTimeout(renderTrade,6100);return true}
function renderTrade(){
 const c=tcalc(),ok=S.lv.trader>=1;
 $('tl').textContent=ok?`Takas oranı %${Math.round(c.rate*100)} (Tüccar Sv ${S.lv.trader})`:'Önce Binalar sekmesinden Tüccar inşa et (Kasaba aşaması).';
 [['tgv',tG],['trv',tR]].forEach(([id,cur])=>$(id).querySelectorAll('button').forEach(b=>b.classList.toggle('g',b.dataset.r!==cur)));
 $('tpv').querySelectorAll('button').forEach(b=>b.classList.toggle('g',+b.dataset.p!==tP));
 {const r=$('tps'),v=Math.round(tP*100);if(r&&+r.value!==v&&document.activeElement!==r)r.value=v;const l=$('tpsv');if(l)l.textContent='%'+v;}
 $('tpr').textContent=tG===tR?'Aynı kaynağı seçtin.':`${c.give} ${RN[tG]} → ${c.get} ${RN[tR]}`+(tR==='g'?' · bugün alınabilecek altın: '+fmt(kkTakasAltinKalan())+' / '+fmt(kkTakasAltinSinir()):'');
 const az=ok&&tG!==tR?kkTakasAz(c):null;
 if(az!=null){const d=document.createElement('span');d.className='lack';d.style.display='block';d.textContent=kkL('Bu kadarını '+(az<1?'1 saniyeden kısa sürede':Math.ceil(az)+' saniyede')+' zaten üretiyorsun; altınını harcamaya değmez.','You already produce this much in '+(az<1?'under a second':Math.ceil(az)+' seconds')+'; not worth your gold.');$('tpr').appendChild(d)}
 {const t=az!=null&&kkTakasOnayli()?kkL('Emin misin? ','Sure? ')+fmt(c.give)+kkL(' altın gidecek',' gold will be spent'):kkL('Takas et','Trade');if($('tbt').textContent!==t)$('tbt').textContent=t}
 $('tbt').disabled=!ok||tG===tR||c.give<1||c.get<1
}
function sendEx(i){const r=RU[i],q=Math.min(Q3.x,Math.floor((S.ar.sc||0)/r.need));if(q<1||S.ex.some(x=>x.r===i))return;S.ar.sc-=q*r.need;S.ex.push({r:i,n:q*r.need,q,e:Date.now()+r.t*1000});save();render()}
function renderScout(){
 const st=stg(S.lv),h=need(),now=Date.now(),n=S.ar.sc||0,q=S.tr.sc,cc=SC.c;
 $('scout').classList.toggle('hide',st<2);if(st<2)return;paintChips('am-t',Q3.t);paintChips('am-x',Q3.x);
 $('scn').textContent=n+(q?' (+'+q.n+')':'')+(S.ex.length?' · yolda '+S.ex.reduce((s,x)=>s+x.n,0):'');
 $('scc').innerHTML=['w','f'].map(r=>`<span class="${S[r]>=cc[r]*Q3.t?'':'lack'}"><i class="ic ${r}"></i>${fmt(cc[r]*Q3.t)}</span>`).join('');
 $('scl').querySelectorAll('button[data-u]').forEach(b=>{const m=Q3.t;b.textContent='Eğit ×'+m;b.disabled=h.f||h.a||S.w<cc.w*m||S.f<cc.f*m});
 $('scp').classList.toggle('off',!q);if(q)$('scg').style.width=Math.max(0,100-(q.e-now)/1000/utime('sc')*100)+'%';
 {const sb=$('scs');sb.hidden=!q;if(q){const rem=(q.e-now)/1000+(q.n-1)*utime('sc'),t2=egDugmeYaz('sc');if(sb.textContent!==t2)sb.textContent=t2;sb.disabled=!egSay()}}
 RU.forEach((r,i)=>{const x=S.ex.find(y=>y.r===i),b=$('rb'+i);
  const qq=Math.min(Q3.x,Math.floor(n/r.need)),qe=Math.max(qq,1),dim=1/(1+.03*(qe-1)),eg=Math.round(qe*dim*r.ok*(r.g[0]+r.g[1])/2*(1+r.tr*2)*(1+.1*kkLin(S.lv.rgold))*sm('exp')),el=((1-r.ok)*qe*Math.max(1,Math.floor(r.need/2))).toFixed(1);
  $('rl'+i).textContent=x?'Yolda: '+(x.q||1)+' ekip':`Tahmini: ~${fmt(eg)} altın, ~${el} keşifçi kaybı`+(S.rl[i]?' · Son: '+S.rl[i]:'');
  const sbx=$('rs'+i);sbx.hidden=true; /* 15.29: keşif seferi süresinde biter, hızlandırılmaz */$('rp'+i).classList.toggle('off',!x);
  if(x){$('rq'+i).style.width=Math.max(0,100-(x.e-now)/1000/r.t*100)+'%';b.textContent=tm((x.e-now)/1000);b.disabled=true}
  else{b.textContent=qq<1?'Keşifçi yetersiz':`Gönder ×${qq} (${qq*r.need})`;b.disabled=qq<1}})
}
function speedEx(i){return; /* 15.29: keşif seferi hızlandırılmaz */
const x=S.ex.find(y=>y.r===i);if(!x)return;const c=spCost((x.e-Date.now())/1000);if(S.g<c)return;S.g-=c;S.st.gs=(S.st.gs||0)+c;x.e=Date.now()-1;resolveEx();save();render()}
function resolveEx(){
 const now=Date.now();
 S.ex=S.ex.filter(x=>{if(x.e>now)return true;const r=RU[x.r],q=x.q||1,dim=1/(1+.03*(q-1));let g=0,ok=0,bad=0,tr=0;
  for(let j=0;j<q;j++){if(Math.random()<r.ok){let v=r.g[0]+Math.floor(Math.random()*(r.g[1]-r.g[0]+1));if(Math.random()<r.tr){v*=3;tr++}g+=v;ok++}else bad++}
  g=Math.round(g*dim*(1+.1*kkLin(S.lv.rgold))*sm('exp'));const lost=bad*Math.max(1,Math.floor(r.need/2));
  S.g+=g;S.st.g+=g;S.xc=(S.xc||0)+ok;S.st.xf+=bad;S.st.dead+=lost;S.val+=lost*(typeof KK_OLC!=='undefined'?KK_OLC:1);S.ar.sc=(S.ar.sc||0)+x.n-lost;
  const t=`${r.n}: +${fmt(g)} altın (${ok} başarılı, ${bad} başarısız ekip${tr?', '+tr+' hazine':''})${lost?', '+lost+' keşifçi kayıp':''}`;
  S.rl[x.r]=t;pend.push(t);return false});
}
function renderBank(){const el=$('bnk');if(!el)return;S.bank=S.bank||{g:0};
 el.innerHTML=kkL('Hazinedeki altın: <b>'+fmt(S.bank.g)+'</b>. Cebindeki: '+fmt(S.g)+' altın. Hazinedeki altın savaşta, yağmada ve olaylarda güvendedir (faiz yoktur).','Gold in the treasury: <b>'+fmt(S.bank.g)+'</b>. In your pocket: '+fmt(S.g)+' gold. Treasury gold is safe from battles, raids and events (it earns no interest).');}
/* Harikalar: her biri bir çağda açılır, en çok Sv 10. Aynı anda tek harika inşa edilir; süre Sv 1 için 1 gün, her seviye ×1,35. */
function wonCag(W){return W[4]||3}
// 17.8: bedel üretime bağlı (en ucuz harika Sv1 = 10 dk odun üretimi); odun/taş/demir deponun %90'ını geçmez
function wonX(){let p=0;try{p=prod(S.lv).w||0}catch(e){}return Math.max(1,p*600/4000)}
function wcost(c,L,W){const m=Math.pow(1.5,L)*Math.pow(2,Math.max(0,wonCag(W||[])-3))*wonX(),o={};let tv=Infinity;try{tv=Math.floor(cap(S.lv)*.9)}catch(e){}const mg=Math.pow(1.5,L)*Math.pow(2,Math.max(0,wonCag(W||[])-3));['w','s','g','i'].forEach(r=>{if(c[r])o[r]=Math.round(r==='g'?c[r]*mg:Math.min(tv,c[r]*m))});/* 17.261: altın üretime bağlı değil */return o}
function wonSure(L){return Math.round(86400*Math.pow(1.35,L))}
function wonAd(W){return kkL(W[1],W[6]||W[1])}
function wonTick(){const q=S.wonQ;if(!q||!q.k)return;if(Date.now()<q.e)return;S.won=S.won||{};S.won[q.k]=Math.max(S.won[q.k]||0,q.L);const W=WON.find(x=>x[0]===q.k);S.wonQ=null;const m='🏛️ '+(W?wonAd(W):q.k)+kkL(' tamamlandı: Sv ',' completed: Lv ')+q.L;try{kkOlay(m)}catch(e){}try{toast(m);sfx('win')}catch(e){}save();}
function wonBasla(k){const W=WON.find(x=>x[0]===k);if(!W)return;if(stg(S.lv)<wonCag(W))return;if(S.wonQ&&S.wonQ.k)return toast(kkL('Aynı anda tek harika inşa edilir','Only one wonder can be built at a time'));
 const L=S.won[k]||0;if(L>=WMAX)return;const c=wcost(W[3],L,W);if(!((S.w>=(c.w||0))&&(S.s>=(c.s||0))&&(S.g>=(c.g||0))&&(S.i>=(c.i||0))))return toast(kkL('Kaynak yetmiyor','Not enough resources'));
 S.w-=c.w||0;S.s-=c.s||0;S.g-=c.g||0;S.i-=c.i||0;const t=wonSure(L);S.wonQ={k:k,L:L+1,t0:Date.now(),e:Date.now()+t*1000};sfx('tap');toast('🏗️ '+wonAd(W)+kkL(' Sv '+(L+1)+' inşaatı başladı · ',' Lv '+(L+1)+' construction started · ')+tm(t));save();render();}
function renderWonders(){const el=$('won');if(!el||typeof WON==='undefined'||!WON)return;S.won=S.won||{};wonTick();const st=stg(S.lv),q=S.wonQ&&S.wonQ.k?S.wonQ:null,now=Date.now();
 if(!el.dataset.b){el.dataset.b='1';el.addEventListener('click',e=>{const b=e.target.closest('button[data-won]');if(!b||b.disabled)return;wonBasla(b.dataset.won);})}
 const h=WON.map(function(W){const k=W[0],nm=wonAd(W),ef=kkL(W[2],W[5]||W[2]),L=S.won[k]||0,cg=wonCag(W),lock=st<cg,mx=L>=WMAX,c=wcost(W[3],L,W),yeter=(S.w>=(c.w||0))&&(S.s>=(c.s||0))&&(S.g>=(c.g||0))&&(S.i>=(c.i||0)),bu=q&&q.k===k;
  const cost=['w','s','g','i'].filter(r=>c[r]).map(r=>'<span class="'+((S[r]||0)>=c[r]?'':'lack')+'"><i class="ic '+r+'"></i>'+fmt(c[r])+'</span>').join('');
  const cagAd=typeof SN!=='undefined'?SN[cg-1]:'';
  const ilerle=bu?'<div class="bar" style="margin:6px 0 2px"><i data-woni></i></div><small style="color:var(--mute)">'+kkL('Sv '+q.L+' inşa ediliyor · kalan ','Building Lv '+q.L+' · left ')+'<span data-wonk></span></small>':'';
  const btn=mx?kkL('Maks','Max'):bu?kkL('İnşa ediliyor','Building'):(L>0?kkL('Yükselt','Upgrade'):kkL('İnşa et','Build'))+' · '+tm(wonSure(L));
  return '<article class="card bres wonk'+(lock?' kapali':'')+'"><img class="bimg" src="kucuk-krallik/ikon/won-'+k+'.webp" alt="" decoding="async"><div class="top"><h3>'+nm+'</h3><span class="lv">'+(L>0?kkL('Sv ','Lv ')+L+'/'+WMAX:lock?'🔒 '+kkL(cagAd+(/Çağ$/.test(cagAd)?'’da':' çağında')+' açılır','Opens in the '+kkT(cagAd)+(/Age$|Çağ$/.test(cagAd)?'':' age')):'')+'</span></div><p class="eff">'+ef+(L>0?' · <b>'+kkL('şu an ','now ')+(k==='tapinak'?'+'+fmt(wonV('tapinak'))+kkL(' nüfus',' pop'):'+%'+String(Math.round(wonV(k)*1000)/10).replace('.',kkL(',','.')))+'</b>':'')+'</p>'+ilerle+'<div class="foot"><span class="cost">'+(mx||bu||lock?'':cost)+'</span><button data-won="'+k+'"'+((lock||mx||!yeter||!!q)?' disabled':'')+(lock?' data-kilit="'+kkEsc(kkL(cagAd+(/Çağ$/.test(cagAd)?'’da':' çağında')+' açılır','Opens in the '+kkT(cagAd)+(/Age$|Çağ$/.test(cagAd)?'':' age')))+'"':(!mx&&!bu&&q)?' data-kilit="'+kkEsc(kkL('Aynı anda tek harika inşa edilir','Only one wonder can be built at a time'))+'"':(!mx&&!bu&&!yeter)?' data-kilit="'+kkEsc(kkL('Kaynak yetmiyor','Not enough resources'))+'"':'')+'>'+(lock?'🔒 ':'')+btn+'</button></div></article>';});
 // 17.345: yalnız değişen kart yenilenir ve resmi yerinde kalır; süren inşaatın çubuğu ile kalan süresi ayrı yazılır (önce her saniye bütün liste yeniden kuruluyor, kartlar titriyordu)
 const eski=el._h;if(!eski||eski.length!==h.length||el.children.length!==h.length)el.innerHTML=h.join('');
 else h.forEach(function(x,i){if(x===eski[i])return;const kart=el.children[i],im=kart.querySelector('.bimg'),t=document.createElement('template');t.innerHTML=x;const yeni=t.content.firstElementChild;kart.className=yeni.className;while(im.nextSibling)im.nextSibling.remove();while(yeni.children[1])kart.appendChild(yeni.children[1]);});
 el._h=h;
 if(q){const c=el.querySelector('[data-woni]'),s=el.querySelector('[data-wonk]'),kal=tm(Math.max(0,Math.round((q.e-now)/1000)));if(c)c.style.width=Math.min(100,(now-q.t0)/(q.e-q.t0)*100).toFixed(1)+'%';if(s&&s.textContent!==kal)s.textContent=kal;}}
function mkt(r){const t=Math.floor(Date.now()/216e5),seed=t*13+({w:3,s:7,i:11,g:5,f:2,a:9}[r]||1),x=Math.sin(seed*1.3)*0.5+Math.sin(seed*0.7)*0.3;return 1+Math.max(-.3,Math.min(.3,x*.6))}
function renderCaravan(){const i=$('krvi');if(!i)return;const c=S.caravan,now=Date.now(),krvv=$('krvv');if(!krvv)return;
 if(!c){const rn=typeof RN!=='undefined'?RN[tG]:tG,en=fmt(kkTakasAltinSinir()),kl=fmt(kkTakasAltinKalan());i.innerHTML=kkL('Seçili “Ver” kaynağını ('+rn+') kervanla gönder; ~8 dk sonra %25 kârla altın döner. Piyasa yüksekken daha kârlı. Kaynaktan altına günde en çok '+en+' altın (bugün kalan '+kl+').','Send the selected “Give” resource ('+kkT(rn)+') by caravan; about 8 min later gold returns with 25% profit. More profitable when the market is high. At most '+en+' gold a day from resources ('+kl+' left today).');[...krvv.children].forEach(b=>{b.hidden=!b.dataset.kv})}
 else{const rem=Math.max(0,(c.e-now)/1000),ready=rem<=0;i.innerHTML=ready?('🐎 Kervan döndü! '+fmt(c.gold)+' altın hazır.'):('🐎 Kervanda: '+fmt(c.amt)+' '+RN[c.r]+' · dönüş '+tm(rem)+' · ~'+fmt(c.gold)+' altın');[...krvv.children].forEach(b=>{if(b.dataset.kv)b.hidden=true});const cb=$('krvc');if(cb){cb.hidden=!ready;cb.textContent='Teslim al ('+fmt(c.gold)+' altın)'}}}
function renderBazaar(){const tm2=$('tmkt');if(tm2){const ar=v=>v>1.08?'↑':v<0.92?'↓':'→';tm2.innerHTML='Piyasa: '+['w','s','i','g'].map(r=>RN[r]+' '+ar(mkt(r))).join(' · ')+' (6 saatte bir değişir)'}renderCaravan()}
function wheelSpin(){const td=dayNo();if(S.wheel===td)return;const L=S.lv.main||1,c=cap(S.lv),base=Math.round(30+L*20);
 let tot2=WHEEL.reduce((a,x)=>a+x[3],0),r=Math.random()*tot2,pick=WHEEL[0];for(const x of WHEEL){r-=x[3];if(r<=0){pick=x;break}}
 let msg;
 if(pick[0]==='cr'){S.cr=(S.cr||0)+1;msg='👑 Günlük çark: 1 TAÇ kazandın!'}
 else if(pick[0]==='bundle'){const ko=(typeof kkOdul==='function'?kkOdul:function(r,s){return Math.round(s)}),w=ko('w',base*2,15),st=ko('s',base*1.5,15),g=ko('g',base,8);S.w=kkTas(c,S.w+w);S.s=kkTas(c,S.s+st);S.g+=g;S.st.g+=g;msg='🎡 Günlük çark: +'+fmt(w)+' odun, +'+fmt(st)+' taş, +'+fmt(g)+' altın'}
 else{const amt=(typeof kkOdul==='function'?kkOdul:function(r,s){return Math.round(s)})(pick[0],base*pick[1],10*pick[1]);if(pick[0]==='g'){S.g+=amt;S.st.g+=amt}else{S[pick[0]]=kkTas(c,(S[pick[0]]||0)+amt)}msg='🎡 Günlük çark: '+(pick[0]==='g'&&pick[1]>1?'büyük ödül! +'+fmt(amt)+' altın':'+'+fmt(amt)+' '+pick[2])}
 S.wheel=td;if(typeof sfx==='function')sfx('coin');pend.push(msg);save();render()}
function renderWheel(){const b=$('whb'),i=$('whi'),n=$('whn');if(!b)return;const td=dayNo(),done=S.wheel===td;
 b.disabled=done;b.textContent=done?'Yarın tekrar':'Çevir (günde 1)';
 if(i)i.innerHTML=done?'Bugünkü çarkı çevirdin. Her gün bedava bir ödül — altın, kaynak, hatta nadiren taç 👑.':'Bedava günlük ödül! Çevir — altın, kaynak ya da şanslıysan taç 👑.';
 if(n){const d=new Date(),rem=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d;n.textContent=done?('yenilenme '+dur(rem)):''}}
function renderPop(){const el=$('pop');if(!el)return;const hp=happy(),pop=armyPop(),cp=popCap();
 const face=hp>=75?'😄':hp>=55?'🙂':hp>=35?'😐':'☹️';
 {const h=$('chh'),n=$('chp');if(h&&n){el.classList.add('hide');h.querySelector('.emo').textContent=face;$('rhp').textContent='%'+hp;h.classList.toggle('az',hp<35);if(typeof kySayi==='function'){const v=kySayi(),kc=kyKapasite();$('rpp').textContent=fmt(v);const a=$('rppA'),t='/ '+fmt(kc)+kkL(' köylü',' villagers');if(a.textContent!==t)a.textContent=t;n.classList.toggle('az',false);return;}$('rpp').textContent=fmt(pop);const a=$('rppA'),t='/ '+fmt(cp)+(pop>cp?kkL(' · kalabalık',' · crowded'):kkL(' nüfus',' people'));if(a.textContent!==t)a.textContent=t;n.classList.toggle('az',pop>cp);return;}}
 el.innerHTML=face+' Mutluluk: <b>%'+hp+'</b> · 👥 Nüfus: <b>'+pop+'/'+cp+'</b>'+(pop>cp?' <span style="color:var(--lack)">(kalabalık → mutluluk düşer)</span>':'');}
