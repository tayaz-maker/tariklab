'use strict';

const ONERI_KULE = {
  taban:24, // Dağıtımın ömrü bir gün, erzak ertesi sabah yeniden fiyatlanır.
  carpan:7, // Bir günlük ucuzluk, bir haftalık zam.
  kontrol:5, // Sahte mühür kurumadan, izin sırası bitmeden geçilmez. Dakika.
  bekleme:1.2 // Son kareyi yazıcıdan önce gör.
};

const Kule = (() => {
  const a=ONERI_KULE;
  const odalar=['kule_giris','kule_arsiv','kule_kurul','kule_kadran'];
  const baslik=['Giriş','Arşiv','Tarife Kurulu','Kadran'];
  const adlar={dagit:'DAĞIT',baskan:'BAŞINA GEÇ',kac:'KAÇ'};
  const kapanis={
    dagit:'Tarihte ilk defa bütün sokak aynı gün ayın sonunu getirdi.',
    baskan:'Başkanlık ömür boyu, ömür her sabah yeniden hesaplanıyor.',
    kac:'Şehir çıkışında geçmiş olsun dediler, geçmişi gişede bıraktık.'
  };
  const borc=()=>G.baba+(G.kiraBorc||0)+G.veresiye+G.borclar.reduce((n,b)=>n+b.m,0);
  const komsu=()=>Mektup.ad().at(-1) || G.komsular?.find(k=>k.sonuc==='caldi')?.ad ||
    (G.kiraKacan?'Hatice Teyze':G.veresiye?'Bakkal Nuri':G.itibar?'Muhtar Şükrü':'Bilekçi Recep');
  const ortak=()=>G.ebediye.elifYolu==='yaninda'||G.elifDestek>0;
  const dosya={
    makbuz:['Muhtarın koçanı','07.15 · Akrep Sokağı. Satılan süre üç dakika. Bedel alındı. Alıcı baban. Makbuzdaki saat, Kadir’in dükkânı açılmadan önce basılmış.'],
    zil:['Zil şeridi','07.15 · Her sabah tek darbe. Her mahalleden bir satır kes. Vadeci’nin teslim notu kalemin ucunda bitiyor. “Zili duydum, bilek soğudu.”'],
    liste:['Tasdik föyü','Akrep Sokağı · Borç sırası, büyükten küçüğe. İlk satırda babanın adı. Kadir’in imzasının üstünde iki kelime var. “Listeyi tasdik.”']
  };
  function yukle() {
    $('kuleye').onclick=()=>{ if(mod==='son' && G?.ebediye?.yol && !G.neden && !G.kule) gir(); };
  }
  function bilgi() {
    const k=G.kule;
    yazi('gunYazi','Kule · '+baslik[k.kat]);
    $('cizgi').hidden=true;
    yazi('bTaksit',k.kat===1?'Belge '+k.belgeler.length+'/3':'');
    for(const id of ['bKredi','bKira','bDurum']) yazi(id,'');
  }
  const fon=()=>G.kule?.son?'son_'+G.kule.son:'ebediye_genel';
  async function evrak(ad,metin,secimler) {
    $('panel').classList.add('belge');
    try { return await sor({ad,sh:oySh},metin,secimler); }
    finally { $('panel').classList.remove('belge'); }
  }
  async function kat(no) {
    Panel.kapat();
    G.kule.kat=no;
    if(G.dk>=ONERI_EBEDIYE.ertesi) G.dk-=ONERI_SINIR.gun;
    await sahneyeGir(odalar[no]);
    kaydet();
  }
  async function giris(k,e) {
    const yazilar={
      izin:'Sicil · İki kişilik günlük izin. Belgeyi alanın imzası var. Verenin adı yok.',
      sahte:'Giriş · Soluk mühür. Görevli parmağını ıslatıyor. Mor boya onun eline de geçiyor.',
      nobet:'07.15 · İki kart okuyucu aynı anda kararıyor. Çay bardağının yanında arşiv anahtarı.'
    };
    await evrak('Ziyaretçi nüshası',yazilar[e.yol],[{t:'Arşiv anahtarını al'}]);
    if (e.yol==='sahte') {
      sureGec(a.kontrol);
      if(G.t<=0) return sifir();
    }
    await kat(1);
  }
  async function arsiv(k,e) {
    const notlar=Mektup.izler();
    if(!k.mektuplar && notlar.length) {
      for(const [ad,iz] of notlar) await evrak(ad+' · Dosya eki',iz,[{t:'Zarfı geri koy'}]);
      k.mektuplar=true;
      Panel.kapat();
      kaydet();
    }
    while(k.belgeler.length<Object.keys(dosya).length) {
      const acik=Object.entries(dosya).filter(([id])=>!k.belgeler.includes(id));
      const sec=await evrak('Dolap 07 · Göz 15',e.karbon?'Karbon kâğıdının yırtık köşesi buraya oturuyor.':'Bir dosya çivilenmiş. Üç yaprak serbest.',
        acik.map(([id,[t]])=>({id,t,alt:G.izler?.[{makbuz:16,zil:23,liste:9}[id]]?'mahalleden tanıdık':''})));
      const [ad,metin]=dosya[sec];
      await evrak(ad,metin,[{t:'Yan yana koy'}]);
      Panel.kapat();
      k.belgeler.push(sec);
      kaydet();
    }
    await de2('elif',e.saat?'Cebindeki saat burada bir dosya numarası.':'Emanet dolabını açtım. Saatin kayışı hâlâ babamın bileğine göre.');
    k.saat=true;
    await evrak('Sevk kâğıdı','Üç yaprak, tek delik. Mühür yukarıdaki odadan.',[{id:'kurul',t:'Tarife Kuruluna çık'}]);
    await kat(2);
  }
  async function kurul() {
    await evrak('Uygulama cetveli','Her sabah 07.15. Defter açığını kapatmak için her mahallenin en borçlu kişisini yuvarla. Kalanı sıfırla. Kesri merkez kasasına aktar.');
    await evrak('Akrep Sokağı · İşlendi','İlk satırın kenarına kırmızı bir virgül koymuşlar. Babanın saati altı çizili tek kelimenin altında. “Küsurat.”');
    await de2('duru','Babanı kimse öldürmedi. Yuvarladılar.','Defteri kapat');
    await evrak('Tarife Kurulu','Oy birliğiyle kabul. Masada tek sandalye var.',[{id:'kadran',t:'Kadrana çık'}]);
    await kat(3);
  }
  function bedel(id) {
    const tutar=fmt(borc()), kisi=komsu();
    if(id==='dagit') return 'Kasayı Akrep Sokağı’na aç. Bir gün bütün kollar dolacak. Yarınki etiketler şimdiden baskıda.';
    if(id==='baskan') return 'Mühür sende kalacak. İlk listen sabah 07.15’te kesilecek. En üstte '+kisi+' var.';
    return 'Elif ve babanın saatiyle şehirden çık. '+(borc()?'Ardında '+tutar+' borç kalacak.':'İkiniz de borçsuzsunuz.')+' İki kol da işlemeye devam edecek.';
  }
  async function karar(k) {
    for (;;) {
      const id=await evrak('Ana kadran','Üç kol. Ortadaki pirinç kaplama. En çok o aşınmış.',[
        {id:'dagit',t:'Dağıt',alt:'kasayı mahalleye aç'},
        {id:'baskan',t:'Başına geç',alt:'yarınki listeyi devral'},
        {id:'kac',t:'Kaç',alt:'şehir dışına iki bilet'}
      ]);
      const sec=await evrak(adlar[id],bedel(id),[{id:'onay',t:'Kolu indir'},{id:'x',t:'Elini çek',sec:true}]);
      if(sec==='onay') {k.secim=id;break;}
    }
    Panel.kapat();
    const id=k.secim;
    await sahneyeGir('son_'+id);
    const guven=G.itibar>=P1.selam, caldi=G.ist.calinan>0, verdi=G.ist.verilen>0;
    if(id==='dagit') {
      k.erzak=enf(DENGE.FOOD)*a.carpan;
      await evrak('Dağıtım emri','Akrep Sokağı · Bütün hesaplar açıldı. Bir gün boyunca kasada alt sınır yok.');
      await de2('hatice',guven?'Kepçeyi sana bıraktık evladım. Bugün herkesin tenceresi kaynıyor.':'Zengin olduk. Hatırına bir gün de seni içeri alıyoruz.');
      await de2('nuri','Sabah oldu. Dünkü '+fmt(enf(DENGE.FOOD))+' erzak bugün '+fmt(k.erzak)+'. Etiketi asmaya merdiven aldım.');
      await de2('elif',caldi?'İlk gelenler ceplerini yokladı. Senin açtığın kasa ikinci kez dağıtıldı.':verdi?'Dün kapına tabak bırakanların bugün kapları dolu. Yarın yine sıradayız.':'Bugün bütün sokak ziyafet verdi. Bulaşıklar yarına kaldı.');
    } else if(id==='baskan') {
      k.sirada=komsu();
      await evrak('Yarın · 07.15','Akrep Sokağı. Birinci satır — '+k.sirada+'. Tasdik bekleniyor. İmza örneğinin üstünde kendi adın.');
      await de2('elif',ortak()?'Bana o iki saati niçin verdiğini şimdi anlıyorum. Bu masada tek başına otur.':'Yeni başkanın yakını sayılıyormuşum. Uzaktan sayın dedim.');
      await evrak('Özlük dosyası',borc()?'Kişisel borç '+fmt(borc())+'. Makam değişti, alacaklı aynı.':'Maaş bağlandı. İlk kesinti, koltuğun eski sahibine.');
    } else {
      await de2('elif',ortak()?'İki bileti ben aldım. Cam kenarı babamın. Saati oraya bırak.':'Çıkış kapısını ben buldum. Bu sefer arkamdan sen gel.');
      await de2('ben',caldi?'Camda elimi gördüm. Birinin cebinden çaldığım saatle şehirden çıkıyorum.':guven?'Şoför mahalleden. Biletime para üstü diye bir ev anahtarı sıkıştırdı.':'Şehir bitti. Yerini tutacak kadar karanlık var.');
      await de2('elif','Bak. Yolun iki tarafı da bizim. İkimizin saati de akıyor.');
    }
    const iz=Mektup.yankisi(id);
    if(iz) await de2('ben',iz);
    const sayfa=Conk.soz(id);
    if(sayfa) await de2('elif',sayfa);
    Panel.kapat();
    await bekle(a.bekleme);
    k.son=id;
    return dokumeGec();
  }
  async function gir(kayit) {
    if(SADE || !G.ebediye?.yol || G.neden || G.t<=0 || G.kule?.son) return;
    sifirla(); mod='oyun'; document.body.classList.add('kulede');
    G.bitti=false; G.mesgul=true; G.akar=true; G.hiz=1;
    G.kule ??= {kat:0,belgeler:[]};
    const k=G.kule, e=G.ebediye;
    if(kayit?.kule) {
      // Yeniden girişte iris ücreti ve belge öncesi zaman tekrarlanmaz.
      sahne=odalar[k.kat]; iris.r=iris.h=1;
      Kayit.yukle(kayit);
    } else await kat(k.kat);
    if(k.kat===0) await giris(k,e);
    if(G.bitti) return;
    if(k.kat===1) await arsiv(k,e);
    if(k.kat===2) await kurul();
    if(k.kat===3) await karar(k);
  }
  function fis(s,son) {
    $('kuleye').hidden=!son || !!G.kule || !G.ebediye?.yol;
    if(!G.kule) return false;
    const k=G.kule;
    s[1][1]='Merkez Vakit İdaresi · Saat Kulesi';
    if(!son) {
      s.find(r=>r[0]==='Kapanış')[1]=baslik[k.kat]+' · '+saatYaz(G.dk);
      return true;
    }
    s[0][1]=adlar[k.son]+' · SON DEKONT';
    s.splice(s.findIndex(r=>r[0]==='Kaçan ödeme ve kredi'),2);
    s.find(r=>r[0]==="Elif'in saati")[1]=fmt(G.elifSaat);
    s.splice(s.findIndex(r=>r[0][0]==='v'));
    s.push(['Giriş',Sinir.adlar[G.ebediye.yol]],['Babanın saati', k.son==='kac'?'cam kenarında':'sende'],
      ['Elif',ortak()?'kendi yolunu seninle seçti':'servis merdiveninden girdi'],
      ['Elif’e aktarılan',fmt(G.elifDestek||0)],['Çalıntı pay',fmt(G.ist.calinan)]);
    if(k.son==='dagit') s.push(['Bolluk',fmt(a.taban)],['Sabah erzak',fmt(k.erzak),'kotu']);
    if(k.son==='baskan') s.push(['Yarın 07.15',k.sirada,'kotu']);
    if(k.son==='kac') s.push(['Şehir dışında',fmt(G.t)+' · akıyor']);
    s.push(['m',kapanis[k.son]]);
    return true;
  }
  return {yukle,gir,fis,fon,bilgi};
})();
