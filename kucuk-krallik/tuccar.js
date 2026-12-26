/*! © 2022–2026 erdevelop (https://erdevelop.com) · Tüm hakları saklıdır · İzinsiz kopyalanamaz, yayımlanamaz, paketlenemez. https://erdevelop.com/kullanim.html */
/* Küçük Krallık · Tüccar ve ekonomi: takas, keşif seferleri, hazine, harikalar, kervan, pazar, günlük çark ve nüfus.
   Ana oyun betiğinden ayrıldı; ana betikten ÖNCE yüklenir ve yalnızca tanımlar içerir. */

/* 17.261: kaynak üretimi katlandığı için kaynaktan altına (takas) günde en çok KK_TAKAS_ALTIN altın alınır (17.388: kervan artık altın getirmez, yalnız takas); altından kaynağa sınırsız */
const KK_TAKAS_ALTIN=2500;
// 17.363: Ticaret şehrinin Borsa'sı günlük sınırı artırır (en çok +%15)
function kkTakasAltinSinir(){return Math.round(KK_TAKAS_ALTIN*(typeof iseCarp==='function'?iseCarp('takas'):1))}
function kkTakasAltin(){const d=dayNo();if(!S.tkg||S.tkg.d!==d)S.tkg={d:d,g:0};return S.tkg}
function kkTakasAltinKalan(){return Math.max(0,kkTakasAltinSinir()-kkTakasAltin().g)}
function kkTakasAltinYaz(n){kkTakasAltin().g+=Math.max(0,n||0)}
// 17.366 (Erdal): altının alım gücü üretimle büyür: KK_TAKAS_SAAT altın, seçilen kaynaktan en az 1 saatlik üretim alır (oyunun başında sabit kur daha iyiyse o geçer)
const KK_TAKAS_SAAT=2000;
function kkTakasUretim(r){try{return Math.max(0,prod(S.lv)[r]||0)}catch(e){return 0}}
function tcalc(){const l=S.lv.trader,rate=l<1?0:trate(l),give0=Math.floor(S[tG]*tP),q0=VAL[tG]*mkt(tG)/(VAL[tR]*mkt(tR))*rate,q=l>0&&tG==='g'&&tR!=='g'?Math.max(q0,kkTakasUretim(tR)*3600/KK_TAKAS_SAAT):q0;let get=Math.floor(give0*q),give=give0;const sp=tR==='g'?kkTakasAltinKalan():Math.floor(cap(S.lv)-S[tR]);if(get>sp){get=Math.max(0,sp);give=q?Math.ceil(get/q):0}return{give,get,rate}}
function renderTrade(){
 const c=tcalc(),ok=S.lv.trader>=1;
 $('tl').textContent=ok?`Takas oranı %${Math.round(c.rate*100)} (Tüccar Sv ${S.lv.trader})`:'Önce Binalar sekmesinden Tüccar inşa et (Kasaba aşaması).';
 [['tgv',tG],['trv',tR]].forEach(([id,cur])=>$(id).querySelectorAll('button').forEach(b=>b.classList.toggle('g',b.dataset.r!==cur)));
 $('tpv').querySelectorAll('button').forEach(b=>b.classList.toggle('g',+b.dataset.p!==tP));
 {const r=$('tps'),v=Math.round(tP*100);if(r&&+r.value!==v&&document.activeElement!==r)r.value=v;const l=$('tpsv');if(l)l.textContent='%'+v;}
 $('tpr').textContent=tG===tR?'Aynı kaynağı seçtin.':`${fmt(c.give)} ${RN[tG]} → ${fmt(c.get)} ${RN[tR]}`+(tR==='g'?' · bugün alınabilecek altın: '+fmt(kkTakasAltinKalan())+' / '+fmt(kkTakasAltinSinir()):'');
 // altınla alınan kaynağın kaç saatlik üretim ettiği
 if(ok&&tG==='g'&&tR!=='g'&&c.get>0){const p=kkTakasUretim(tR);if(p>0){const d=document.createElement('small');d.style.display='block';d.textContent=kkL('Yaklaşık '+tm(c.get/p)+' üretimine denk','About '+tm(c.get/p)+' of your production');$('tpr').appendChild(d)}}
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
/* 17.388 (Erdal: "Altın yerine eşya getirsin"): Ticaret seferi depoyla orantılı kaynak götürür, altın yerine ganimet getirir.
   · Üç yol: yakın pazar, büyük şehir, uzak diyar. Yük = depo kapasitesinin payı; süre uzadıkça ganimet artar.
   · Ganimet yola çıkarken belirlenir (S.caravan.od), dönünce görünür. Altın gelmez, bu yüzden günlük takas sınırına girmez.
   · Ek ganimet şansı: Tüccar Sv başına %1 (en çok %50) + gönderilen kaynağın piyasası (±%30).
   · Muhafız (kervanyol.js krvMuhafizOdul) 1 ek ganimet getirir.
   Eski sürümde yola çıkan kervan (od yok) altınıyla döner. */
const KRV_YOL = [
  { id: 'yakin', i: '🏘️', n: ['Yakın pazar', 'Nearby market'], pay: .1, sa: 1, adet: 1, havuz: ['in15', 'ar15', 'eg15', 'snd30'], nadir: { ustaC: .08, kartc: .04 } },
  { id: 'sehir', i: '🏙️', n: ['Büyük şehir', 'Great city'], pay: .25, sa: 4, adet: 2, havuz: ['in60', 'ar60', 'eg60', 'snd120', 'yr50', 'sifa'], nadir: { ustaC: .25, kartc: .15, secp: .05 } },
  { id: 'uzak', i: '🏔️', n: ['Uzak diyar', 'Distant lands'], pay: .5, sa: 8, adet: 3, havuz: ['in60', 'ar60', 'eg60', 'snd120', 'enerji', 'bereket'], nadir: { ustaC: .5, kartc: .3, secp: .2 } }
];
const KRV_AD = { w: ['odun', 'wood'], s: ['taş', 'stone'], i: ['demir', 'iron'], f: ['yemek', 'food'], a: ['su', 'water'] };
let krvR = 'w';
function krvAd(r) { const a = KRV_AD[r]; return a ? kkL(a[0], a[1]) : r; }
function krvYuk(Y) { return Math.max(1, Math.round(cap(S.lv) * Y.pay)); }
function krvEkSans(r) { return Math.max(0, Math.min(.8, Math.min(.5, ((S.lv && S.lv.trader) || 0) * .01) + mkt(r) - 1)); }
function krvCek(Y, od) { const id = Y.havuz[(Math.random() * Y.havuz.length) | 0]; od.e[id] = (od.e[id] || 0) + 1; }
function krvGanimet(Y, r) {
  const od = { e: {} }; for (let k = 0; k < Y.adet; k++) krvCek(Y, od);
  if (Math.random() < krvEkSans(r)) krvCek(Y, od);
  let x = Math.random(); // nadir: en çok bir tane
  for (const k in Y.nadir) { x -= Y.nadir[k]; if (x < 0) { if (k === 'ustaC') od.ustaC = 1; else od.e[k] = (od.e[k] || 0) + 1; break; } }
  return od;
}
function krvMuhafizOdul(c) { const Y = KRV_YOL.find(function (y) { return y.id === c.y; }); if (Y && c.od) krvCek(Y, c.od); }
function krvEsya(id, n) { const E = ESYA[id]; return '<span class="krvo">' + (E.res ? '<img class="kkei" src="kucuk-krallik/esya/' + E.res + '.webp" alt="">' : (typeof esyaIk === 'function' && esyaIk(id)) || E.i) + ' ' + kkL(E.n[0], E.n[1]) + (n > 1 ? ' ×' + n : '') + '</span>'; }
function krvUstaYaz(n) { return '<span class="krvo">' + (typeof USTA_IKH !== 'undefined' ? USTA_IKH : '🎟️') + ' ' + kkL('Üstat çağrısı', 'Master call') + (n > 1 ? ' ×' + n : '') + '</span>'; }
function krvGonder(id) {
  const Y = KRV_YOL.find(function (y) { return y.id === id; }), r = krvR; if (!Y) return;
  if (!((S.lv.trader || 0) >= 1)) return toast(kkL('Önce Tüccar inşa et', 'Build the Merchant first'));
  if (S.caravan) return toast(kkL('Zaten bir kervan yolda', 'A caravan is already on the road'));
  const n = krvYuk(Y); if ((S[r] || 0) < n) return toast(kkL('Yeterli ' + krvAd(r) + ' yok', 'Not enough ' + krvAd(r)));
  S[r] -= n; S.caravan = { r: r, amt: n, y: Y.id, od: krvGanimet(Y, r), e: Date.now() + Y.sa * 3600e3 };
  if (typeof sfx === 'function') sfx('tap'); toast('🐎 ' + kkL('Kervan yola çıktı', 'The caravan has set off')); save(); render();
}
function krvAl() {
  const c = S.caravan; if (!c || Date.now() < c.e) return; const od = c.od;
  S.caravan = null; S.st.tc = (S.st.tc || 0) + 1; if (typeof sfx === 'function') sfx('coin');
  if (!od) { S.g += c.gold || 0; S.st.g += c.gold || 0; toast(kkL('Kervan +' + fmt(c.gold || 0) + ' altın getirdi', 'The caravan brought +' + fmt(c.gold || 0) + ' gold')); save(); render(); return; }
  let h = ''; if (od.ustaC) { S.ustaC = (S.ustaC || 0) + od.ustaC; h += krvUstaYaz(od.ustaC); }
  for (const k in od.e) { cantaEkle(k, od.e[k], false); h += krvEsya(k, od.e[k]); }
  try { kkOlay('🐎 ' + kkL('Ticaret seferi döndü: ', 'Trade run returned: ') + (od.ustaC ? '🎟️ ' + kkL('Üstat çağrısı', 'Master call') + ' · ' : '') + Object.keys(od.e).map(function (k) { return esyaAd(k) + (od.e[k] > 1 ? ' ×' + od.e[k] : ''); }).join(' · ')); } catch (e) { }
  save(); render();
  kkMAc('🐎 ' + kkL('Kervan döndü', 'The caravan is back'), '<div class="krvol buyuk">' + h + '</div><p class="eff"><small>' + (od.ustaC ? kkL('Eşyalar çantana, üstat çağrısı Üstat sekmesine eklendi.', 'Items went to your bag, the master call to the Masters tab.') : kkL('Eşyalar çantana eklendi.', 'Items were added to your bag.')) + '</small></p><div class="btns" style="justify-content:center"><button data-mx="1">' + kkL('Tamam', 'OK') + '</button></div>');
}
// hedefin resmi: ikon/trs-<yol>.webp (17.390)
function krvRes(Y) { return '<img src="kucuk-krallik/ikon/trs-' + Y.id + '.webp" alt="" decoding="async">'; }
function krvHtml() {
  const c = S.caravan;
  if (c) {
    const Y = KRV_YOL.find(function (y) { return y.id === c.y; }), hazir = Date.now() >= c.e, yuk = '<i class="ic ' + c.r + '"></i> ' + fmt(c.amt) + ' ' + krvAd(c.r);
    let h = (Y ? '<div class="krvb">' + krvRes(Y) + '</div>' : '') + '<p class="eff" style="margin:0 0 8px"><b>🐎 ' + (hazir ? kkL('Kervan döndü!', 'The caravan is back!') : (Y ? kkL(Y.n[0], Y.n[1]) : kkL('Kervan yolda', 'Caravan on the road'))) + '</b><br>' + kkL('Yük: ', 'Cargo: ') + yuk + (hazir ? '' : ' · ' + kkL('dönüş ', 'back in ') + '<b data-krvk></b>') + '</p>';
    if (!hazir) h += '<p class="eff" style="margin:0"><small>' + (c.od ? kkL('Dönünce ganimeti buradan alırsın.', 'Collect the loot here when it returns.') + (c.esk ? ' 🛡️ ' + kkL('Muhafızlı: +1 ganimet.', 'Escorted: +1 loot.') : '') : '~' + fmt(c.gold || 0) + ' ' + kkL('altın', 'gold')) + '</small></p>';
    return h + (hazir ? '<button id="krvc" data-krval="1">🎁 ' + (c.od ? kkL('Ganimeti al', 'Collect loot') : kkL('Teslim al (' + fmt(c.gold || 0) + ' altın)', 'Collect (' + fmt(c.gold || 0) + ' gold)')) + '</button>' : '');
  }
  const tic = (S.lv.trader || 0) >= 1, ek = Math.round(krvEkSans(krvR) * 100);
  let h = '<p class="eff" style="margin:0 0 8px">' + kkL('Fazla kaynağını yola çıkar, kervan hızlandırma, sandık, komutan ve üstat ganimetiyle dönsün.', 'Send spare resources; the caravan returns with speed-ups, crates and commander or master loot.') + '</p>' +
    '<div class="btns wrapb krvrs">' + Object.keys(KRV_AD).map(function (r) { return '<button class="sm' + (r === krvR ? '' : ' g') + '" data-krvr="' + r + '" aria-label="' + krvAd(r) + '" aria-pressed="' + (r === krvR) + '"><i class="ic ' + r + '"></i></button>'; }).join('') + '</div>';
  h += '<div class="krvg">';
  KRV_YOL.forEach(function (Y) {
    const n = krvYuk(Y), ok = tic && (S[krvR] || 0) >= n, nd = Y.nadir, kom = (nd.kartc || 0) + (nd.secp || 0);
    h += '<div class="krvy">' + krvRes(Y) + '<b>' + kkL(Y.n[0], Y.n[1]) + '</b><small>⏱ ' + tm(Y.sa * 3600) + '</small><span class="' + ((S[krvR] || 0) >= n ? '' : 'lack') + '"><i class="ic ' + krvR + '"></i>' + fmt(n) + '</span>' +
      '<small>🎁 ' + kkL(Y.adet + ' ganimet', Y.adet + ' loot') + '</small><small>' + kkL('üstat %' + Math.round((nd.ustaC || 0) * 100), 'master ' + Math.round((nd.ustaC || 0) * 100) + '%') + '</small><small>' + kkL('komutan %' + Math.round(kom * 100), 'commander ' + Math.round(kom * 100) + '%') + '</small>' +
      '<button class="sm" data-krvy="' + Y.id + '"' + (ok ? '' : ' disabled data-kilit="' + kkEsc(tic ? kkL('Yeterli ' + krvAd(krvR) + ' yok', 'Not enough ' + krvAd(krvR)) : kkL('Önce Tüccar inşa et', 'Build the Merchant first')) + '"') + '>' + kkL('Gönder', 'Send') + '</button></div>';
  });
  h += '</div>';
  return h + '<p class="eff" style="margin:8px 0 0"><small>' + kkL('Ek ganimet şansı: %' + ek + ' (Tüccar seviyesi ve ' + krvAd(krvR) + ' piyasası)', 'Extra loot chance: ' + ek + '% (Merchant level and the ' + krvAd(krvR) + ' market)') + '</small></p>';
}
// yalnız değişince yeniden yazılır (düğmeler dokunurken yenilenmesin); kalan süre ayrı
function renderCaravan() {
  const el = $('krvv'); if (!el) return; const h = krvHtml(); if (el._h !== h) { el._h = h; el.innerHTML = h; }
  const k = el.querySelector('[data-krvk]'); if (k && S.caravan) { const t = tm(Math.max(0, (S.caravan.e - Date.now()) / 1000)); if (k.textContent !== t) k.textContent = t; }
}
function krvKur() {
  const el = $('krvv'); if (!el) return;
  const st = document.createElement('style');
  st.textContent = '#krvv .krvrs{margin-bottom:8px;gap:6px}#krvv .krvrs button{flex:1 1 0;min-width:0;padding-left:4px;padding-right:4px}#krvv .krvg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}#krvv .krvy{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0;padding:8px 5px;border:1px solid var(--line);border-radius:12px;text-align:center;font-size:13px;line-height:1.3}#krvv .krvy img{width:100%;max-width:110px;aspect-ratio:1/1;object-fit:contain}#krvv .krvy small{color:var(--mute);font-size:11.5px}#krvv .krvy button{width:100%;margin-top:auto;padding-left:2px;padding-right:2px}#krvv .krvb{text-align:center}#krvv .krvb img{width:150px;height:150px;object-fit:contain}#krvv .lack{color:var(--lack)}.krvol{display:flex;flex-wrap:wrap;gap:12px 8px;justify-content:center;align-items:flex-start;margin:4px 0 10px}.krvo{display:inline-flex;align-items:center;gap:6px;font-weight:700}.krvol.buyuk .krvo{flex-direction:column;width:104px;text-align:center;font-size:13px}.krvol.buyuk .krvo img{width:64px;height:64px;object-fit:contain}';
  document.head.appendChild(st);
  el.addEventListener('click', function (e) {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.krvr) { krvR = b.dataset.krvr; renderCaravan(); } else if (b.dataset.krvy) krvGonder(b.dataset.krvy); else if (b.dataset.krval) krvAl();
  });
}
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
