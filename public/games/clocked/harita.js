'use strict';

// Dakkafon atlası. Yalnızca bölge veya seçim değişince çizilir.
// Sokak koordinatları tabela ve kapılara aittir. Yakın kapıların işaretleri
// küçük ekranda üst üste gelmesin diye ayrı birer kılavuzla bağlanır.
const ONERI_HARITA={gen:228,yuk:108};
const Harita=(()=>{
  if(SADE) return;
  const {gen,yuk}=ONERI_HARITA;
  const baslik={akrep:'Akrep Sokağı',kopru:'Mühlet Köprüsü',ebediye:'Ebediye',kule:'Saat Kulesi'};
  const gece='#0b0d2c',sis='#625080',su='#62eada',kehribar='#ffbf67',pembe='#ff5e9b';
  const konum=x=>6+Math.round(x*(gen-12)/MAP.w);

  function boyalar(c){
    const g=c.getContext('2d');
    function p(x,y,w,h,renk){
      g.fillStyle=renk;
      g.fillRect(Math.round(x),Math.round(y),w,h);
    }
    function l(x,y,u,v,renk){
      const n=Math.max(Math.abs(u-x),Math.abs(v-y),1);
      for(let i=0;i<=n;i++)p(x+(u-x)*i/n,y+(v-y)*i/n,1,1,renk);
    }
    function daire(x,y,r,renk){
      for(let i=-r;i<=r;i++){
        const j=Math.floor(Math.sqrt(r*r-i*i));
        p(x-j,y+i,1+j*2,1,renk);
      }
    }
    // Her bölgenin ayrı ufku ve yansıması var. Desenler sabit.
    function sema(renkler,zemin,uzak){
      renkler.forEach((r,i)=>p(0,i*12,gen,12,r));
      for(let i=0;i<52;i++)p((i*73)%gen,i*27%zemin,1,1,i%4?sis:su);
      for(let x=0;x<gen;x+=9){
        const y=zemin-8-(x*7)%23;
        p(x,y,9,zemin-y,uzak);
        p(x+1,y-2,4,2,uzak);
        for(let j=1;j<zemin-y;j+=4)p(x+2+(x+j)%4,y+j,2,1,(x+j)%8?sis:kehribar);
      }
    }
    function deniz(y){
      p(0,y,gen,yuk-y,'#121c42');
      const renk=['#233363','#176074','#6c3d66','#385187','#9c4f73'];
      for(let i=0;i<152;i++){
        const x=(i*67)%gen,z=y+(i*31)%(yuk-y);
        p(x,z,2+(i*3)%11,1,renk[(i+Math.floor(x/25))%renk.length]);
      }
    }
    function saat(x,y,r){
      daire(x,y,r+2,gece);daire(x,y,r+1,kehribar);daire(x,y,r,'#4c233f');
      for(let j=0;j<12;j++)p(x+(r-1)*Math.cos(j*Math.PI/6),y+(r-1)*Math.sin(j*Math.PI/6),1,1,'#ffe39c');
      p(x,y,r-1,1,'#fff8da');l(x,y,x-2,y+3,'#fff8da');
    }
    return {p,l,daire,sema,deniz,saat};
  }

  function akrep({p,l,sema,saat}){
    sema(['#231345','#42235a','#854068','#bf566f'],43,'#29224d');
    p(0,43,gen,65,'#261d42');
    function blok(x,taban,w,h,n){
      const y=taban-h,duvar=['#574172','#493e76','#704671','#534e86'][n%4];
      p(x,y,w,h,gece);p(x+1,y+2,w-4,h-3,duvar);
      p(x,y,w,1,'#a06391');p(x+3,y-3,4,3,'#241934');
      if(n%3===1){
        p(x+7,y-8,1,8,gece);
        p(x+4,y-6,8,1,gece);
        l(x+7,y-4,x+w+5,y-2,gece);
      }
      for(let i=3;i<w-4;i+=5)for(let j=y+4;j<taban-7;j+=6){
        p(x+i,j,3,4,gece);
        if((i+j+n)%3)p(x+i,j,2,3,j%2?'#ffbc65':'#76bcde');
      }
      p(x+3,taban-6,w-7,5,'#211934');
      p(x+4,taban-6,w-9,1,[pembe,kehribar,su][n%3]);
    }
    const calles=[0,35,57,71,90,105,122,149,166,191,206,228];
    for(let i=1;i<calles.length;i++)blok(calles[i-1],43,calles[i]-calles[i-1],15+i*7%17,i);
    for(let j=0;j<6;j++)p(39+j*2,36,2,3,j%2?'#ffb249':'#951d5a');
    saat(80,35,4);
    for(let j=0;j<3;j++)p(174,38+j,11,1,j%2?'#45436b':'#666082');
    p(0,43,gen,3,'#524572');p(0,45,gen,1,'#8c6c96');
    p(0,47,gen,10,'#181734');p(0,57,gen,1,sis);
    for(let i=0;i<gen;i+=10)p(i,51,5,1,'#756479');
    for(const x of [11,79,148,217]){
      p(x-5,58,10,35,'#3f3459');
      for(let i=47;i<57;i+=3)p(x-3,i,7,1,'#ac9da9');
    }
    for(const x of [17,37,57,86,106,131,155,175,195])blok(x,86,16,12+x*2%9,x);
    for(let i=0;i<4;i++)p(109+i*2,80,1,5,'#ed7155');
    p(0,86,gen,2,sis);p(0,93,gen,13,'#121633');
    for(let i=0;i<gen;i+=8)p(i,99,4,1,'#534467');
    for(const x of [27,64,126,172,209]){
      p(x,49,1,10,gece);p(x-2,48,5,1,kehribar);
      p(x,53,2,1,'#934969');p(x-1,55,3,1,'#7f415d');
    }
  }

  function kopru({p,l,sema,deniz,daire}){
    sema(['#121337','#222055','#532958','#85416b','#d4737f'],58,'#292347');
    daire(171,16,9,'#ffca74');daire(175,13,8,'#2a2051');
    deniz(61);
    for(const x of [45,182]){
      for(let i=0;i<16;i++){
        const y=60+i*3;
        p(x-5+(i*5%7),y,4+i%5,1,i%2?'#ad5872':'#eda962');
      }
      p(x-4,15,8,66,gece);p(x-3,17,2,60,'#a15274');
      p(x+2,17,1,60,'#805077');p(x-6,71,12,10,'#141430');
      p(x-5,15,10,2,'#ce7094');p(x-1,11,2,4,'#ff596d');
    }
    for(let x=0;x<gen;x++){
      const r=x<45?45-x:x>182?x-182:Math.min(x-45,182-x);
      const y=16+Math.floor(34*(1-(1-r/69)**2));
      if(x%7===0)p(x,y,1,57-y,'#6c567a');
      p(x,y,1,2,'#f9b376');
    }
    p(0,56,gen,13,gece);p(0,57,gen,2,'#685f8e');p(0,59,gen,5,'#30345f');
    for(let i=0;i<gen;i+=8){
      p(i,61,4,1,'#dbadb1');p(i,67,4,1,su);
      l(i,69,i+3,73,gece);l(i+3,73,i+7,69,gece);
    }
    p(105,47,18,12,'#42254b');p(103,46,22,2,kehribar);
    p(107,49,14,5,su);p(113,49,2,5,gece);p(123,56,10,2,'#ff6f74');
    p(20,89,21,3,gece);p(24,85,13,4,'#72456a');p(27,86,7,2,kehribar);
    p(29,81,2,4,gece);p(19,94,23,1,'#d76c81');
  }

  function ebediye({p,l,sema,deniz,daire}){
    sema(['#235981','#4185a4','#7ebaba','#d8cfaa','#f3d9b9'],64,'#3a5777');
    deniz(74);
    for(let i=0;i<gen;i+=27){
      const y=10+i*13%27;
      p(i+4,y,23,46-y,'#263959');p(i+2,y+2,22,46-y,'#82cbd4');
      p(i+2,y,22,2,'#f4f4c0');p(i+9,y-4,10,4,'#ccf0e1');
      for(let j=y+4;j<43;j+=4)p(i+4,j,18,2,'#36698d');
      l(i+9,y+2,i+5,42,'#9adadb');
    }
    p(0,46,gen,28,'#536887');p(0,47,gen,2,'#ffd997');
    p(0,50,gen,13,'#2e4768');p(0,63,gen,2,su);
    for(let i=0;i<gen;i+=17){
      p(i,56,8,1,'#90bace');p(i,65,6,8,'#6686a6');
      p(i+4,64,2,8,'#cddecd');
    }
    for(const x of [13,55,96,122,163,193]){
      p(x,39,2,9,'#183954');daire(x+1,38,4,'#0f4858');daire(x,36,3,'#52bd99');
    }
    for(const x of [73,138,204]){
      p(x-15,72,30,11,'#213657');p(x-12,77,24,7,'#162d4c');
      p(x-15,71,30,2,'#ffdfa2');p(x-12,75,24,1,su);
      p(x-8,86,15,1,'#73adb4');
    }
  }

  function kule({p,l,sema,daire,saat}){
    sema(['#1a112d','#301636','#441b3c','#6a2543','#843950','#ad5459','#d77762','#fcac6b'],97,'#302041');
    p(0,97,gen,11,gece);
    for(let i=0;i<5;i++)p(73-i*4,96+i*2,82+i*8,1,'#b65e56');
    for(const x of [22,195]){
      for(const y of [28,62]){
        daire(x,y,12,'#581e35');daire(x,y,9,'#341031');
        for(let i=0;i<8;i++){
          const t=i*Math.PI/4;
          l(x,y,x+Math.round(14*Math.cos(t)),y+Math.round(14*Math.sin(t)),'#98565c');
        }
        daire(x,y,3,'#bc6460');
      }
    }
    for(let y=0;y<14;y++)p(113-2*y,y,2+y*4,1,'#331630');
    p(80,13,68,83,gece);p(85,14,58,80,'#53213a');
    for(const x of [81,86,139,144]) p(x,14,2,82,'#cf815a');
    for(let i=0;i<4;i++){
      const y=16+i*20;
      p(79,y-2,70,2,kehribar);p(91,y,46,17,'#241334');
      for(const x of [92,128]){
        p(x,y+2,7,13,'#a3454d');p(x+1,y+3,5,8,'#ffb758');
        p(x+3,y+3,1,8,'#a3454d');
      }
      p(102,y+1,24,16,'#682443');p(104,y+3,20,14,'#311328');
    }
    saat(114,19,10);
    for(let i=0;i<3;i++)p(111,51-i*4,6,3,'#ee9663');
    p(112,79,4,14,kehribar);
  }

  function isaret(bolge,yer){
    const x=konum(yer.x),id=yer.id;
    if(bolge==='kopru')return [114,31,114,47];
    if(bolge==='kule'){
      const kat=Number(id.slice(-1));
      return [kat%2?55:173,85-kat*22,kat%2?79:148,84-kat*20];
    }
    if(bolge==='ebediye')return yer.y>180?[x,84,x,71]:[x,23,x,46];
    if(id==='ev')return [15,26,x,43];
    if(id==='hatice')return [37,13,x,43];
    if(id==='mektup')return [35,60,x,43];
    if(id==='bakkal')return [56,36,x,43];
    if(yer.y>200)return [x,76,x,86];
    return [x,20,x,43];
  }

  // Semtlerin haritası sokağın kendi küçültülmüş resmidir.
  const olcek=d=>[gen/d.map.w,yuk/(d.map.h-22)];
  function semtCiz({p},c,bolge){
    const d=Semt.dunyasi(bolge),g=c.getContext('2d');
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    g.drawImage(d.cv,0,0,d.map.w,d.map.h-22,0,0,gen,yuk);
    const [kx,ky]=olcek(d);
    p(0,0,gen,yuk,'rgba(10,6,24,.25)');
    for(const i of d.isiklar)p(i.x*kx-1,i.y*ky-1,2,2,i.col);
    for(const t of d.tabelalar)p(t.x*kx,t.y*ky,Math.max(3,t.w*kx),2,t.col);
  }
  function semtIsaret(bolge,yer){
    const d=Semt.dunyasi(bolge),[kx,ky]=olcek(d),x=clamp(yer.x*kx,10,gen-10),v=yer.y*ky;
    return [x,yer.y>250?v+15:yer.y>180?v+13:Math.max(10,v-19),x,v];
  }

  function ciz(api,bolge,yerler,secili,sec){
    const alan=document.createElement('div');
    alan.className='atlasHarita';
    alan.dataset.bolge=bolge;
    alan.setAttribute('role','group');
    alan.setAttribute('aria-label',(baslik[bolge]||Semt.ad(bolge))+' haritası');
    const c=document.createElement('canvas');
    c.width=gen;c.height=yuk;
    c.setAttribute('aria-hidden','true');
    alan.append(c);
    const firca=boyalar(c);
    const semt=Semt.var(bolge);
    if(semt) semtCiz(firca,c,bolge); else ({akrep,kopru,ebediye,kule})[bolge](firca);
    yerler.forEach((yer,i)=>{
      const [x,y,u,v]=semt?semtIsaret(bolge,yer):isaret(bolge,yer);
      const b=document.createElement('button');
      b.type='button';
      b.dataset.nokta=yer.id;
      b.className=yer.biliniyor?(yer.acik?'acik':'kapali'):'bilinmeyen';
      b.classList.toggle('burada',!!yer.burada);
      b.setAttribute('aria-pressed',String(secili===yer.id));
      const ad=yer.biliniyor?yer.ad:'Bilinmeyen yer';
      b.setAttribute('aria-label',(i+1)+'. '+ad+(yer.burada?' · Buradasın':''));
      b.title=ad;
      b.style.left=x/gen*100+'%';b.style.top=y/yuk*100+'%';
      const etiket=document.createElement('span');
      etiket.textContent=yer.biliniyor?String(i+1):'?';
      b.append(etiket);
      b.onclick=()=>sec(yer.id);
      if(!yer.biliniyor)firca.p(Math.max(0,u-8),v-16,17,17,'#060820cd');
      firca.l(x,y,u,v,gece);
      firca.p(u-1,v-1,3,3,yer.biliniyor?kehribar:'#5d5b88');
      alan.append(b);
    });
    api.ekle(alan);
  }
  return {ciz};
})();
