// Kişiler'in tarayıcıdaki hali. Yetkiyi sunucu denetler, bu dosya yalnız gösterir.
// Anahtar yalnız bu sayfanın belleğinde durur: sayfa yenilenince ya da kapanınca yeniden girilir.
(()=>{
let kok,anahtar,d,son,kim=null,yeni=null,uyari='',saat,mesgul=false;
const kutu=document.createElement('div');kutu.id='y';
function e(ad,o={},...c){const x=document.createElement(ad);for(const[k,v]of Object.entries(o))if(v!=null&&v!==false){if(k.startsWith('on'))x.addEventListener(k.slice(2),v);else if(k in x&&k!='list')x[k]=v;else x.setAttribute(k,v)}x.append(...c.flat().filter(z=>z!=null&&z!==false));return x}
const dug=(y,t,s='')=>e('button',{type:'button',className:s,onclick:t},y);
const gunler=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/864e5);
const tarih=t=>new Date(t+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'});
const pad=k=>d.programlar.find(p=>p.kimlik==k)?.ad||k;
const HATA={400:'Bilgiler eksik ya da yanlış. Sayfayı yenileyip yeniden dene.',403:'Yönetici hesabı buradan değiştirilemez.',404:'Bu kişi ya da bilgisayar artık listede yok.',409:'Bu ad zaten var.'};

async function iste(is,v={}){
  let r;try{r=await fetch(kok+'yonet/'+is,{method:'POST',headers:{Authorization:'Bearer '+anahtar,'Content-Type':'application/json'},body:JSON.stringify(v)})}catch{throw Error('Bağlantı kurulamadı. Biraz sonra yeniden dene. Kod: W10')}
  if(r.status==401||r.status==404&&is=='liste'){bitir('Oturum kapandı. Yeniden gir.');throw Error('')}
  if(!r.ok)throw Error(HATA[r.status]||'İşlem yapılamadı. Kod: W'+r.status);
  son=Date.now();return r.status==204?null:r.json();
}
async function yap(is,v,sonra){
  if(mesgul)return;mesgul=true;uyari='';kutu.querySelectorAll('button').forEach(b=>b.disabled=true);
  try{const c=await iste(is,v);d=c.durum||c;if(c.sifre)yeni={ad:v.ad,sifre:c.sifre,gun:c.gun};mesgul=false;sonra&&sonra();ciz(true)}
  catch(x){mesgul=false;kutu.querySelectorAll('button').forEach(b=>b.disabled=false);if(x.message)goster(x.message)}
}
function goster(m){const h=kutu.querySelector('[role=alert]');if(h){h.textContent=m;h.scrollIntoView({block:'nearest'})}}
function sor(soru,evet){return new Promise(t=>{
  const s=e('dialog',{className:'sor'},e('p',{},soru),e('div',{className:'dizi'},dug('Vazgeç',()=>s.close(),'ikinci'),dug(evet,()=>s.close('e'))));
  s.addEventListener('close',()=>{s.remove();t(s.returnValue=='e')});document.body.append(s);s.showModal()})}
function bitir(m){clearInterval(saat);anahtar=d=yeni=null;document.querySelectorAll('.sor').forEach(x=>x.close());kutu.remove();document.body.classList.remove('yonet');
  document.getElementById('f').hidden=false;document.getElementById('hata').textContent=m||'';document.getElementById('sifre').focus()}

function rozet(k){
  if(k.kapali)return e('span',{className:'rozet k'},'Kapalı');
  if(k.bitti)return e('span',{className:'rozet k'},'Süresi bitti');
  if(k.gecici)return e('span',{className:'rozet'},k.gecici<d.bugun?'Geçici şifre doldu':'İlk giriş bekleniyor');
  if(!k.bitis)return e('span',{className:'rozet i'},'Açık');
  const g=gunler(k.bitis,d.bugun);return e('span',{className:'rozet '+(g<=7?'az':'i')},g==0?'Son gün':g+' gün kaldı');
}
function sifreKarti(){
  const m=`EraHub'ı indir: https://erdevelop.com/erahub/\nAd: ${yeni.ad}\nGeçici şifre: ${yeni.sifre}\nİlk girişte kendi şifreni belirleyeceksin.`;
  const k=dug('Mesajı kopyala',async()=>{try{await navigator.clipboard.writeText(m);k.textContent='Kopyalandı'}catch{const r=document.createRange();r.selectNodeContents(p);getSelection().removeAllRanges();getSelection().addRange(r)}});
  const p=e('pre',{},m);
  return e('section',{className:'kart yeni'},e('h2',{tabIndex:-1},yeni.ad+' için geçici şifre'),p,e('p',{},`Bu şifre bir daha gösterilmez. ${yeni.gun} gün içinde kullanılmazsa geçersiz olur.`),e('div',{className:'dizi'},k,dug('Tamam',()=>{yeni=null;ciz()},'ikinci')));
}
function liste(){
  return[e('div',{className:'baslik'},e('div',{},e('h1',{tabIndex:-1},'Kişiler'),e('p',{},{guncel:'Paylaşım açık, yedek güncel.',hata:'Paylaşım açık. Yedek güncellenemedi, EraHub\'da Yedek bölümüne bak.',kapali:'Paylaşım açık, yedek kapalı.'}[d.yedek]||'Paylaşım açık, yedek hazırlanıyor.')),dug('Yenile',()=>yap('liste'),'ikinci'),dug('Kişi ekle',()=>{kim='';ciz(true)})),
    e('p',{className:'uyar',role:'alert'}),yeni&&sifreKarti(),
    d.kisiler.length?e('ul',{className:'liste'},d.kisiler.map(k=>e('li',{},e('button',{type:'button',className:'kisi',onclick:()=>{kim=k.ad;ciz(true)}},e('b',{},k.ad),rozet(k),e('small',{},(k.programlar||[]).map(pad).join(', ')||'Program yok'),e('small',{},`Bilgisayar ${k.bilgisayarlar.length} / ${d.enCok}`+(k.bitis?`, son gün ${tarih(k.bitis)}`:', süresiz')))))):e('p',{},'Henüz kimse eklenmemiş.'),
    e('h2',{},'Son işlemler'),d.islemler.length?e('ul',{className:'islem'},d.islemler.map(([t,m])=>e('li',{},e('time',{},t.slice(8,10)+'.'+t.slice(5,7)+'.'+t.slice(0,4)+' '+t.slice(11)),e('span',{},m)))):e('p',{},'Henüz işlem yok.')];
}
function ayrinti(){
  const k=d.kisiler.find(x=>x.ad==kim);if(kim&&!k){kim=null;return liste()}
  const ad=e('input',{type:'text',id:'yad',autocapitalize:'none',spellcheck:false,autocomplete:'off',maxLength:40});
  const sec=d.programlar.map(p=>e('input',{type:'checkbox',value:p.kimlik,checked:!!k&&k.programlar.includes(p.kimlik)}));
  const uy=e('p',{className:'uyar'});const uyarilar=y=>sec.filter(c=>c.checked&&(!y||!k||!k.programlar.includes(c.value))).map(c=>d.programlar.find(p=>p.kimlik==c.value).uyari).filter(Boolean);
  const uyYaz=()=>{uy.textContent=uyarilar().join(' ')};sec.forEach(c=>c.addEventListener('change',uyYaz));uyYaz();
  const gun=e('input',{type:'date',id:'ygun',value:k?.bitis||'',min:k?.bitis&&k.bitis<d.bugun?k.bitis:d.bugun});
  const ay=n=>{const[y,a,g]=d.bugun.split('-').map(Number),x=new Date(Date.UTC(y,a-1+n,1)),s=new Date(Date.UTC(y,a+n,0)).getUTCDate();x.setUTCDate(Math.min(g,s));gun.value=x.toISOString().slice(0,10)};
  const kaydet=async()=>{
    const v={ad:k?k.ad:ad.value.trim(),programlar:sec.filter(c=>c.checked).map(c=>c.value),bitis:gun.value||null};
    if(!k&&!/^[a-z0-9._-]{2,40}$/i.test(v.ad))return goster('Ad en az 2 karakter olsun; harf, rakam, nokta ve tire kullan. Türkçe harf olmasın.');
    if(!v.programlar.length)return goster('En az bir program seç.');
    if(gun.validity.badInput)return goster('Son günü tam yaz ya da boş bırak.');
    if(v.bitis&&v.bitis<d.bugun&&v.bitis!=k?.bitis)return goster('Son gün geçmişte kalmış.');
    const u=uyarilar(true);if(u.length&&!await sor(u.join('\n\n')+'\n\nYine de verilsin mi?','Yine de ver'))return;
    v.ad=v.ad.toLowerCase();yap(k?'kaydet':'ekle',v,()=>{kim=null});
  };
  const acik=k&&!k.kapali;
  return[dug('Kişilere dön',()=>{kim=null;ciz(true)},'duz'),e('div',{className:'baslik'},e('h1',{tabIndex:-1},k?k.ad:'Yeni kişi'),k&&rozet(k)),yeni&&sifreKarti(),
    e('section',{className:'kart'},!k&&[e('label',{htmlFor:'yad',style:'margin-top:0'},'Ad'),ad],
      e('h2',k?{}:{style:'margin-top:20px'},'Programlar'),e('div',{className:'sec'},d.programlar.map((p,i)=>e('label',{},sec[i],p.ad+(p.kilitli?'':' (henüz göremez)')))),uy,
      e('label',{htmlFor:'ygun'},'Son gün (boşsa süresiz)'),e('div',{className:'dizi',style:'margin-top:0'},gun,dug('1 ay',()=>ay(1),'duz'),dug('3 ay',()=>ay(3),'duz'),dug('1 yıl',()=>ay(12),'duz'),dug('Süresiz',()=>{gun.value=''},'duz')),
      e('p',{className:'uyar',role:'alert'}),e('div',{className:'dizi'},dug(k?'Kaydet':'Ekle',kaydet),dug('Vazgeç',()=>{kim=null;ciz(true)},'ikinci'))),
    k&&e('section',{className:'kart'},e('h2',{},`Bilgisayarlar ${k.bilgisayarlar.length} / ${d.enCok}`),k.bilgisayarlar.length?k.bilgisayarlar.map(b=>e('div',{className:'bil'},e('span',{},b.ad+(b.son?', son görülme '+tarih(b.son):'')+Object.entries(b.surumler||{}).map(([p,s])=>', '+pad(p)+' '+s).join('')),dug('Çıkar',async()=>{if(await sor(b.ad+' listeden çıkarılsın mı? O bilgisayardaki EraHub oturumu kapanır.','Çıkar'))yap('cikar',{ad:k.ad,bilgisayar:b.kimlik})},'duz kir'))):e('p',{},'Henüz bir bilgisayarda girmedi.')),
    k&&e('section',{className:'kart'},e('h2',{},'Erişim'),e('p',{},k.kosul?'Deneme koşullarını kabul etti: '+tarih(k.kosul.slice(0,10))+k.kosul.slice(10):'Deneme koşullarını henüz kabul etmedi.'),e('div',{className:'dizi'},
      dug('Yeni geçici şifre',async()=>{if(await sor(k.ad+' için yeni geçici şifre verilsin mi? Eski şifresi hemen geçersiz olur ve açık oturumları kapanır.','Yeni şifre ver'))yap('gecici',{ad:k.ad})},'ikinci'),
      acik?dug('Erişimi kapat',async()=>{if(await sor(k.ad+' kapatılsın mı? Hemen yeni bir şey indiremez. Kurulu programları da en geç 30 günde durur.','Kapat'))yap('kapat',{ad:k.ad})},'ikinci kir'):dug('Yeniden aç',()=>yap('ac',{ad:k.ad}),'ikinci')))];
}
function ciz(odak){
  const logo=document.querySelector('main svg').cloneNode(true);
  kutu.replaceChildren(e('div',{className:'ust'},logo,e('b',{},'EraHub yönetim'),dug('Çıkış',async()=>{const p=iste('cikis').catch(()=>{});bitir('Çıkış yapıldı.');await p},'ikinci')),...(kim===null?liste():ayrinti()).flat().filter(Boolean));
  if(odak){scrollTo(0,0);kutu.querySelector(yeni?'.yeni h2':'h1').focus({preventScroll:true})}
}
// Sunucu 15 dakika işlem gelmeyince oturumu bitirir; sayfa da aynı anda ekranı boşaltır, bir dakika kala sorar.
function bekle(){
  const kalan=d.bosDk*6e4-(Date.now()-son);let b=kutu.querySelector('.bant');
  if(kalan<=0)bitir('Bir süre işlem yapılmadığı için oturum kapandı.');
  else if(kalan<6e4&&!b)kutu.prepend(e('div',{className:'bant',role:'status'},'Oturum bir dakika içinde kapanacak.',dug('Devam et',async()=>{try{await iste('liste');kutu.querySelector('.bant')?.remove()}catch(x){if(x.message)goster(x.message)}})));
}
window.yonetAc=(k,a,durum)=>{kok=k;anahtar=a;d=durum;kim=yeni=null;son=Date.now();clearInterval(saat);saat=setInterval(bekle,5000);document.body.classList.add('yonet');document.body.append(kutu);ciz(true)};
if(top!==self&&!window.DENEME)document.body.replaceChildren();
})();
