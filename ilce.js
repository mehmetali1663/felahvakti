// İlçe sayfaları: bugünün vakitleri, canlı geri sayım, imsakiyeyi resim olarak kaydetme
{const G=864e5,BAS=Date.UTC(2027,1,8),p=n=>String(n).padStart(2,0),sa=m=>p(Math.floor(m/60))+':'+p(m%60),el=i=>document.getElementById(i),AD=ILCE.ad;C[AD]=ILCE.konum;
let YV='';const gun=g=>{const n=(g-BAS)/G;const k=(g-Date.UTC(2027,0,1))/G;return n>=0&&n<29?ILCE.v[n]:YV&&k>=0&&k<365?[0,1,2,3,4,5].map(j=>parseInt(YV.substr(k*12+j*2,2),36)+120):times(new Date(g).toISOString().slice(0,10),AD)};
let son='';const ciz=()=>{const t=Date.now()+108e5,g=Math.floor(t/G)*G,n=(g-BAS)/G,v=gun(g),s=Math.floor((t-g)/1e3),k=v.findIndex(x=>x*60>s);
let b,h;if(n>=0&&n<29&&s<v[0]*60)b='Sahurun bitmesine kalan',h=v[0]*60-s;else if(n>=0&&n<29&&s<v[4]*60)b='İftara kalan',h=v[4]*60-s;else if(n>=-1&&n<28)b=n<0?'İlk sahurun bitmesine kalan':'Sahurun bitmesine kalan',h=86400-s+ILCE.v[n+1][0]*60;
if(h!=null)el('gb').textContent=b,el('gs').textContent=p(Math.floor(h/3600))+':'+p(Math.floor(h/60)%60)+':'+p(h%60);else if(n<0)el('gb').textContent='Ramazan’a kalan',el('gs').textContent=-n+' gün';else el('ger').hidden=true;
const a=g+'/'+k;if(a==son)return;son=a;
if(n>=0&&n<29){const q=document.querySelectorAll('.iki div');q.forEach((e,i)=>e.innerHTML=(i?'Bugün iftar':'Bugün imsak')+`<b>${sa(v[i?4:0])}</b>`+new Date(g).toLocaleDateString('tr-TR',{day:'numeric',month:'long',timeZone:'UTC'}))}
el('bt').textContent=new Date(g).toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric',weekday:'long',timeZone:'UTC'});
el('bug').innerHTML=['İmsak','Güneş','Öğle','İkindi','Akşam','Yatsı'].map((x,i)=>`<li${i==k?' class="si"':''}>${x}<b>${sa(v[i])}</b></li>`).join('');
for(const r of document.querySelectorAll('tr[data-g]'))r.classList.toggle('bu',+r.dataset.g==n)};ciz();setInterval(ciz,1e3);
fetch('/vakit/'+ILCE.il+'.json').then(r=>r.json()).then(d=>{YV=d.v[d.ilce.find(x=>x[0]==AD)[1]];son='';ciz()}).catch(()=>{});
el('res').onclick=async()=>{await document.fonts.ready;const c=document.createElement('canvas'),W=c.width=1080,H=c.height=1920,x=c.getContext('2d'),y=(s,X,Y,f,r,a='left')=>{x.font=f;x.fillStyle=r;x.textAlign=a;x.fillText(s,X,Y)},M='Mukta,sans-serif';
x.fillStyle='#08191b';x.fillRect(0,0,W,H);x.fillStyle='#0f3a3e';x.fillRect(0,0,W,250);
y(AD+' imsakiyesi',W/2,118,'72px Marcellus,serif','#f5eedd','center');y('Ramazan 2027, '+ILCE.ilad,W/2,190,'38px '+M,'#f3d48c','center');
const K=[64,370,515,655,795,930],B=['Tarih','İmsak','Öğle','İkindi','İftar','Yatsı'];B.forEach((b,i)=>y(b,K[i]+(i?40:0),310,'600 30px '+M,'#b3c2bb',i?'center':'left'));
ILCE.v.forEach((v,i)=>{const Y=362+i*50,d=new Date(BAS+i*G);if(i==25||i%2){x.fillStyle=i==25?'#3a2a12':'#0c2629';x.fillRect(40,Y-36,W-80,50)}
y(d.toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'short',timeZone:'UTC'})+(i==25?', Kadir G.':''),K[0],Y,'30px '+M,'#f5eedd');[v[0],v[2],v[3],v[4],v[5]].forEach((m,j)=>y(sa(m),K[j+1]+40,Y,(j==0||j==3?'600 ':'')+'32px '+M,j==0||j==3?'#f3d48c':'#f5eedd','center'))});
y('felahvakti.com',W/2,1868,'600 42px '+M,'#f3d48c','center');
const blob=await new Promise(r=>c.toBlob(r)),ad=ILCE.slug+'-imsakiye-2027.png',f=new File([blob],ad,{type:'image/png'});
if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return}catch(e){if(e.name=='AbortError')return}
const l=document.createElement('a');l.href=URL.createObjectURL(blob);l.download=ad;l.click();setTimeout(()=>URL.revokeObjectURL(l.href),6e4)}}
