// iPhone'da ana ekrandan açılınca print() çalışmaz: imsakiyeyi resim yapıp paylaşım menüsünü açar (orada Yazdır da var)
if(navigator.standalone===true&&self===top){
  const resim=()=>{
    const tb=document.querySelector('#tb2')?.closest('table')||document.querySelector('.tb table');if(!tb)return null;
    const ad=document.getElementById('ibs')?.textContent.split(':')[0]||document.querySelector('h1').textContent.split(/ iftar| imsakiye| Ramazan/)[0].trim();
    const th=[...tb.querySelectorAll('thead th')].map(x=>x.textContent.trim()),bul=k=>th.indexOf(k),ayri=bul('Tarih')>=0;
    const SU=['İmsak','Güneş','Öğle','İkindi','İftar','Yatsı'].filter(k=>bul(k)>=0),X=[520,645,770,895,1020,1145];
    const c=document.createElement('canvas');c.width=1240;c.height=1754;const x=c.getContext('2d'),F=(w,s,f='Mukta')=>{x.font=`${w} ${s}px ${f},sans-serif`},Y=(m,a,b,r,h='left')=>{x.fillStyle=r;x.textAlign=h;x.fillText(m,a,b)};
    x.fillStyle='#fff';x.fillRect(0,0,1240,1754);x.fillStyle='#0f3a3e';x.fillRect(0,0,1240,190);
    F(400,62,'Marcellus');Y(ad,70,92,'#f5eedd');F(500,31);Y('Ramazan 2027 imsakiyesi',70,145,'#f3d48c');F(400,40,'Marcellus');Y('Felah Vakti',1170,92,'#f3d48c','right');F(500,27);Y('felahvakti.com',1170,143,'#f5eedd','right');
    F(600,26);Y('Gün',70,240,'#46605c');SU.forEach((k,i)=>Y(k,X[i]+25,240,k=='İmsak'||k=='İftar'?'#8a5a10':'#46605c','right'));
    [...tb.querySelectorAll('tbody tr')].slice(0,29).forEach((r,i)=>{const d=[...r.cells],h=262+i*49,y=h+34,k=i==25;if(k||i%2==0){x.fillStyle=k?'#f6e2ae':'#f1f5f3';x.fillRect(50,h,1140,49)}
      F(600,27);Y(String(i+1),105,y,'#8a5a10','right');const g=new Date(Date.UTC(2027,1,8+i)),o=a=>g.toLocaleDateString('tr-TR',{timeZone:'UTC',...a});F(500,27);Y(o({day:'numeric',month:'long'}),130,y,'#111');F(400,24);Y(k?'Kadir Gecesi':o({weekday:'long'}),275,y,'#46605c');
      SU.forEach((s,j)=>{const on=s=='İmsak'||s=='İftar';F(on?600:400,27);Y((d[bul(s)]?.textContent||'').trim(),X[j]+25,y,on?'#8a5a10':'#111','right')})});
    F(400,23);Y('Saatler Diyanet’in 2027 vakitlerine göredir.   9 Mart Salı: Ramazan Bayramı',70,1725,'#46605c');return{c,ad}};
  const goster=u=>{const d=document.createElement('div');d.setAttribute('role','dialog');d.style.cssText='position:fixed;inset:0;z-index:9999;background:#08191bf2;overflow:auto;padding:70px 16px 40px;text-align:center;color:#f5eedd';d.innerHTML='<p style="margin:0 0 12px">Resme basılı tut, sonra kaydet ya da paylaş.</p><img alt="İmsakiye" style="width:100%;max-width:620px;border-radius:10px"><p><button type="button" style="min-height:48px;padding:8px 28px;border:0;border-radius:99px;background:#e8cd92;color:#231805;font:600 17px Mukta,sans-serif">Kapat</button></p>';d.querySelector('img').src=u;d.querySelector('button').onclick=()=>d.remove();document.body.append(d)};
  window.print=()=>{const r=resim();if(!r)return;const u=r.c.toDataURL('image/png');try{const b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);const f=new File([a],'Ramazan-2027-imsakiyesi.png',{type:'image/png'});
    if(navigator.canShare?.({files:[f]})){navigator.share({files:[f]}).catch(e=>{if(e.name!='AbortError')goster(u)});return}}catch{}goster(u)};
  for(const e of document.querySelectorAll('#yaz,[onclick="print()"]'))e.textContent='Yazdır veya paylaş';
}
