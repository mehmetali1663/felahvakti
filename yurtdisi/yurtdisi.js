// Yurt Dışı: yaşadığın şehrin ve memleketin iftarı yan yana, canlı geri sayımla
{const G=864e5,BAS=Date.UTC(2027,1,8),el=i=>document.getElementById(i),p=n=>String(n).padStart(2,0),sa=m=>p(Math.floor(m/60))+':'+p(m%60);
const simdi=()=>Date.now()+(window.KAY||0),sade=x=>x.toLocaleLowerCase('tr').replace(/[çğıöşüâ]/g,c=>'cgiosua'['çğıöşüâ'.indexOf(c)]);
const gunAd=(n,o={day:'numeric',month:'long'})=>new Date(BAS+n*G).toLocaleDateString('tr-TR',{...o,timeZone:'UTC'});
const sure=m=>{const a=Math.floor(m/60),b=m%60;return[a&&a+' saat',(b||!a)&&b+' dakika'].filter(Boolean).join(' ')},say=s=>p(Math.floor(s/3600))+':'+p(Math.floor(s/60)%60)+':'+p(s%60);
// Bir anın, verilen saat dilimindeki UTC farkı (ms); yaz saati de hesaba girer
const FM={},fark=(t,tz)=>{const f=FM[tz]??=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'}),q={};for(const{type,value}of f.formatToParts(t))q[type]=+value;return Date.UTC(q.year,q.month-1,q.day,q.hour,q.minute,q.second)-Math.floor(t/1e3)*1e3};
const an=(n,m,tz)=>{const y=BAS+n*G+m*6e4;return y-fark(y-fark(y,tz),tz)};   // n. günün m. dakikası, gerçek an
for(const s of Object.values(SEHIR))s.g=s.v.split(',').map(x=>x.split(' ').map(y=>{const[a,b]=y.split(':');return a*60+ +b}));
let sec={s:Object.keys(SEHIR)[0],il:'İstanbul',ilce:''};
try{const i=localStorage.getItem('fv-il');if(C[i])sec.il=i;const k=JSON.parse(localStorage.getItem('fv-yd'));if(k&&SEHIR[k.s]&&C[k.il])sec=k}catch{}
const SABIT=document.documentElement.dataset.sehir;if(SEHIR[SABIT])sec.s=SABIT;
const sakla=()=>{try{localStorage.setItem('fv-yd',JSON.stringify(sec))}catch{}};
const TR='Europe/Istanbul';let V=null,D=null;const mem=()=>sec.ilce||sec.il;
const coz=s=>Array.from({length:29},(_,n)=>[0,4].map(j=>parseInt(s.substr((38+n)*12+j*2,2),36)+120));
const gruplar={};for(const[k,s]of Object.entries(SEHIR))(gruplar[s.ulke]??=[]).push([k,s.ad]);
el('ys').innerHTML=Object.entries(gruplar).map(([u,l])=>`<optgroup label="${u}">${l.map(([k,a])=>`<option value="${k}">${a}</option>`).join('')}</optgroup>`).join('');el('ys').value=sec.s;
el('mi').innerHTML=Object.keys(C).map(x=>`<option>${x}</option>`).join('');el('mi').value=sec.il;
const ilceler=()=>{el('mc').innerHTML='<option value="">İlçe seç</option>';for(const x of D?D.ilce:[])el('mc').add(new Option(x[0],x[0]));el('mc').value=sec.ilce};
const uygula=()=>{const x=D.ilce.find(x=>x[0]==sec.ilce);if(!x)sec.ilce='';V=coz(D.v[x?x[1]:0]);ilceler();sakla();ciz(1)};
const yukle=async()=>{const il=sec.il;D=V=null;el('kart').classList.add('bek');try{const r=await fetch('/vakit/'+sade(il)+'.json');if(!r.ok)throw 0;const d=await r.json();if(il!=sec.il)return;D=d;el('hata').hidden=true;uygula();el('kart').classList.remove('bek')}catch{if(il==sec.il){el('hata').hidden=false;setTimeout(()=>{if(il==sec.il&&!D)yukle()},8e3)}}};
el('ys').onchange=()=>{sec.s=el('ys').value;sakla();if(SABIT)location.href='/yurtdisi/'+sec.s+'/';else ciz(1)};el('mi').onchange=()=>{sec.il=el('mi').value;sec.ilce='';ilceler();yukle()};el('mc').onchange=()=>{sec.ilce=el('mc').value;if(D)uygula()};
let son='';
function ciz(hepsi){if(!V)return;const S=SEHIR[sec.s],t=simdi(),yer=t+fark(t,S.tz),n0=Math.floor((yer-BAS)/G),n=Math.min(28,Math.max(0,n0)),icinde=n0>=0&&n0<29;
 const mi=an(n,V[n][1],TR),si=an(n,S.g[n][1],S.tz),ss=an(n,S.g[n][0],S.tz),f=Math.round((si-mi)/6e4),M=mem(),kal=x=>Math.max(0,Math.ceil((x-t)/1e3));
 const a=sec.s+M+n0;if(hepsi||a!=son){son=a;
  el('gun').textContent=icinde?`Bugün, ${gunAd(n)} ${gunAd(n,{weekday:'long'})}`:n0<0?'İlk iftar, 8 Şubat Pazartesi':'Son iftar, 8 Mart Pazartesi';
  el('ma').textContent=M;el('ms').textContent=sa(V[n][1]);el('sa').textContent=S.ad;el('ss').textContent=sa(S.g[n][1]);
  const sf=Math.round((fark(mi,TR)-fark(mi,S.tz))/36e5);el('acik').textContent=`${S.ad} ${sa(S.g[n][1])}, Türkiye saatiyle ${new Date(si+fark(si,TR)).toISOString().slice(11,16)} eder. Türkiye ${sf} saat ileride.`;
  el('h2').textContent=`${S.ad} ve ${M}, 29 günün iftarı`;el('tm').textContent=M;
  el('tb').innerHTML=S.g.map((v,i)=>{const d=Math.round((an(i,v[1],S.tz)-an(i,V[i][1],TR))/6e4);return`<tr class="${i==25?'ka ':''}${icinde&&i==n?'bu':''}"><td>${gunAd(i)}<small>${gunAd(i,{weekday:'long'})}${i==25?', Kadir Gecesi':''}</small></td><td>${sa(v[0])}</td><td>${sa(v[1])}</td><td>${sa(V[i][1])}</td><td>${d>=0?'+':'-'}${Math.floor(Math.abs(d)/60)}:${p(Math.abs(d)%60)}</td></tr>`}).join('');
  el('wa').href='https://wa.me/?text='+encodeURIComponent(`${icinde?'Bugün':'İlk gün'} iftar ${M} ${sa(V[n][1])}, ${S.ad} ${sa(S.g[n][1])}. Sen de memleketinle yan yana gör: https://felahvakti.com/yurtdisi/${SABIT?SABIT+'/':''}`)}
 const once=f>=0?`${M} açtıktan ${sure(f)} sonra sen açıyorsun`:`Sen ${M} açmadan ${sure(-f)} önce açıyorsun`;let b,h,c,md='Türkiye saatiyle',sd=S.ad+' saatiyle';
 if(!icinde){b=n0<0?'Ramazan’a kalan':'';h=n0<0?-n0+' gün':'';c=once+'.'}
 else{const ma=t>=mi,ben=t>=si;md=ma?'Açtı':say(kal(mi))+' kaldı';sd=ben?'Açtın':say(kal(si))+' kaldı';
  if(t<ss)b='Sahurunun bitmesine',h=say(kal(ss)),c=once+'.';
  else if(!ben)b='İftarına kalan',h=say(kal(si)),c=ma?`${M} orucunu açtı, sıra sende.`:once+'.';
  else if(n<28)b='Yarınki sahurun bitmesine',h=say(kal(an(n+1,S.g[n+1][0],S.tz))),c=ma?'Allah kabul etsin.':`${M} henüz açmadı.`;
  else b='',h='',c='Allah kabul etsin. Hayırlı bayramlar.';
  el('mk').classList.toggle('ok',ma);el('sk').classList.toggle('ok',ben)}
 if(!icinde)el('mk').classList.remove('ok'),el('sk').classList.remove('ok');
 el('gb').textContent=b;el('gs').textContent=h;el('ger').hidden=!h;el('cum').textContent=c;el('md').textContent=md;el('sd').textContent=sd}
window.yenidenCiz=()=>ciz(1);ilceler();yukle();setInterval(ciz,1e3)}
