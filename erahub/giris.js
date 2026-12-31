// Ad ve şifreyi yalnız adres.json'daki sunucu denetler; EraHub.exe de oradan iner.
// Yönetici girerse ve hpMax'te açılmışsa telefondaki kod sorulur, yönetim ekranı (yonet.js) ancak ondan sonra yüklenir.
const $=i=>document.getElementById(i);
// Başka bir sitenin içine gömülürse açılmaz: şifre ve kod yalnız kendi adresinde yazılır.
if(top!==self&&!window.DENEME){document.body.replaceChildren();throw Error('gömülü açılmaz')}
const KAPALI='Bağlantı kurulamadı. Biraz sonra yeniden dene. Kod: W10';
const YANLIS={401:'Ad veya şifre yanlış.',403:'Ad veya şifre yanlış.',404:'EraHub henüz yayınlanmamış.',410:'Girişin kapatılmış ya da süresi bitmiş. Hesabı sana veren kişiye sor.',429:'Çok fazla yanlış deneme oldu. 15 dakika sonra yeniden dene.'};
let kok='',oturum=null,yaz=null;
async function iste(u,o,m=YANLIS){let r;try{r=await fetch(u,o)}catch{throw Error(KAPALI)}
  if(r.ok)return r;
  throw Object.assign(Error(m[r.status]||KAPALI),{kod:r.status})}
function goster(a){$('sifre').type=a?'text':'password';$('goz').setAttribute('aria-pressed',a);$('goz').title=a?'Şifreyi gizle':'Şifreyi göster'}
function birak(){if(oturum)fetch(kok+'cikis',{method:'POST',headers:{Authorization:'Bearer '+oturum}}).catch(()=>{});oturum=null;yaz=null}
async function indir(){
  const x=await(await iste(kok+'EraHub.exe',{headers:{Authorization:'Bearer '+oturum}})).blob();birak();
  const l=document.createElement('a');l.href=URL.createObjectURL(x);l.download='EraHub.exe';document.body.append(l);l.click();l.remove();
  $('sifre').value='';$('f').hidden=$('k').hidden=true;$('son').hidden=false;$('son').querySelector('h1').focus();
}
function yukle(){return window.yonetAc?Promise.resolve():new Promise((t,h)=>{
  const c=document.createElement('link');c.rel='stylesheet';c.href='yonet.css';document.head.append(c);
  const s=document.createElement('script');s.src='yonet.js';s.onload=()=>t();s.onerror=()=>h(Error(KAPALI));document.head.append(s)})}
$('goz').addEventListener('click',()=>{goster($('sifre').type=='password');$('sifre').focus()});
$('f').addEventListener('submit',async e=>{
  e.preventDefault();goster(false);$('hata').textContent='';$('d').disabled=true;$('d').textContent='Giriliyor...';
  try{
    kok=(await(await iste('adres.json?t='+Date.now())).json()).sunucu;
    if(!kok)throw Error('Paylaşım adresi henüz ayarlanmamış.');
    const kim={ad:$('ad').value,sifre:$('sifre').value};
    const o=await(await iste(kok+'giris',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(kim)})).json();
    oturum=o.anahtar;
    if(o.yonetim){yaz=kim;$('f').hidden=true;$('k').hidden=false;$('khata').textContent='';$('kod').value='';$('kod').focus()}
    else{$('d').textContent='İniyor...';await indir()}
  }catch(x){birak();$('hata').textContent=x.message}
  $('d').disabled=false;$('d').textContent='İndir';
});
$('yi').addEventListener('click',async()=>{
  $('khata').textContent='';$('yi').disabled=true;$('yi').textContent='İniyor...';
  try{await indir()}catch(x){$('khata').textContent=x.message}
  $('yi').disabled=false;$('yi').textContent="Yalnız EraHub'ı indir";
});
$('k').addEventListener('submit',async e=>{
  e.preventDefault();if(!yaz)return;$('khata').textContent='';$('kd').disabled=true;
  try{
    await yukle();
    const o=await(await iste(kok+'yonet/giris',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...yaz,kod:$('kod').value})},
      {...YANLIS,404:"Tarayıcıdan yönetim kapalı. EraHub'da Kişiler bölümünden açılır.",422:'Kod yanlış ya da kullanılmış. Uygulamadaki yeni kodu bekleyip yaz.'})).json();
    birak();$('sifre').value='';$('kod').value='';$('k').hidden=true;
    window.yonetAc(kok,o.anahtar,o.durum);
  }catch(x){$('khata').textContent=x.message;$('kod').select()}
  $('kd').disabled=false;
});
