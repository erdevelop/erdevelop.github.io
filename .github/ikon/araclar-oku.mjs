import fs from 'fs';
const s=fs.readFileSync('Tools.html','utf8').split('\n');
const LBl=s.find(l=>l.includes('const LB = '));
const ic=s.slice(312,520).join('\n'); const g=s.slice(524,1078).join('\n');
const f=new Function(LBl+'\n'+ic+'\n'+g+'\nreturn {ICON,G};');
const {ICON,G}=f();
const items=[];for(const grp of G) for(const it of (grp.items||[])) items.push({f:it.f,i:it.i,logo:it.logo,t:it.t&&it.t.tr,g:grp.id});
fs.writeFileSync('/tmp/ikon-tools.json',JSON.stringify({ICON,items},null,0));
console.log(Object.keys(ICON).length,items.length, items.filter(x=>x.logo).length);
