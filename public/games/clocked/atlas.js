'use strict';
// Keşif yalnız görüş mesafesinde. Yolculuk aynı geçitleri, hızı ve saati kullanır.
const ONERI_ATLAS={gorus:80, hiz:64, pay:5, kaldirim:12};
const Atlas=(()=>{
  if(SADE) return;
  const a=ONERI_ATLAS, ilkBolgeler={akrep:'Akrep Sokağı',kopru:'Mühlet Köprüsü',ebediye:'Ebediye',kule:'Kule'};
  // Açılan semtler Akrep’in hemen ardından gelir.
  const bolgeler=()=>{const {akrep,...o}=ilkBolgeler; return {akrep,...Object.fromEntries(Semt.liste().map(id=>[id,Semt.ad(id)])),...o};};
  const sokak=['ev','hatice','mektup','bakkal','saatci','kahve','depo','muhtar','depo9','gece'];
  const katlar=['Giriş','Arşiv','Tarife Kurulu','Kadran'];
  const konum=id=>G.semt?Semt.yer(G.semt,id):id==='durak'?Semt.durakAkrep:id==='hatice'?{x:KAPI.ev.x+34,y:KAPI.ev.y+4}:KAPI[id]||EB_YER[id];
  const sehir=()=>G.kule?'kule':G.ebediye?'ebediye':G.semt||'akrep';
  const yakinMi=k=>k && Math.hypot(k.x-oy.x,k.y-oy.y)<=a.gorus;
  function bul(id) {
    G.atlas??={};
    return G.atlas[id]??={};
  }
  function gor() {
    if(!G || !KAPI.ev || G.semt) return;
    if(G.kule) {
      for(let i=0;i<=G.kule.kat;i++) bul('kat'+i).not=['Giriş kayda geçti.',G.kule.belgeler.length+' belge okudun.','Cetveli gördün.','Karar masasına geldin.'][i];
      return;
    }
    for(const id of G.ebediye?Object.keys(EB_YER):[...sokak,'kopru']) if(yakinMi(konum(id))) bul(id);
  }
  function ziyareteBasla(fn) {
    const k=noktalar.find(n=>n.fn===fn);
    G.yol=null;
    if(G.semt) return;
    const id=k && (G.ebediye?Object.keys(EB_YER):[...sokak,'kopru']).find(i=>{
      const z=konum(i);
      return z && k.x===z.x && k.y===z.y;
    });
    if(!id) return;
    const gun=G.ebediye?.gun||G.gun, t=G.t, y=G.yasanan, yemek=G.yedi, taksit=G.taksit, once=G.ist.paket;
    return ()=>{
      const fark=G.t-t+(G.yasanan-y)/60;
      const ad=G.yedi&&!yemek?'Erzak aldın':G.taksit&&!taksit?'Taksit ödedin':G.ist.paket>once?
        (G.ist.paket-once)+' paket bıraktın':G.is?'İş aldın':id==='mektup'?'Postaya baktın':'Uğradın';
      bul(id).not=gun+'. gün · '+ad+(Math.abs(fark)>.01?' · '+(fark>0?'+':'−')+fmt(Math.abs(fark)):'');
    };
  }
  const hafta=h=>(h/ONERI_EBEDIYE.hafta).toFixed(3).replace('.',',')+' hafta';
  function yer(id) {
    const m=G.dk, e=ONERI_EBEDIYE, s=ONERI_SINIR;
    const bilgi={
      ev:[G.evsiz?'Kapı önü':'Ev','Elif',G.evsiz?'Gece için yer ara':'Uyu, Elif’le konuş','Uyku '+fmt(Math.max(0,1800-m)/60)],
      mektup:['Posta kutusu','Postacı uğrayıp gider','Komşulara cevap ver','Ücretsiz'],
      hatice:['Apartman önü','Hatice Teyze','Kira ve komşuluk',fmt(enf(DENGE.RENT)),'07.00–21.30',m>420&&m<1290],
      bakkal:['Bakkal','Nuri','Erzak, veresiye',fmt(enf(DENGE.FOOD))],
      saatci:['Saatçi','Kadir','Taksit, kredi','Kredi +'+fmt(DENGE.LOAN)+' · vade '+fmt(DENGE.LOAN_BACK)],
      kahve:['Kahvehane','Kahveci ve Recep','Kapışma, yazı tura','Çay '+fmt(4/60*G.fiyat)],
      muhtar:['Muhtarlık','Şükrü','Yardım, bilgi','İpucu '+fmt(EK.TIP)],
      depo:['Kargo deposu','Amir',!G.ebediye && Takvim.bayram()?'Bayram · yalnız yevmiye':'09.00’dan sonra kesinti','Yevmiye +'+fmt(DENGE.GIG_PAY),'06.00–00.00',m<1440],
      durak:['Dakkabüs durağı','Şoför','Öteki semtlere git','Bilet '+fmt(enf(ONERI_SEMT.bilet))+' · yaya bedava','06.00–23.00',m>=ONERI_SEMT.sefer[0]&&m<ONERI_SEMT.sefer[1]],
      gece:['Gece kapısı · 18+', 'Salon görevlisi','Gece vardiyası','Masa 1 sa + 15 dk','22.00–05.00',Gece.acik()],
      depo9:['Depo 9','Bekçi','Arka kapıyı yokla','Yakalanırsan '+fmt(DENGE.HEIST_FINE),'22.00–06.00',m>=1320&&!G.vurgun&&G.gun-(G.vurgunGun??-9)>EK.HEIST_COOLDOWN],
      kopru:['Gişe','Gişe memuru',Daire.uygun()?'Ebediye’ye geç':'Önce e-Vakit’ten randevu al',fmt(kopruUcreti()),'24 saat · sıra 07.14',Daire.uygun()],
      banka:['Vakit Bankası','Müdire','Vadeli hesap',hafta(e.mevduat)],
      kafe:['Kafe Sonsuz','İhsan Bey','Kahve',hafta(e.kahve)],
      muzayede:['Müzayede','İhsan Bey','Babanın saati',hafta(e.liste)],
      teras:['Çatı','Duru','Geceyi geçir',hafta(Math.max(0,1800-m)/60)],
      matbaa:['İnce Baskı','Sami','Sahte belge',hafta(s.sahte)],
      ruhsat:['Sicil Dairesi','Feride','İzin belgesi',hafta(s.izin)],
      turnike:['Kule nöbeti','Bekir','Nöbet değişimi','Beklediğin süre · 07.15']
    };
    const i=Number(id.slice(3)), kat=id.startsWith('kat');
    const [ad,kim,is,bedel,saat='24 saat',acik=true]=kat?
      [katlar[i],['Görevli','Nöbetçi yok','Kurul','Sen'][i],['Anahtarı al','Üç dosyayı oku','Cetveli incele','Karar ver'][i],
        i===0&&G.ebediye?.yol==='sahte'?ONERI_KULE.kontrol+' dk':'Ücretsiz','İçeriden',G.kule?.kat===i]:bilgi[id];
    const biliniyor=!!G.atlas?.[id], k=kat?{x:0,y:i}:id==='durak'?Semt.durakAkrep:id==='hatice'?{x:KAPI.ev.x+34,y:KAPI.ev.y+4}:KAPI[id]||EB_YER[id],
      burada=kat?G.kule?.kat===i:!!G.ebediye===!!EB_YER[id]&&!G.kule&&!G.semt&&yakinMi(k);
    return {id,ad,kim,is,bedel,saat,acik,biliniyor:biliniyor||id==='durak',burada,...k};
  }
  function rota(k) {
    const p=[];
    if(!G.ebediye) {
      const ust=MAP.b1-2, alt=MAP.t2+4, arada=oy.y>ust && oy.y<alt;
      if(arada||sokakY(k.y)!==sokakY(oy.y)) {
        const maliyet=x=>Math.abs(x-oy.x)+Math.abs(x-k.x);
        const x=arada?oy.x:GECIT.map(([l,r])=>(l+r)/2).sort((l,r)=>maliyet(l)-maliyet(r))[0];
        if(!arada) p.push([x,oy.y<alt?ust-a.kaldirim:alt+a.kaldirim]);
        p.push([x,k.y<=ust?ust-a.kaldirim:alt+a.kaldirim]);
      }
    }
    p.push([k.x,k.y]);
    return p;
  }
  let iz, hedef;
  function yon(vx,vy) {
    if(vx||vy||G.is||G.kule) {if(G.semt)iz=null;G.yol=null;return [vx,vy];}
    if(!G.yol) return [vx,vy];
    const k=konum(G.yol);
    if(!k||!G.semt&&!!G.ebediye!==!!EB_YER[G.yol]) {G.yol=null;return [0,0];}
    if(hedef!==G.yol || !iz) {hedef=G.yol; iz=rota(k);}
    while(iz.length) {
      const dx=iz[0][0]-oy.x,dy=iz[0][1]-oy.y;
      if(Math.hypot(dx,dy)>a.pay) return [dx,dy];
      iz.shift();
    }
    if(!G.semt) bul(G.yol);
    G.yol=null; iz=null;
    bildir('Geldin. '+Ayar.etiket('e')+' ile bak.');
    return [0,0];
  }
  function ekran(api) {
    gor();
    let bolge=sehir(), secili;
    function ciz(id) {
      secili=id;
      api.temizle();
      const semt=Semt.var(bolge), liste=semt?Semt.atlasListe(bolge):(bolge==='akrep'?[...sokak.filter(id=>id!=='gece'||G.gun>=ONERI_ARKA.acilis),...Semt.durakVar()?['durak']:[]]:bolge==='kopru'?['kopru']:bolge==='ebediye'?Object.keys(EB_YER):katlar.map((_,i)=>'kat'+i)).map(yer);
      const uygun=sehir()===(bolge==='kopru'?'akrep':bolge);
      for(const [b,ad] of Object.entries(bolgeler())) api.git('bolge_'+b,ad,()=>{bolge=b;ciz();}).setAttribute('aria-pressed',String(b===bolge));
      Harita.ciz(api,bolge,liste,secili,ciz);
      const k=liste.find(q=>q.id===id);
      if(k) {
        if(k.biliniyor) {
          api.yazi(k.ad+' · '+(k.acik?'Açık':'Kapalı'),k.saat+' · '+(k.acik?k.kim:'Kimse yok')+' · '+k.is+(k.bedel?' · '+k.bedel:''));
          if(!semt && k.id!=='durak') api.yazi('Son uğrayış',G.atlas[k.id].not||'Önünden geçtin.');
        } else api.yazi('Keşfedilmedi','Yaklaşınca tabela okunur.');
        if(uygun && bolge!=='kule') {
          let x=oy.x,y=oy.y,d=0;
          for(const [u,v] of rota(k)) {d+=Math.hypot(x-u,y-v);x=u;y=v;}
          const dk=Math.ceil(d/a.hiz*(G.ebediye?ONERI_SINIR.yurume:1));
          api.git('yol_'+id,'Git · yaklaşık '+dk+' dk',()=>api.disari(()=>{
            iz=null;G.yol=id;
            bildir('Yürüyorsun. Yön verirsen rota kesilir.');
          }));
        } else if(uygun) api.yazi('Kat kilidi','Belgeleri sırayla aç. Merdiven tek yönlü.');
        else if(!G.ebediye && !G.kule && bolge!=='kopru' && (semt||bolge==='akrep')) api.yazi('Yol','Dakkabüs durağından gidilir.');
        else api.yazi('Yol kapalı','Bölge değiştirmek için geçiş gerekir.');
      }
      if(semt) for(const [ad,s] of Semt.kisiler(bolge)) api.yazi(ad,s);
      if(semt && !id && !Semt.kisiler(bolge).length) api.yazi(Semt.ad(bolge),ICERIK[bolge].tanitim);
      api.git('ag','Kişi ağı',()=>{api.temizle();api.git('harita','Haritaya dön',()=>ciz(secili));Baglar.ekran(api);});
      liste.forEach((q,i)=>api.git('yer_'+q.id,(i+1)+'. '+(q.biliniyor?q.ad+(q.acik?'':' · Kapalı'):'?'),()=>ciz(q.id)));
      $('telIcerik').scrollTop=0;
    }
    ciz();
  }
  Dakka.bagla('atlas',ekran);
  return {yon,gor,ziyareteBasla};
})();
