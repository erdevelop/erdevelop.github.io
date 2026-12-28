/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Ordu ve savaş motoru: asker eğitimi, ordu sekmesi, düşman ordusu, savaş hesabı ve dalga saldırısı.
   Ana oyun betiğinden ayrıldı; ana betikten ÖNCE yüklenir ve yalnızca tanımlar içerir. */

// 17.374: t = eğitilecek kademe (0 = K1 … 3 = K4). Bedel, K1 eğitip o kademeye terfi ettirmenin toplamıdır (kademe.js kdmEgitX); süre aynıdır.
function train(k,n,t){
 t=U[k]&&t>0&&typeof kdmAcikEn==='function'?Math.min(t,kdmAcikEn(k)):0;
 const u=U[k]||SC,h=need(),tx=t>0?kdmEgitX(t):1;if((S.lv[k]??1)<1||h.f||h.a)return;
 if(!(n>0))return;if((S.tr[k]?S.tr[k].n:0)+n>(k==='sc'?5000:EGMAX))return toast('Eğitim sırası dolu');
 if(U[k]&&typeof kyAskBos==='function'){const bos=kyAskBos(k);if(bos<1)return toast(kkL('Kışla dolu: '+U[k].n+' sınırı '+kyAskCap(k)+'. Kışlayı yükselt.','Barracks full: '+kkT(U[k].n)+' cap '+kyAskCap(k)+'. Upgrade the barracks.'));n=Math.min(n,bos)}
 const c={w:(u.c.w||0)*n*tx,s:(u.c.s||0)*n*tx,f:(u.c.f||0)*n*tx,i:(u.c.i||0)*n*tx};
 if(S.w<c.w||S.s<c.s||S.f<c.f||S.i<c.i)return;
 S.w-=c.w;S.s-=c.s;S.f-=c.f;S.i-=c.i;
 if(S.tr[k])S.tr[k].n+=n;else S.tr[k]={n,e:Date.now()+utime(k)*1000};
 if(U[k]&&typeof kdmSiraEk==='function')kdmSiraEk(k,n,t);
 save();render()
}
function renderMil(){
 const L=S.lv,st=stg(L),p=prod(L),u=upk(),c=cap(L),h=need(),now=Date.now();
 {const yy=st<2&&!(L.inf||L.farm||L.well||Object.keys(U).some(k=>(S.ar[k]||0)>0));$('chf').classList.toggle('hide',yy);$('cha').classList.toggle('hide',yy);}$('chg').classList.toggle('hide',st<2&&!((S.g||0)>=1||(S.mc||0)>0));$('rg').textContent=fmt(S.g);$('chi').classList.toggle('hide',st<2);$('ri').textContent=fmt(S.i);$('ric').textContent='/ '+fmt(c);$('rir').textContent='+'+fmtR(p.i)+' /sn';
 $('rf').textContent=fmt(S.f);$('ra').textContent=fmt(S.a);$('rfc').textContent='/ '+fmt(c);$('rac').textContent='/ '+fmt(c);
 const nf=p.f-u.f,na=p.a-u.a;
 $('rfr').textContent=fmtS(nf)+' /sn';$('rar').textContent=fmtS(na)+' /sn';
 $('rfr').style.color=nf<0?'var(--lack)':'';$('rar').style.color=na<0?'var(--lack)':'';
 paintChips('am-a',Q3.a);const any=Object.keys(U).some(k=>L[k]>=1);
 $('ast').textContent=!any?'Kışla sekmesinden Piyade kışlası kur, sonra asker eğit.':h.f||h.a?(h.f?'Yiyecek bitti':'Su bitti')+', yeni asker eğitilemez. Çiftlik veya Kuyu yükselt.':'';
 asCiz(); // 17.374: askersayfa.js
}
function egitMaks(k,t){const u=U[k];if(!u)return 0;const tx=t>0?kdmEgitX(t):1;let m=EGMAX-((S.tr[k]&&S.tr[k].n)||0);if(typeof kyAskBos==='function')m=Math.min(m,kyAskBos(k));for(const r of ['w','s','f','i'])if(u.c[r])m=Math.min(m,Math.floor((S[r]||0)/(u.c[r]*tx)));return Math.max(0,m)}
// seçilen adet kışlada kalan yeri ve eğitim sırasını aşamaz: düğme ve bedel gerçekten eğitilecek kadarını gösterir (train de aynı sınırı uygular)
function egitYer(k){let m=(k==='sc'?5000:EGMAX)-((S.tr[k]&&S.tr[k].n)||0);if(U[k]&&typeof kyAskBos==='function')m=Math.min(m,kyAskBos(k));return Math.max(0,m)}
function egitAdet(k,t){const y=egitYer(k);return Q3.a>0?Math.max(1,Math.min(Q3.a,y)):Math.max(1,egitMaks(k,t))}
function enemyN(w){return (w<=40?3+2*w:Math.round(83*Math.pow(1.035,w-40)))*(typeof KK_OLC!=='undefined'?KK_OLC:1)} // 17.293: düşman da ×10
function enemy(w){if(_enC[w])return Object.assign({},_enC[w]);const ks=Object.keys(U).filter(k=>k!=='mage'),m={},n=enemyN(w),s=Math.min(n,240);for(let i=0;i<s;i++){let k=ks[Math.floor(rnd(w*97+i+1)*ks.length)];m[k]=(m[k]||0)+1}if(n>s){const f=n/s;for(const k in m)m[k]=Math.round(m[k]*f)}_enC[w]=m;return Object.assign({},m)}
function hit(at,df,out,mx,p){const foc=(p==='A:'&&S.taktik&&S.taktik!=='dengeli')?S.taktik:null;let wt=0;const wd={};for(const d in df){const w=df[d]*(d===foc?2.5:1);wd[d]=w;wt+=w}if(wt<=0)wt=1;for(const a in at)for(const d in df){const x=at[a]*AT[a]*(p==='A:'?mA*tW(a)*(a==='cat'?1.5:1)*(typeof tczOzel==='function'?tczOzel(a,d):1):mB*(window._kkBW&&typeof kmkBW==='function'?kmkBW(a):1))*(wd[d]/wt)*mul(a,d)*hvU(a);out[d]=(out[d]||0)+x;mx[p+a+'>'+d]=(mx[p+a+'>'+d]||0)+x}}
function fight(A,B,lg){A={...A};B={...B};const mx={};lg.mx=mx;lg.rounds=[];const kc=window.kkCap&&!window.kkCap.A0?window.kkCap:null;if(kc){kc.A0={...A};kc.B0={...B};kc.sn=[];kc.mxs=[];kc.guc=typeof rgAl==='function'?rgAl(A,B):null;}
 for(let r=0;r<60&&tot(A)>=.5&&tot(B)>=.5;r++){window._kkTur=r;const dA={},dB={};hit(A,B,dB,mx,'A:');hit(B,A,dA,mx,'B:');
  for(const k in dA)A[k]=Math.max(0,A[k]-dA[k]/(HP[k]*hA*tA(k)));for(const k in dB)B[k]=Math.max(0,B[k]-dB[k]/(HP[k]*hB*(window._kkBA&&typeof kmkBA==='function'?kmkBA(k):1)));lg.rounds.push([Math.round(tot(A)),Math.round(tot(B))]);if(kc){kc.sn.push([{...A},{...B}]);kc.mxs.push({...mx})}}
 if(kc){kc.A1={...A};kc.B1={...B};kc.mx=lg.mx;}
 return[A,B]}
