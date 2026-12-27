'use strict';

const ONERI_EBEDIYE = {
  gun: 7, kahve: 9, hafta: 168, // Bir fincan yaklaşık bir haftanın yirmide biri.
  mevduat: 12, faiz: .125, // Bir gecede bir buçuk saat getirir. Vade sabah dolar.
  ucret: 30, // Tek günlük iş uykuyu karşılar. Köprü bedeli iade edilmez.
  liste: 18, // Saati geri almak için iki günün artığı bile yetmeyebilir.
  dikkat: 30, unutma: 7, beklet: 15, // Kesintisiz koşu dördüncü saniyede fark edilir.
  yakin: 29, sabah: 360, ertesi: 1800 // Günü Akrep'teki gibi 06.00'da kapat.
};
const EB_YER = {
  ...Sinir.yerler,
  banka:{x:195,y:145,ad:'Vakit Bankası'}, kafe:{x:490,y:145,ad:'Kafe Sonsuz'},
  muzayede:{x:778,y:145,ad:'Müzayede'}, teras:{x:952,y:209,ad:'Çatıya çık'}
};
const Ebediye = (() => {
  const a=ONERI_EBEDIYE;
  const isler=['banka','kafe','muzayede',...Sinir.isler.map(is=>is[0])];
  const haftaFiyati = h => (h/a.hafta).toFixed(3).replace('.',',')+' hafta';
  const cik = {t:'Caddeye dön',id:'x'};
  function yukle() {
    Sinir.kur();
    for(const [id,ad] of Object.entries({mudire:'Banka Müdiresi',patron:'İhsan Bey · 212 yaşında',duru:'Duru'})) {
      KIM[id]={ad,p:'p_'+id};
      resmiEkle(KIM[id].p);
    }
    odalarEkle({
      ic_banka:{cam:[[0,0,.122,.606],[.88,0,1,.60]],isik:[[.16,.562,20,NEON.a],[.84,.56,20,NEON.a],[.307,.431,18,NEON.g],[.704,.43,18,NEON.g],[.50,.22,25,NEON.c]]},
      ic_kafe:{cam:[[.107,0,.36,.55],[.49,0,.60,.56]],isik:[[.425,.134,39,NEON.a],[.881,.3,18,NEON.a],[.932,.17,19,NEON.a]],buhar:[.32,.70]},
      ic_muzayede:{cam:[[0,0,.21,.54]],isik:[[.37,.21,22,NEON.a],[.54,.43,17,NEON.a],[.637,.358,17,NEON.a],[.76,.32,16,NEON.a]]},
      ebediye_genel:{cam:[[0,.09,.343,.79],[.379,.091,.795,.615]],isik:[[.629,.21,26,NEON.c],[.931,.363,18,NEON.a],[.986,.325,20,NEON.a],[.242,.42,12,NEON.m]]}
    });
  }
  function kur() {
    halk=[]; motorlar=[]; balon=[]; $('balonlar').textContent='';
    kurban=yakin=null;
    noktalar.length=0;
    for(const [id,yer] of Object.entries(EB_YER)) {
      noktalar.push({...yer,fn:()=>ziyaret(id)});
    }
    Edebi.kur();
    Object.assign(oy,{x:103,y:166,kos:false,yon:2,f:0,sersem:0,nefes:100,yoruldu:false});
    kamera(1);
    G.hiz=1;
    G.ajanda=null;
    G.icecek=false;
    elifSabah();
    G.akar=true;
  }
  async function gir() {
    if (G.ajanda?.sahte) sahteSaat.aksam();
    G.ebediye={gun:1, dikkat:0, durdurma:0, kasa:0, getiri:0, is:false};
    kur(); Mahalle.sabah();
    await sahneyeGir('ebediye_genel');
    await de2('duru','Ebediye’ye hoş geldin. Koşma. Burada acelen varsa kim olduğunu merak ediyorlar.');
    await de2('duru','Bankada iş var. Akşam çatıya gel. Bir dakikalık yürüyüş üçe yazılır. Turnikede koşarsan hemen görürler.','Caddeye in');
    await sahnedenCik();
    kaydet();
  }
  function hedefi() {
    const e=G.ebediye, id=isler[e.gun-1];
    if (!e.is) return {yer:EB_YER[id],s:EB_YER[id].ad+' · Günlük iş +'+fmt(a.ucret)};
    return {yer:EB_YER.teras,s:e.gun===a.gun?'Duru’yu çatıda bul':'Geceyi çatıda geçir'};
  }
  function bilgi() {
    const e=G.ebediye, yuzde=Math.ceil(e.dikkat);
    yazi('gunYazi','Ebediye · '+e.gun+'/'+a.gun);
    $('cizgi').hidden=true;
    yazi('bKira',e.kasa?'Mevduat '+fmt(e.kasa):'');
    yazi('bKredi',''); yazi('bDurum','');
    const b=$('bTaksit');
    b.className='dikkat'+(yuzde>=70?' kotu':'');
    b.style.setProperty('--oran',yuzde+'%');
    yazi('bTaksit','Dikkat  %'+yuzde);
    $('bKira').className='';
  }
  async function kontrol() {
    const e=G.ebediye;
    e.durdurma++;
    const sec=await sor('zabita','İyi günler. Geldiğiniz yerde bir şey mi oldu? Burada kimse koşmaz.',[
      {id:'sokak',t:'Akrep Sokağı’ndan geldim',alt:'adres kayda geçer'},
      {id:'sus',t:'Beklemeyi tercih ederim',alt:'tutanak · '+Sinir.bekleme(e)+' dk geçer'}
    ]);
    if (sec==='sus') {
      Panel.kapat();
      G.tutanak=true; sureGec(Sinir.bekleme(e));
      if(G.t<=0) return sifir();
      G.tutanak=false;
      await de2('zabita','Teşekkür ederim. Şimdi buraya daha çok benzediniz.');
    } else {
      e.adres=true;
      await de2('zabita','Oradan gelenleri yürüyüşünden anlıyoruz. Beyanınızla teyit etmiş olduk.');
    }
    Panel.kapat();
    e.dikkat=0;
  }
  function adimAt(dt) {
    if(!serbest()) return;
    oyuncuAdim(dt); kamera(1-Math.exp(-dt*10));
    const e=G.ebediye;
    Sinir.yuru(dt,e);
    if (G.bitti) return;
    yakin=null;
    if(e.dikkat>=100) {oy.kos=false; void isYap(kontrol); return;}
    for(const n of noktalar) if((!n.var||n.var()) && Math.hypot(n.x-oy.x,n.y-oy.y)<a.yakin) yakin=n;
  }
  function yevmiye() {
    G.ebediye.is=true;
    al(a.ucret);
    bildir('Bugünkü iş bitti. +'+fmt(a.ucret),'iyi');
  }
  async function banka(e) {
    if(e.gun===1 && !e.is) {
      const sec=await sor('mudire','Mahallenizin kredi faizlerini mevduat sahiplerine dağıtacağız. Zarfları ayırır mısınız?',[
        {t:'Zarfları ayır',id:'ayir',alt:'+30 sa · bordro sende kalır'},
        {t:'Elif’le denetle',id:'denetle',alt:'+30 sa · Elif borç listesini alır'},cik]);
      if(sec==='x') return;
      yevmiye();
      e.liste=sec;
      await de2('elif',sec==='ayir'?'Aşağıda bizim adres. Yukarıda İhsan Bey. Adam bizim borçla geçiniyor.':
        'Bütün sokak aynı adama çalışmış. İhsan Bey. Yarın kahvesini içerken tanışalım.');
    }
    while(true) {
      const sec=await sor('mudire','Vadesiz ömür akıp gider. Burada gecelik faiz %12,5. Hesabınızda '+fmt(e.kasa)+' var.',[
        {t:'Mevduat aç',id:'yatir',h:a.mevduat,alt:haftaFiyati(a.mevduat),kapali:e.kasa?'hesap açık':e.gun===a.gun?'son işlem günü':0},
        {t:'Hesabı kapat',id:'cek',alt:'+'+fmt(e.kasa),kapali:e.kasa?0:'hesap boş'},cik]);
      if(sec==='x') return;
      if(sec==='yatir') {ver(a.mevduat,'Mevduat');e.kasa=a.mevduat;}
      else {al(e.kasa);e.kasa=0;}
    }
  }
  async function kafe(e) {
    if(e.gun===2 && !e.is) {
      const sec=await sor('patron',(e.liste==='denetle'?'Elif Hanım borç cetvelimi okumuş. ':'Bordromu size vermişler. ')+'İki yüz on iki yaşındayım. Her yıl anılarımı temize çektiririm. Bu yıl sıra babanızda.',[
        {id:'yaz',t:'Dikte ettiği gibi yaz',alt:'+30 sa · katalog numarası'},
        {id:'sor',t:'İtirazını da yaz',alt:'+30 sa · saatin teslim fişi'},cik]);
      if(sec==='x') return;
      yevmiye(); e.fis=sec==='sor';
      await de2('patron',e.fis?'Fişte saat yediyi çeyrek geçiyor. Bakın, teslim edenin adını güzel silmişler.':
        'Yedinci sıra, on beşinci parça. Yarın satılacak. Benim koleksiyonda hatıraya yer kalmadı.');
    }
    const sec=await sor('patron',e.kahve?'Fincanı götürdüler. Kulp için ayrıca hesap açmışlar.':'Sade içiyorum. Şekerini koyana kadar da bir ömür geçiyor.',[
      {t:'Bir kahve',id:'ic',h:a.kahve,alt:haftaFiyati(a.kahve)+' · dikkat sıfırlanır',kapali:e.kahve?'bugün içtin':0},
      {t:'Menüye bak',id:'bak'},...Takvim.falMenu(),cik]);
    if(sec==='ic') {
      ver(a.kahve,'Kafe Sonsuz'); e.dikkat=0; e.kahve=true; e.fincan=true;
      await de2('ben','Dokuz saat. Bizim kahvede bu paraya masayı eve götürürsün.');
    } else if(sec==='fal'||sec==='kursun') await de2('patron',Takvim.fal(sec));
    else if(sec==='bak') await de2('patron','Kahve '+haftaFiyati(a.kahve)+'. Su ikramımız. Bardağı geri bırakın.');
  }
  async function mezat(e) {
    if(e.gun!==3 || e.is) return de2('ben',e.is?'Camda saatin bıraktığı yuvarlak iz duruyor.':
      'Yedinci sıra, on beşinci parça. Babamın saati. Satış üçüncü gün. Kapağındaki çiziği bile cilalamışlar.');
    const sec=await sor('mudire',(e.fis?'Teslim fişini görebilir miyim? ':'Yedinci sıra, on beşinci parça. ')+'Katalog işi için otuz saat. Son parçayı aile adına ayırabiliriz. Kordonu eskimiş.',[
      {t:'Kataloğu yaz, saati al',id:'al',h:a.liste,alt:haftaFiyati(a.liste)+' · sonra +30 sa'},
      {t:'Kataloğu yaz, alıcıyı kaydet',id:'iz',alt:'+30 sa · saat satılır'},cik]);
    if(sec==='x') return;
    e.saat=sec==='al';
    if(e.saat) ver(a.liste,'Babanın saati');
    yevmiye();
    await de2('ben',e.saat?'Kapağı açtım. İçinde bizim evin anahtarı kadar küçük bir kule mührü var.':
      'Alıcı yine Merkez Vakit İdaresi. Kendi sattığını kendi alıyor. Komisyonu da bize yazmış.');
  }
  async function ziyaret(id) {
    const e=G.ebediye;
    await sahneyeGir(Sinir.oda(id));
    if(id==='teras') {
      if(!e.is) await de2('duru','Bugünkü iş daha duruyor. '+EB_YER[isler[e.gun-1]].ad+' seni bekliyor.');
      else {
        await Sinir.elifinPlani(e);
        const son=e.gun===a.gun, sabah=Math.max(0,(a.ertesi-G.dk)/60);
        const sec=await sor('duru',[
          'Bizim sokakta bir pencere karardı. Burada bir kat daha yandı.',
          e.fis?'Bu fişi sakla. İsim silinir, kâğıtta izi kalır.':'Yarın vitrinin arkasına bak. Saatin yanında bir tel var.',
          e.adres?'Adresini vermişsin. Kulede hangi düğmeye bastıklarını artık biliyoruz.':'Bak, kulede bir ışık yanacak. Sonra bizim taraftaki etiketlere bak.',
          e.kopya?'Kalıbı yastığın altına koy. Sabaha yetkin artar.':'Yarın sicile uğra. Feride iki satır ayırdı.',
          e.kaydet?'İki adınız da orada. İzin için son akşamı bekle.':'İsim yoksa nöbet var. Bekir’le konuş.',
          'Sabah yediyi çeyrek geçe iki nöbetçi de saate bakıyor. Kapıya bakan yok.',
          'Matbaa kapandı. Şimdi senin hangi kapıdan geçeceğine bakalım.'
        ][e.gun-1],[
          {id:'uyu',t:son?'Giriş yolunu seç':'Çatıda uyu',alt:son?'izin, sahte belge veya nöbet':fmt(sabah)+' geçer'+(sabah>=G.t?' · saatin yetmez!':'')},
          ...elifSecenekleri(),cik]);
        if(sec==='uyu') return geceyiBitir();
        if(sec!=='x') await de2('elif',elifKarari(sec));
      }
    } else if (id in Sinir.yerler) await Sinir.calis(id,e,yevmiye,cik);
    else await ({banka,kafe,muzayede:mezat})[id](e);
    await sahnedenCik();
  }
  async function geceyiBitir() {
    Panel.kapat();
    const e=G.ebediye;
    if(e.gun===a.gun) {
      if(sahne!=='ebediye_genel') await sahneyeGir('ebediye_genel');
      await Sinir.elifinPlani(e);
      if(!await Sinir.giris(e,haftaFiyati)) {
        if(!G.bitti) await sahnedenCik();
        return;
      }
      await de2('duru','Merkez Vakit İdaresi. En üst katta Tarife Kurulu toplanıyor. Şimdi başkanın eli kadranda.');
      await de2('elif','Bir diş çevirdi. Nuri’nin camında ekmek pahalandı. Bizim borç da.');
      await de2('ben',e.saat?'Babamın saatindeki mühür. Kadranda da aynısı var. O sabah burada kim vardı?':
        'Fiyatı kimin koyduğunu gördük. Babamın saatini durduran el de orada mıydı?');
      await de2('duru','Kapı açıldı. İçeride saati olan konuşur.','Haftayı kapat');
      Panel.kapat();
      return dokumeGec();
    }
    G.durum='uyku'; G.hiz=Math.max(1,(a.ertesi-G.dk)/3);
    while(G.dk<a.ertesi) await bekle(.02);
    G.hiz=1; G.durum=null;
    G.dk=a.sabah+(G.dk-a.ertesi);
    G.gunKaz=G.gunGid=0;
    const faiz=e.kasa*a.faiz;
    e.kasa+=faiz; e.getiri+=faiz;
    e.gun++; e.is=false; e.kahve=false; e.dikkat=0;
    kur(); Mahalle.sabah();
    if(sahne) await sahnedenCik();
    kaydet();
    bildir('Ebediye · '+e.gun+'. gün. '+hedefi().s+(faiz?' · Faiz +'+fmt(faiz):''));
  }
  function fis(s,son) {
    const e=G.ebediye;
    s[1][1]='Merkez Vakit İdaresi · Ebediye Şubesi';
    if(!son) {
      s.find(r=>r[0]==='Kapanış')[1]='Ebediye '+e.gun+'. gün, '+saatYaz(G.dk);
      return;
    }
    s[0][1]='EBEDİYE · YEDİ GÜN';
    s.splice(s.findIndex(r=>r[0]==='Kaçan ödeme ve kredi'),2);
    s.find(r=>r[0]==="Elif'in saati")[1]=fmt(G.elifSaat);
    s.splice(s.findIndex(r=>r[0][0]==='v'));
    s.push(['Hesapta kalan',fmt(e.kasa)],['İşleyen faiz',fmt(e.getiri)],['Kimlik kontrolü',String(e.durdurma)],
      ['Babanın saati',e.saat?'sende':e.saat===false?'kulede':'vitrinde'],['Kuleye giriş',Sinir.adlar[e.yol]],['m','Devamı 3. perdede']);
  }
  return {yukle,kur,gir,adim:adimAt,hedef:hedefi,bilgi,gece:geceyiBitir,fis};
})();
