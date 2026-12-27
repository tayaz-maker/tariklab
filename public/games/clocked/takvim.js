'use strict';

const ONERI_TAKVIM={
  ilk:8, zamGunu:17, zam:.02, etiket:.03, bayram:24, bayramYevmiye:2.5, duyuru:5, aksam:1080, saat:60,
  tavan:5, taban:1, sikayet:3, kesik:2, itiraz:3, primEsigi:4, prim:15,
  harclik:1, cevap:1, baris:5, dene:2, pay:15,
  fal:{dk:6,isabet:.75}, kursun:{dk:12,isabet:.85},
  ozel:{fal:60,kursun:120,harclik:10},
  // kura() ile aynı dizi, ayrı bir kopya. Fal kart çekmez.
  carpan:1664525, ek:1013904223, bolen:4294967296
};

const Takvim=(()=>{
  if(SADE) return;
  const a=ONERI_TAKVIM;
  const defter=()=>G.takvim??={vardiya:0,prim:0,zam:0,itiraz:0,baris:{},fallar:[]};
  const tarih=()=>G.ebediye?'E'+G.ebediye.gun:'A'+G.gun;
  const bayram=()=>!G.ebediye && G.gun===a.bayram;
  const yuzde=n=>'%'+Math.round(n*100);
  const zam=DENGE.WAGE_BASE*a.zam;
  const tatil='Yarın bayram. Tam mesai yok. Yevmiye iki buçuk kat, ek iş açık.';
  const yevmiyeCarpani=()=>bayram()?a.bayramYevmiye:1;
  function aksam(once) {
    if(!G.ebediye && G.gun===a.bayram-1 && once<a.aksam && G.dk>=a.aksam) bildir(tatil);
  }
  function ilan() {
    if(G.ebediye) return '';
    if(G.gun===a.zamGunu) return 'Kurul · Asgari ömre '+yuzde(a.zam)+' zam. Tam mesaiye +'+fmt(zam)+'.';
    if(G.gun===a.zamGunu+1) return 'Nuri · Etikete bir '+yuzde(a.etiket)+' daha. Zam sabahı göremedi.';
    if(G.gun===a.bayram-1) return tatil;
    if(bayram()) return 'Bayram. Çalışana iki buçuk yevmiye, çalışmayana bayram. Kapıdaki çocuk Mesajlar’a da yazmış.';
    // Maaşı günlük yaşayan, mesaisiz günü bir akşam önceden öğrenirse hazırlanamaz.
    if(G.gun>=a.bayram-a.duyuru && G.gun<a.bayram-1) return 'Bayrama '+(a.bayram-G.gun)+' gün. O gün tam mesai yok, yevmiye iki buçuk kat. Gün yine eksiye yazar, şimdiden biriktir.';
    return '';
  }

  // Taban ücret ve performans hesabı depoda kalır. Puanı yalnız ek iş okur.
  const primVar=()=>G.takvim?.puan>=a.primEsigi;
  function ekNotu() {
    return primVar()?' · puan primi +'+a.prim+' dk':'';
  }
  // Depo dışındaki günlük iş: Kurul zammı oraya da işler, kurye puanı işlemez.
  function zamOde(ks) {
    if(G.gun<a.zamGunu) return;
    defter().zam+=zam;
    al(zam);
    ks.push('Kurul zammı +'+fmt(zam));
  }
  function bordro(c,s,ks) {
    const d=defter();
    if(c==='ek' && primVar() && s.bitti && d.primGun!==G.gun) {
      d.primGun=G.gun;
      d.prim+=a.prim;
      al(a.prim/a.saat);
      ks.push('puan primi +'+a.prim+' dk');
    }
    if(c!=='mesai' || !s.n || d.puanGun===G.gun) return;
    d.puanGun=G.gun;
    if(G.gun>=a.zamGunu) {
      d.zam+=zam;
      al(zam);
      ks.push('Kurul zammı +'+fmt(zam));
    }
    d.ham=clamp(Math.round(a.tavan*s.bitti/s.n),a.taban,a.tavan);
    d.sikayet=!!s.bitti && d.vardiya%a.sikayet===0;
    d.puan=d.sikayet?Math.max(a.taban,d.ham-a.kesik):d.ham;
    d.vardiya++;
    ks.push('kurye puanı '+d.puan+'/'+a.tavan+(d.sikayet?' · zil şikâyeti var, İşler’e bak':''));
  }
  function isler(api) {
    const d=G.takvim;
    if(!d?.vardiya) return;
    api.yazi('Kurye puanı · '+d.puan+'/'+a.tavan,G.ebediye?
      'Akrep’teki siciliniz saklıdır. Burada kendinizi yormanızı istemeyiz.':
      'Son tam mesai sayılır. '+a.primEsigi+' puandan itibaren ek işte ilk pakete +'+a.prim+' dk. Maaşın değişmez.');
    if(!d.sikayet) return;
    api.yazi('Teslimat notu · “Zile basmayın.”','Şikâyet · “Zile basmadı. Geldiğini nereden bileyim?”');
    if(!G.ebediye) api.islem('puan_itiraz','Teslimat notunu gönder · puanın '+d.ham+' olur',a.itiraz,()=>{
      d.puan=d.ham;
      d.sikayet=false;
      d.itiraz++;
      return 'İtiraz kabul edildi. Müşteriye haber vermek için zile bastık.';
    });
  }

  // Sadece öğrenilmiş küslükler görünür. Borç ve kırgınlık ayrı kayıtlardır.
  const baristi=(kim,kime)=>!!G.takvim?.baris[kim+'_'+kime];
  function bayramlas(api) {
    // Köprüyü erken geçen de bayram sabahı mahallesinden telefon alır.
    const eb=!!G.ebediye, gun=G.gun+(eb?G.ebediye.gun-1:0);
    if(gun!==a.bayram) return;
    const d=defter(), dk=eb?a.ozel.harclik:a.harclik;
    if(!d.cocuk) {
      api.yazi('Üst katın küçüğü',eb?'Elinizi öperim. Bir dakika rica etsem? Kalanı santral alıyormuş.':
        'Elini öptüm. Bir dakika verir misin? Şeker aldım. Yemeye vaktim kalmadı.');
      api.islem('harclik','Harçlık gönder · −'+dk+' dk',a.cevap,()=>{
        if(G.t<=dk/a.saat) return 'Santral payı çıkınca harçlığa yetmedi.';
        d.cocuk='verdi';
        d.harclik=dk;
        ver(dk/a.saat,'Bayram harçlığı');
        Baglar.gozle('harclik',['elif','hatice'],G.ad+' bayramda çocuğa bir dakika verdi.');
        return 'Elif · “Şekeri ambalajıyla cebine koydu. Dakikayı hemen harcadı.”';
      },G.t*a.saat<=dk+a.cevap*(eb?ONERI_TEL.santral:1)?'Saatin yetmez':'');
      api.islem('harclik_yok','Yalnızca bayramını kutla',a.cevap,()=>{
        d.cocuk='kutladi';
        Baglar.gozle('harclik','elif',G.ad+' bayramda çocuğa iyi dilek gönderdi.');
        return '“Seneye iki dakika verir misin?”';
      });
    } else api.yazi('Üst katın küçüğü',d.harclik?'Harçlığı aldı. Elini ikinci kez öpmek istiyor.':'Gelecek bayrama söz aldı.');
    for(const [kim,kime] of [['hatice','muhtar'],['kadir','amir'],['recep','kahveci']]) {
      const biliniyor=G.baglar?.notlar[kim] || (kim==='recep' && G.hikaye?.recep?.[2]);
      if(!biliniyor || [kim,kime].some(id=>G.baglar?.suskun.includes(id))) continue;
      const ad=KIM[kim].ad+' ile '+KIM[kime].ad;
      if(baristi(kim,kime)) {api.yazi(ad,'Barıştılar. İlk çayı kimin ödeyeceği belli değil.');continue;}
      api.islem('baris_'+kim,ad+' barışsın · ikisini ara',a.baris,()=>{
        d.baris[kim+'_'+kime]=a.baris*(eb?ONERI_TEL.santral:1);
        Baglar.gozle('baris_'+kim,[kim,kime],ad+' bayramda barıştı.');
        return ad+' barıştı. İkisi de öteki aradı sanıyor.';
      });
    }
  }

  function tahmin(id) {
    let tohum=G.ebediye?Math.imul(G.tohum+G.ebediye.gun,a.ek)>>>0:G.tohum;
    const cek=()=>{
      tohum=(Math.imul(a.carpan,tohum)+a.ek)>>>0;
      return tohum/a.bolen;
    };
    if(G.ebediye) {
      const isler=['banka','kafe','muzayede',...Sinir.isler.map(is=>is[0])];
      const gun=G.ebediye.gun, dogru=cek()<a[id].isabet;
      const yer=isler[dogru?gun:gun-1];
      const saat=yer==='turnike'?' Nöbet değişimi '+saatYaz(ONERI_SINIR.degisim)+'.':'';
      return {yer,metin:'Yarın '+EB_YER[yer].ad+' sizi bekliyor.'+saat};
    }
    // Gün içinde riskli bir seçim de sıradaki kartı değiştirebilir.
    function kart(buyuk) {
      const liste=OLAYLAR.filter(o=>o.buyuk===buyuk && o.gun.includes(haftaGunu(G.gun+1)) &&
        o.sart() && !G.buAy?.includes(o.id));
      let pay=cek()*liste.reduce((n,o)=>n+o.agirlik,0);
      return liste.find(o=>(pay-=o.agirlik)<0);
    }
    const buyuk=kart(true), kucuk=kart(false);
    let o=buyuk||kucuk;
    if(!o) return;
    if(cek()>=a[id].isabet) {
      const diger=OLAYLAR.filter(k=>k.buyuk===o.buyuk && k.yer!==o.yer);
      o=diger[Math.floor(cek()*diger.length)];
    }
    return {olay:o.id,metin:'Yarın · '+o.ad+' · '+yerAdi(o.yer)+'.'};
  }
  const bugun=()=>G.takvim?.fallar.at(-1)?.gun===tarih();
  function falMenu() {
    if(G.gun<a.ilk || (G.ebediye?G.ebediye.gun>=ONERI_EBEDIYE.gun:G.gun>=P1.gun)) return [];
    return ['fal','kursun'].map(id=>({
      id,t:id==='fal'?'Kahve falı':'Kurşun döktür',
      h:(G.ebediye?a.ozel[id]:a[id].dk)/a.saat,
      alt:id==='fal'?'yarına bir bak':'daha sık tutar',
      kapali:bugun()?'bugün baktın':0
    }));
  }
  function fal(id) {
    const sec=falMenu().find(s=>s.id===id);
    if(!sec || sec.kapali || G.t<=sec.h) return 'Yarına kalsın.';
    const f=tahmin(id);
    if(!f) return 'Fincan boş. Ücreti de boş ver.';
    ver(sec.h,sec.t);
    defter().fallar.push({...f,gun:tarih(),id,bedel:sec.h});
    return f.metin+(G.ebediye?' Yanılma hakkımız saklıdır.':' Elif’e haber vereceksen Haberler’e bak. Yanılabilirim.');
  }
  function haber(api) {
    const duyuru=ilan();
    if(duyuru) api.yazi('Duvar takvimi',duyuru);
    if(G.ebediye) api.yazi('Özel ücret kurulu','Zamlı etiketleriniz dün asıldı. Maaşınız yarın görüşülecek.');
    else if(G.gun>a.zamGunu+1) api.yazi('Asgari ömür','Kurul zammı '+yuzde(a.zam)+'. Ertesi sabah etiketlere '+yuzde(a.etiket)+' daha geldi.');
    const f=G.takvim?.fallar.at(-1);
    if(!f) return;
    if(!bugun()) {
      if(f.sonuc) api.yazi('Dünkü fal',f.sonuc);
      return;
    }
    api.yazi(f.id==='fal'?'Fincan':'Kurşun',f.metin);
    if(f.denedi) api.yazi('Elif','Yarın ilk iş oraya bakacak.');
    else api.islem('fal_elif','Elif’e yolu tarif et · tutarsa +'+a.pay+' dk, tutmazsa −'+a.pay+' dk onun saatinden',a.dene,()=>{
      f.denedi=true;
      return 'Elif · “Haber doğruysa sıra tutarım. Yanlışsa sana sıra gelir.”';
    });
  }
  function sabah() {
    if(!G.ebediye && G.gun===a.zamGunu+1 && !defter().etiket) {
      G.fiyat*=1+a.etiket;
      defter().etiket=true;
    }
    const f=G.takvim?.fallar.at(-1);
    if(!f || f.sonuc || bugun()) return;
    if(!!G.ebediye!==!!f.yer) {f.sonuc='Köprünün öbür ucunda fal geçmiyor.';return;}
    const tuttu=f.yer?Ebediye.hedef().yer===EB_YER[f.yer]:[G.ajanda.buyuk,G.ajanda.kucuk].includes(f.olay);
    f.sonuc=tuttu?'Tuttu.':'Tutmadı.';
    if(f.denedi) {
      if(tuttu) G.elifSaat+=a.pay/a.saat;
      else elifSure(a.pay);
      f.sonuc+=' Elif '+(tuttu?'sıra tutup '+a.pay+' dk kazandı.':'yanlış kapıda '+a.pay+' dk kaybetti.');
      Baglar.gozle('fal_'+f.gun,'elif',f.sonuc);
      bildir(f.sonuc,tuttu?'iyi':'kotu');
    }
  }
  function fis(s) {
    const d=G.takvim;
    if(!d) return;
    if(d.vardiya) s.push(['Kurye puanı',d.puan+'/'+a.tavan+' · '+d.itiraz+' itiraz · prim '+fmt(d.prim/a.saat)]);
    if(d.zam) s.push(['Kurul zammı','+'+fmt(d.zam)]);
    if(d.cocuk) s.push(['Bayram',d.harclik?'Harçlık '+d.harclik+' dk':'Yalnızca kutladın']);
    const sure=Object.values(d.baris);
    if(sure.length) s.push(['Barışanlar',sure.length+' çift · '+sure.reduce((x,y)=>x+y,0)+' dk']);
    if(d.fallar.length) s.push(['Fal ve kurşun',fmt(d.fallar.reduce((h,f)=>h+f.bedel,0))+' · '+(d.fallar.at(-1).sonuc||'Yarın belli olur.')]);
  }
  function soz(son) {
    const d=G.takvim;
    if(!d) return '';
    const iz=d.harclik?'Bayramda elini öpen çocuk':Object.keys(d.baris).length?'Bayramda barışanlar':
      d.fallar.length?'Fala bakan kahveci':d.vardiya?'Zile basma diyen müşteri':'';
    if(!iz) return '';
    return iz+' '+({dagit:'payını Elif’e bıraktı.',baskan:'ilk dilekçeyi senin kapına bıraktı.',kac:'kapına bir dönüş bileti astı.'})[son];
  }
  Dakka.bagla('mesaj',bayramlas);
  Dakka.bagla('isler',isler);
  Dakka.bagla('haber',haber);
  return {zamOde,sabah,ilan,aksam,bayram,yevmiyeCarpani,baristi,ekNotu,bordro,falMenu,fal,fis,soz};
})();
if(!SADE) Mahalle.ekle(Takvim);
