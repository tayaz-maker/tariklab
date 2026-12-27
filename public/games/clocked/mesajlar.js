'use strict';

// Her haberin bir kaynağı, her kısa mesajın tek bir alıcısı var.
// Kayıtta işlev yok. Kim, ne zaman, hangi karşılığı aldı, o kadar.
const ONERI_MESAJ={
  yanit:2, ret:1, gec:2, sure:240, ekSure:240, // Dört saat sonra geç, sekiz saat sonra cevapsız.
  kisa:2, normal:3, uzun:4, itibar:1, ilk:1
};
const Mesajlar=(()=>{
  if(SADE) return {guncelle(){},ekran(){},fis(){}};
  const a=ONERI_MESAJ;
  const gun=()=>G.ebediye?.gun || G.gun;
  const ad=id=>KIM[id]?.ad || id;
  const tanir=id=>G.tanidik?.includes(ad(id));
  const erken=id=>G.mesajlar.posta[id]?.durum==='erken';
  const degisim=()=>ONERI_ELIF.giris.at(-1);
  const zaman=()=>Math.floor(G.dk);
  const ag=()=>G.ebediye?'ebediye':'akrep';
  const erzak=()=>{
    G.mesajlar.erzakGun=G.gun+1;
    return 'Mavi kabı aldım. Yarın çorbayı ısıtırız.';
  };

  // Yalnız tanıklar yazar. Cevap, gecikme ve sessizlik aynı yere çıkmaz.
  const zarflar={
    kap:{kim:'elif',neZaman:()=>G.gun===a.ilk,
      soz:'Aşevi kapanıyor. Kalan çorbayı yarın için bizim mavi kaba alayım mı?',
      evet:'Ayır · yarın erzak hazır',sonuc:erzak,
      gec:'Kazanı kaldırdılar. Hemen ara, belki servis arabasına yetişirim.',
      yok:'Sesin çıkmadı. Kap boş döndü.'},
    karbon:{kim:'nuri',neZaman:()=>G.veresiye>0 && tanir('nuri'),
      soz:'Defterin altına karbon koydum. Senin sayfayı da çıkarayım mı?',
      evet:'Nüshamı sakla',sonuc:'Tezgâhın altına koydum. Borcunu arayıp sorabilirsin.',
      gec:'Kâğıdı manava verdim. Senin borcun şimdi armut sarıyor.',
      yok:'Yazmayınca tek nüsha kaldı. O da bende.'},
    etiket:{kim:'amir',neZaman:()=>!G.is && G.ist.paket>0 && tanir('amir'),
      soz:'İlk teslimatın etiketi kaldı. Arkasına yarınki işi yazayım mı?',
      evet:'Yaz · depo hattını aç',sonuc:'Sabah beni ara. Listede ne varsa okurum.',
      gec:'Kâğıt gitti. Yükler kapıda yazıyor.',
      yok:'Etiketi boş bırakınca biri üstüne mesai yazmış.'},
    cetvel:{kim:'kadir',neZaman:()=>G.tanisma.kadir && G.baba>0,
      soz:'Babanızın dosyasında bir köprü makbuzu var. İnceleyelim mi?',
      evet:'Makbuzu ayır',sonuc:'Numaranızı aldım. Gişenin hesabını telefonda açarım.',
      gec:'Fiş kasaya girdi. Ücret için gişeye bakın.',
      yok:'Makbuzu vadelerin arasına geri koydum.'},
    pano:{kim:'muhtar',neZaman:()=>G.sandik || G.bagis,
      soz:'Bağışını panoya asalım mı? İsim yazınca başka veren de çıkıyor.',
      evet:'Adımı yaz',sonuc:()=>{
        const eski=G.itibar;
        G.itibar=Math.min(DENGE.REP_CAP,eski+a.itibar);
        G.mesajlar.pano=G.gun;
        return G.itibar>eski?'Adını astım. İtibarın bir arttı.':'Adını astım. Mahalle zaten seni tanıyor.';
      },
      gec:'Matbaa kapandı. Sütunu boş bastılar.',
      yok:'İsimsiz yazdım. Geçen haftaki isimsiz de yanına imza attı.'},
    hesap:{kim:'recep',neZaman:()=>G.ist.kazK+G.ist.kayK>0 && tanir('recep'),
      soz:'Kahveci boş tabağa da pay yazıyor. Bilek masasının hesabını tutalım mı?',
      evet:'Masa defterini aç',sonuc:'Çentik attım. Ara, bu hafta kaç elin kaldı sayalım.',
      gec:'Tabağı yıkamışlar. Hesap masada kaldı.',
      yok:'Çayın altına bir çizik daha çektim. Masraf sayıldı.'},
    teblig:{kim:'vadeci',neZaman:()=>G.kacis>0,
      soz:'Haftaya veririm diyene haftaya ne olacağını da söylüyoruz. Sıraya yazayım mı?',
      evet:'Tahsilatı sor',sonuc:'Sıran geldiğinde sen arayacaksın. Parası benden çıkmasın.',
      gec:'Listeyi amire bıraktım. Bordroda görüşürüz.',
      yok:'Tebliğ alınmadı. Kapının rengi kayda geçti.'},
    vardiya:{kim:'elif',neZaman:()=>G.elifPlan && !G.elifPlan.ek && G.dk<degisim()-a.yanit,
      bitis:degisim,soz:'Gece sayımı için yer açıldı. Adımı yazdırayım mı?',
      evet:'Yazıl · Elif’e ek iş',sonuc:()=>elifKarari('yevmiyeElif'),
      gec:'Liste kapandı. Amir bu akşam kendi saysın.',
      yok:'Cevap gelmeyince akşamı kendime ayırdım.'},
    kilit:{kim:'hatice',neZaman:()=>G.evsiz,
      soz:'Sökülen zili ne yapayım evladım? Üstünde hâlâ iki adınız var.',
      evet:'Zili sakla',sonuc:'Mutfak çekmecesinde. Ararsan kapısız nerede yatılır söylerim.',
      gec:'Zil söküldü. Yeni evin adını bekliyor.',
      yok:'Yeni kiracı zilin üstüne bant çekti.'},
    sahil:{kim:'duru',eb:true,neZaman:()=>true,
      soz:'Varışınızı teyit eder misiniz? Size giriş tarifesini iletebiliriz.',
      evet:'Varışımı bildir',sonuc:'Giriş seçenekleriniz Haberler bölümüne iletildi.',
      gec:'Tarife servisi kapandı. Dilerseniz beni arayabilirsiniz.',
      yok:'Yanıt alınamadığı için bülteniniz dağıtımdan çıkarıldı.'},
    kalip:{kim:'sami',eb:true,neZaman:()=>G.ebediye.kopya,
      soz:'Kopya kalıbınız kurudu. Teslim koşullarını ayrıca okumamı ister misiniz?',
      evet:'Santrale bağlanmak istiyorum',sonuc:'Numaranız ayrıldı. Aramanızı bekliyorum.',
      gec:'Mühür soğudu. Lütfen kontrol sırasını izleyin.',
      yok:'Karbon kâğıdınız imha edildi. Kopyanız geçerlidir.'},
    liste:{kim:'feride',eb:true,neZaman:()=>G.ebediye.kaydet,
      soz:'İki kişilik kaydınız işlendi. Belge ücretini teyit etmek ister misiniz?',
      evet:'Ücreti teyit edelim',sonuc:'Sicil hattı açıldı. Sizi dinliyoruz.',
      gec:'Telefon sırası doldu. Ücret gişede bildirilecektir.',
      yok:'Basılı nüsha dosyaya kaldırıldı.'},
    zil:{kim:'bekir',eb:true,neZaman:()=>G.ebediye.dinle || G.ebediye.say,
      soz:'Nöbet çizelgesini size de okuyayım mı? Burada saati söylemek için izin gerekiyor.',
      evet:'Okuma izni ver',sonuc:'Anahtarı bıraktım. Ararsanız saati de bırakırım.',
      gec:'Hat sabah ekibine geçti. Zili dinleyin.',
      yok:'Bekçi defterine “aranmadı” yazıldı.'}
  };

  function guncelle() {
    if(!G || G.bitti || G.kule) return;
    const m=G.mesajlar??={posta:{},aramalar:{}};
    const simdi=zaman();
    if(!G.ebediye && m.erzakGun===G.gun && !m.teslim) {
      G.yedi=true;
      m.teslim=G.gun;
    }
    for(const [id,z] of Object.entries(zarflar)) {
      const k=m.posta[id];
      if(!Mantik.mesaj(id,z.kim)) {
        if(k && !k.sonuc) {k.sonuc='Bu kayıt kapandı.';k.durum='kapali';}
        continue;
      }
      if(!k) {
        if(!!z.eb!==!!G.ebediye || !z.neZaman()) continue;
        const son=z.bitis?z.bitis():simdi+a.sure;
        m.posta[id]={gun:gun(),ag:ag(),dk:simdi,son,durum:'bekliyor'};
      } else if(k.durum==='bekliyor' || k.durum==='gecikti') {
        if(k.ag!==ag() || k.gun!==gun() || simdi>=k.son+a.ekSure) {
          k.durum='cevapsiz';
          k.sonuc=z.yok;
        } else if(simdi>=k.son) k.durum='gecikti';
      }
    }
  }
  function cevap(id,evet) {
    guncelle();
    const k=G.mesajlar.posta[id],z=zarflar[id];
    if(k.sonuc) return k.sonuc;
    k.durum=k.durum==='gecikti'?'gec':evet?'erken':'ret';
    k.yanit=zaman();
    k.sonuc=k.durum==='gec'?z.gec:!evet?ret[id]:
      typeof z.sonuc==='function'?z.sonuc():z.sonuc;
    return ad(z.kim)+' · '+k.sonuc;
  }
  const ret={
    kap:'Öyleyse sıradakine versinler.', karbon:'Karbonu tezgâha serdim.',
    etiket:'Kâğıdı boş bıraktım.', cetvel:'Makbuz dosyada kalsın.',
    pano:'Adını yazmadım.', hesap:'Tamam, hesabı kahveci tutsun.',
    teblig:'Sırayı kapattım. Kapıyı açık tut.', vardiya:'İyi. Bu gece evdeyim.',
    kilit:'Zili yeni kiracıya bıraktım.', sahil:'Bildirim talebiniz kaldırıldı.',
    kalip:'Teslim koşullarını gişeden öğrenebilirsiniz.', liste:'Belgeniz sicilde kalacaktır.',
    zil:'Defteri kapatıyorum. İyi akşamlar.'
  };
  function mesaj(api,m) {
    const sira=Object.entries(m.posta).filter(([id])=>zarflar[id] && Mantik.mesaj(id,zarflar[id].kim))
      .sort(([,a],[,b])=>Number(!b.sonuc)-Number(!a.sonuc) || b.gun-a.gun || b.dk-a.dk);
    if(!sira.length) api.yazi('Gelen kutusu','Henüz mesaj yok.');
    for(const [id,k] of sira) {
      const z=zarflar[id];
      if(k.durum==='kapali'||!Mantik.mesaj(id,z.kim)) continue;
      const satir=(k.ag==='ebediye'?'Ebediye ':'')+k.gun+'. gün · '+saatYaz(k.dk);
      const adlar={cevapsiz:'Yanıtsız',gec:'Geç yanıt',erken:'Yanıtlandı',ret:'Reddedildi'};
      if(k.sonuc) {
        api.yazi(ad(z.kim)+' · '+adlar[k.durum],satir+'\n'+z.soz+'\n'+k.sonuc);
        continue;
      }
      const carpan=G.ebediye?ONERI_TEL.santral:1;
      const gec=zaman()+a.yanit*carpan>=k.son;
      const son=Math.min(k.son+(gec?a.ekSure:0),ONERI_EBEDIYE.ertesi);
      api.yazi(ad(z.kim)+' · '+saatYaz(k.dk),z.soz+'\n'+(gec?'Geç yanıt':'Yanıt')+' için son saat '+saatYaz(son)+'.');
      const baslik=z.evet+(id==='pano' && G.itibar<DENGE.REP_CAP?' · +'+a.itibar+' itibar':'');
      api.islem('yanit_'+id,gec?'Geç de olsa yaz':baslik,gec?a.gec:a.yanit,()=>cevap(id,true),
        zaman()+(gec?a.gec:a.yanit)*carpan>=son?'Yetişmez':'');
      if(!gec) api.islem('ret_'+id,z.eb?'Teşekkürler, gerek yok':'Kalsın',a.ret,()=>cevap(id,false));
    }
  }
  function rehber(api,m) {
    const hat=(id,kim,sure,fn)=>{
      if(!Mantik.mesaj(id,kim)||m.aramalar[id]) return;
      api.ara(id,ad(kim),sure,()=>{
        if(m.aramalar[id]) return m.aramalar[id].sonuc;
        const sonuc=fn();
        m.aramalar[id]={kim,ag:ag(),gun:gun(),dk:zaman(),sonuc};
        return ad(kim)+' · '+sonuc;
      });
    };
    if(G.ebediye) {
      hat('duru','duru',a.kisa,()=> 'Tarife bülteninizi açtım. Lütfen Haberler bölümüne bakınız.');
      if(erken('kalip')) hat('sami','sami',a.kisa,()=>'Kopya '+fmt(ONERI_SINIR.sahte)+'. Kapıda ayrıca '+ONERI_KULE.kontrol+' dakika bekletirler.');
      if(erken('liste')) hat('feride','feride',a.kisa,()=>'İki kişilik geçişiniz '+fmt(ONERI_SINIR.izin)+'. Lütfen son gün çatıya çıkınız.');
      if(erken('zil')) hat('bekir','bekir',a.kisa,()=>'Devir '+saatYaz(ONERI_SINIR.degisim)+'’te. Bekleyiş ücrete dâhil değildir.');
    } else {
      if(m.posta.kap?.durum==='gec' && m.posta.kap.gun===gun())
        hat('servis','elif',a.normal,erzak);
      else hat('elif','elif',a.kisa,()=>G.elifSaat!=null?
        'Kolumda '+fmt(G.elifSaat)+' var. Sen benimkini bırak, kendininkine bak.':
        'Nuri’nin fiyatını sordum. Erzak '+fmt(enf(DENGE.FOOD))+'. Önce karnını doyur.');
      if(erken('karbon')) hat('nuri','nuri',a.kisa,()=>G.veresiye>0?'Açık hesap '+fmt(G.veresiye)+'. Pazar günü çay içmeye gelmem.':'Sayfa boş. Kıymetini bil.');
      if(erken('etiket') && gun()>m.posta.etiket.gun) hat('amir','amir',a.normal,()=>{
        const v=G.ajanda?.vardiya;
        return v?Vardiya.ad[v]+' · '+Vardiya.bilgi[v]:'Bugün düz mesai. Saati dokuz etme.';
      });
      if(erken('cetvel')) hat('kadir','kadir',a.uzun,()=>{
        G.kopruBilgisi=true;
        return 'Bugünkü geçiş '+fmt(kopruUcreti())+'. Sahte saat sayılmaz. Öte yanda koşmayın.';
      });
      if(erken('kilit')) hat('hatice','hatice',a.normal,()=>'Kahve '+fmt(P1.kahve)+', depo '+saatYaz(P1.depoAc)+'’den sonra '+fmt(P1.depo)+'.');
      if(erken('hesap')) hat('recep','recep',a.kisa,()=>recepSiniri() || masaYazisi());
      if(G.baba>0 && erken('teblig')) hat('vadeci','vadeci',a.kisa,()=>bordro()?'Amirin elinde imzam var'+bordro()+'.':'Bugün bordron temiz. İmzayı dolma kalemle atıyorum.');
    }
    for(const k of Object.values(m.aramalar).reverse())
      api.yazi(ad(k.kim)+' · '+(k.ag==='ebediye'?'Ebediye ':'')+k.gun+'. gün',k.sonuc);
  }
  const bulten=[
    'Varış salonunda koşan konuklarımızın adresleri nezaketle alınacaktır.',
    'Kafe Sonsuz’da bir fincan kahve için dokuz saatinizi rica ediyoruz.',
    'Müzayedeye getirdiğiniz anılarınızın aslı komisyonumuzda kalacaktır.',
    'Yarınki gazete bugün basılacaktır. Düzeltmeler dün kabul edilmiştir.',
    'Sicil Dairesinde isminiz listede yoksa lütfen sıranızı koruyunuz.',
    'Anahtar teslimi sırasında iki görevlinin de saate bakması zorunludur.',
    'Çatı katında ziyaretçi kabulü başlamıştır. Lütfen dönüş için sıra almayınız.'
  ];
  function haber(api,m) {
    if(G.ebediye) {
      api.yazi('Ebediye · '+gun()+'. gün',bulten[gun()-1]);
      if(erken('sahil') || m.aramalar.duru)
        api.yazi('Giriş tarifesi','Sicilde adınız varsa '+fmt(ONERI_SINIR.izin)+', kalıp varsa '+fmt(ONERI_SINIR.sahte)+'. Belgesiz giriş için '+saatYaz(ONERI_SINIR.degisim)+' nöbetini bekleyiniz.');
      return;
    }
    api.yazi('Akrep Sokağı · '+G.gun+'. gün',HABER[G.gun-1]);
    const buyuk=olayBul(G.ajanda?.buyuk);
    if(buyuk) api.yazi(buyuk.ad,buyuk.haber);
    if(m.pano===G.gun) api.yazi('Muhtarlık panosu',G.ad+' bugün sandığa pay bıraktı. İsim kendi izniyle yazıldı.');
    api.yazi('Gişe', 'İki kişilik tek geçiş '+fmt(kopruUcreti())+'.');
  }
  function ekran(id,api) {
    if(!G || G.bitti) return;
    if(G.kule) return api.yazi('Şebeke yok','Saat Kulesi’nde hat kapalı.');
    guncelle();
    ({mesaj,rehber,haber})[id](api,G.mesajlar);
  }
  function fis(s) {
    const m=G.mesajlar;
    if(!m) return;
    const liste=Object.values(m.posta), adet=d=>liste.filter(k=>k.durum===d).length;
    const erken=adet('erken')+adet('ret'),gec=adet('gec'),sessiz=adet('cevapsiz'),ara=Object.keys(m.aramalar).length;
    if(erken+gec+ara) s.splice(s.length-1,0,['Dakkafon',erken+' yanıt, '+gec+' geç, '+sessiz+' yanıtsız, '+ara+' arama']);
  }
  return {guncelle,ekran,fis};
})();