function attack(T){
 const A={};for(const k in U)if(sel[k]>0)A[k]=Math.min(sel[k],S.ar[k]||0);
 if(tot(A)<1)return;const w0=T!=null?TR[T].lv:(S.wave||1);const cm=(1+.005*Math.min(kkTacKaz(),60))*(1+.01*S.sk.war)*(1+.01*(S.rel||0))*(1+wonV('zafer'))*(1+crB('savas'))*komMul();mA=(1+kkEgitBon(S.lv.tatk))*(1+vb())*cm;hA=(1+kkEgitBon(S.lv.tdef))*(1+vb())*cm;mB=hB=(1+.02*(w0-1))*(T==null&&w0%5===0?1.3:1);
 const w=w0,boss=T==null&&w0%5===0,E=T==null?enemyW(w):enemyT(w),lg={},[a,b]=fight(A,E,lg),win=tot(b)<.5&&tot(a)>=.5,lost=[],A1={};let dd=0;
 for(const k in U){const n=A[k]||0,m=n?(a[k]>=.5?Math.round(a[k]):0):0;if(n>m){const ls=n-m,wd=revirAl(k, Math.floor(ls*woundFrac()));dd+=ls-wd;if(wd>0){if(!S.revir)S.revir={};S.revir[k]=(S.revir[k]||0)+wd}lost.push(fmt(ls)+' '+kkT(U[k].n)+(wd>0?' ('+fmt(wd)+kkL(' yaralı',' wounded')+')':''))}S.ar[k]=(S.ar[k]||0)-n+m;if(n)A1[k]=m}
 let gg=0,bm=(boss?3:1)*sm('loot')*komLoot(),rx=T!=null&&typeof kkGX==='function'?kkGX('wave',w):1/* 17.295: bölge ganimeti de üretimle büyür (dalga gibi) */,relMsg='',t=kkL('Kayıp: ','Losses: ')+(lost.join(', ')||kkL('yok','none'));
 if(win){const c=cap(S.lv);S.w=kkTas(c,S.w+60*w*bm*rx);S.s=kkTas(c,S.s+40*w*bm*rx);S.f=kkTas(c,S.f+30*w*bm*rx);gg=Math.round((8+4*w)*bm/(window._kkGX||1)*(1+.1*kkLin(S.lv.rgold)))/* 17.295: altın üretim ölçeğinden (kkGX) etkilenmez */;S.g+=gg;S.st.g+=gg;if(boss&&!S.bk[w]){S.bk[w]=1;S.rel=(S.rel||0)+1;S.st.bs=(S.st.bs||0)+1;relMsg=kkL('. Kalıntı kazandın!','. You won a relic!')}if(T==null)S.wave=w+1;else S.ter[T]=1;t=(T==null?kkL('Zafer! ','Victory! '):kkL('Fethedildi: ','Conquered: ')+kkT(TR[T].n)+'. ')+t+kkL('. Ganimet: ','. Loot: ')+[[60*w*bm*rx,'odun','wood'],[40*w*bm*rx,'taş','stone'],[30*w*bm*rx,'yemek','food'],[gg,'altın','gold']].map(x=>fmt(Math.round(x[0]))+' '+kkL(x[1],x[2])).join(', ')+relMsg}
 else t=kkL('Yenilgi. ','Defeat. ')+t+kkL('. Düşman kadrosuna karşı üstün birimler eğitmeyi dene.','. Try training units that counter the enemy line-up.');
 const E1={};for(const k in E)E1[k]=b[k]>=.5?Math.round(b[k]):0;S.st.dead+=dd;S.val+=dd;S.st.kill+=tot(E)-tot(E1);win?S.st.bw++:S.st.bl++;if(win)syAdd(15);
 S.rep={id:Date.now(),w,nm:T!=null?TR[T].n:boss?'Boss: '+BN[(w/5-1)%BN.length]:null,win,A0:A,E0:E,A1,E1,rounds:lg.rounds,mx:lg.mx,loot:win?[60*w*bm,40*w*bm,30*w*bm,gg]:null};repOpen=true;
 S.lr=t;toast(win?kkL('Zafer!','Victory!'):kkL('Yenilgi','Defeat'));sfx(win?'win':'lose');save();render()
}
function repHTML(R){ // 17.393: iki dilli, sayılar binlik ayraçlı
 const ks=Object.keys(U),f=n=>fmt(Math.round(n)),L=kkL,x2=n=>String(n).replace('.',L(',','.'));
 let adv=0,dis=0,eAdv=0;const mv=[];
 for(const key in R.mx){
  const mine=key[0]==='A',[a,d]=key.slice(2).split('>'),x=R.mx[key],m=mul(a,d),gain=m>1?x*(1-1/m):0,loss=m<1?x*(1/m-1):0;
  if(mine){adv+=gain;dis+=loss}else eAdv+=gain;
  mv.push([x,(mine?L('Sen','You'):L('Düşman','Enemy'))+': '+kkT(U[a].n)+' → '+kkT(U[d].n)+' · '+f(x)+L(' hasar',' damage')+' · '+(m>1?L('üstünlük ×','advantage ×')+x2(m):m<1?L('dezavantaj ×','disadvantage ×')+x2(m):L('eşit','even'))]);
 }
 const rows=ks.map(k=>{const a0=R.A0[k]||0,a1=R.A1[k]||0,e0=R.E0[k]||0,e1=R.E1[k]||0;return a0||e0?`<tr><td>${typeof birimIk==='function'?birimIk(k):''}${kkT(U[k].n)}</td><td>${f(a0)} → ${f(a1)}</td><td>-${f(a0-a1)}</td><td>${f(e0)} → ${f(e1)}</td><td>-${f(e0-e1)}</td></tr>`:''}).join('');
 mv.sort((p,q)=>q[0]-p[0]);
 const lt=R.loot?[[0,'odun','wood'],[1,'taş','stone'],[2,'yemek','food'],[3,'altın','gold']].filter(x=>(R.loot[x[0]]||0)>=1).map(x=>f(R.loot[x[0]])+' '+L(x[1],x[2])).join(', '):'';
 return `<h3>${R.nm?kkT(R.nm):L('Dalga ','Wave ')+R.w}: ${R.win?L('Zafer','Victory'):L('Yenilgi','Defeat')} · ${R.rounds.length} ${L('tur','rounds')}</h3><p class="eff">${L(`Gönderilen ${f(tot(R.A0))} asker, düşman ${f(tot(R.E0))} asker.`,`You sent ${f(tot(R.A0))} soldiers against ${f(tot(R.E0))}.`)} ${lt?L('Ganimet: ','Loot: ')+lt+'.':L('Ganimet yok.','No loot.')}</p><div class="rt"><table><tr><th>${L('Asker','Troops')}</th><th>${L('Ordun','Yours')}</th><th>${L('Kayıp','Lost')}</th><th>${L('Düşman','Enemy')}</th><th>${L('Kayıp','Lost')}</th></tr>${rows}</table></div><h3>${L('En çok hasar veren eşleşmeler','Match-ups that dealt the most damage')}</h3><ul class="rl">${mv.slice(0,6).map(v=>`<li>${v[1]}</li>`).join('')}</ul><h3>${L('Üstünlük etkisi','Effect of advantages')}</h3><p class="eff">${L('Senin üstünlüğünün kazandırdığı ek hasar: ','Extra damage from your advantages: ')}${f(adv)}. ${L('Dezavantajlı eşleşmelerde kaçırdığın hasar: ','Damage you missed in poor match-ups: ')}${f(dis)}.<br>${L('Düşmanın üstünlükle verdiği ek hasar: ','Extra damage from the enemy’s advantages: ')}${f(eAdv)}.</p><h3>${L('Tur tur (ordun – düşman)','Round by round (you – enemy)')}</h3><div class="rc">${R.rounds.map((r,i)=>`<span>${L('T','R')}${i+1}: ${f(r[0])}–${f(r[1])}</span>`).join('')}</div>`
}
function renderRep(){const e=$('rep'),on=repOpen&&S.rep;e.classList.toggle('hide',!on);if(!on)return;if(S.rep.id!==lastRepKey){e.innerHTML=repHTML(S.rep);lastRepKey=S.rep.id}}
function enemyW(w){const E=enemy(w);if(w%5===0)for(const k in E)E[k]=Math.ceil(E[k]*1.5);return kkSeferTaban(E,(1+.04*(w-1))*(w%5===0?1.3:1),kkDalgaTaban(w))}
/* 17.211: gösterilen asker bedeli çarpanı geç oyun ek bedelini de (kkAskGec, 17.202) içerir; önce yalnız çağ çarpanı yazılıyordu */
function ordBedelX() { const v = kkAskBedel() * (typeof kkAskGec === 'function' ? kkAskGec() : 1); return v < 100 ? String(Math.round(v * 10) / 10).replace('.', kkL(',', '.')) : fmt(Math.round(v)); }
