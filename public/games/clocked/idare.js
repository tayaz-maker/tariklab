'use strict';

// Evrak işi dakikadan, kâğıt ve pul bilekten gider. Karşı kıyıda
// işlem dakikalarını Dakkafon, gişe bedellerini İdare ikiye katlar.
const ONERI_IDARE={
  yoklama:9, kupon:12, ilkGun:1, ilkSira:101, siraAraligi:800,
  dk:{sira:3, kimlik:2, ortak:4, bilek:2, evrak:4, karbon:1, pul:3, kupon:2},
  kopya:.25, pul:.5, iade:1, aranma:1, dikkat:25, tarife:2,
  pay:1, kasaPayi:1, muhurler:['Akrep','Yelkovan','Sarkaç','Zemberek'],
  carpan:2654435761, aralik:4294967296
};

const Idare=(()=>{
  if(SADE) return;
  const a=ONERI_IDARE;
  const defter=()=>G.idare??={dosyalar:{},kuponlar:[]};
  const sehir=()=>G.ebediye?'ebediye':'akrep';
  const tarih=()=>G.ebediye?'Ebediye '+G.ebediye.gun+'. gün':'Akrep '+G.gun+'. gün';
  // Köprüden geçmek sabah sayılmaz.
  const gun=()=>G.gun+(G.ebediye?G.ebediye.gun-a.ilkGun:0);
  const katsayi=()=>G.ebediye?a.tarife:1;
  const dakika=dk=>dk*(G.ebediye?ONERI_TEL.santral:1);
  const yetmez=(dk,h)=>G.t<=h+dakika(dk)/ONERI_TEL.oturum?'Saatin yetmez':'';
  const tutar=h=>fmt(h*katsayi());
  const sonKupon=()=>G.idare?.kuponlar.at(-1);
  const yoklamaVar=()=>!!G.ebediye || G.gun>=a.yoklama;
  const kuponVar=()=>!!G.ebediye || G.gun>=a.kupon;
  const kapanis=()=>G.ebediye?G.ebediye.gun>=ONERI_EBEDIYE.gun:G.gun>=P1.gun;
  const imza=()=>G.hikaye?.muhtar?.[0]==='evet';
  const sahit=()=>G.ajanda?.bitti?.denetim==='sahit';

  function yoklama(api) {
    if(G.kule || !yoklamaVar()) return;
    const eb=!!G.ebediye, kent=sehir();
    const d=defter().dosyalar, k=d[kent]||{kalem:[]};
    const baslik=eb?'Özel yoklama':'Vakit Zabıtası · Yoklama';
    api.yazi(baslik+(k.no?' · Sıra '+k.no:''),
      k.bitti?k.sonuc:eb?'Kimliğinizi, bileğinizi ve evrakınızı rica edeceğiz. Bekleme süreniz size aittir.':
      'Kimlik, bilek, evrak. Üçü de seninse kısa sürer.');
    function sec(id,ad,dk,bedel,fn) {
      const h=bedel*katsayi();
      api.islem('yoklama_'+id,ad+(h?' · −'+fmt(h):''),dk,()=>{
        d[kent]=k;
        if(h) ver(h,'Yoklama');
        k.kalem.push({tarih:tarih(),ad,dk:dakika(dk),bedel:h});
        return fn();
      },yetmez(dk,h));
    }
    if(!k.no) {
      sec('sira',eb?'Sıra talep et':'Sıra numarası al',a.dk.sira,0,()=>{
        k.no=a.ilkSira+(G.tohum%a.siraAraligi);
        return eb?'Öncelikli sırada yeriniz ayrıldı.':'Sıran yandı. Bu iyi bir şey.';
      });
    } else if(!k.kimlik) {
      api.yazi('Kimlik','Mühür basılınca '+fmt(a.iade)+' sıra iadesi var. İki ad yazarsan iade Elif’e gider.');
      sec('kimlik','Kendi adına başvur',a.dk.kimlik,0,()=>{
        k.kimlik='tek';
        return eb?'Tek kişilik dosyanızı açtık.':'Kimlikteki kadar genç görünmüyorsun.';
      });
      if(G.elifSaat!=null) sec('ortak','Elif’i de dosyaya yaz',a.dk.ortak,0,()=>{
        k.kimlik='ortak';
        return 'Elif · Aynı adresteyiz. Bak, bu kez işe yaradı.';
      });
    } else if(!k.bilek) {
      api.yazi('Bilek',eb?'Saatinizi cama yaklaştırır mısınız?':'Kolu cama daya. Camın öte yanında da bir kol var.');
      sec('bilek','Bileği okut',a.dk.bilek,0,()=>{
        k.bilek=fmt(G.t);
        return eb?'Beyanınızla nabzınız örtüşüyor.':'Çalışıyor. Şimdilik.';
      });
    } else if(!k.evrak) {
      api.yazi('Evrak',eb?'Aslı sizde kalabilir. Bir örneği yeterli.':'Aslı sende kalsın. Biz gölgesini saklıyoruz.');
      if(imza() || sahit()) {
        const belge=sahit()?'Denetimdeki şahitlik tutanağı':'Muhtarın mor şeridi';
        sec('karbon',belge,a.dk.karbon,0,()=>{
          k.evrak=belge;
          return belge+' kabul edildi. Fotokopi bedeli düştü.';
        });
      }
      const elle=!eb && kesildi();
      if(elle) api.yazi('Elektrik yok','Muhtarın çoğaltma kâğıdı var. İşi elle görür.');
      sec('evrak',elle?'Muhtara elle kopyalat':'Fotokopi çektir',
        a.dk.evrak+(elle?a.dk.evrak:0),a.kopya,()=>{
          k.evrak=elle?'El yazısı':'Fotokopi';
          return eb?'Nüshanızı arşivimize aldık.':elle?'Şükrü burnunu biraz uzun çizdi.':'Yüzün karanlık çıkmış. Devlet dairesi, olur.';
        });
    } else if(!k.bitti) {
      const ortak=k.kimlik==='ortak';
      const pay=ortak?'Elif’e':'Sana';
      api.yazi('Damga pulu',pay+' '+fmt(a.iade)+' geri gelir. '+
        (eb?'Dikkat '+a.dikkat+' puan azalır.':'Aranma '+a.aranma+' azalır.'));
      sec('pul','Pulu yapıştır',a.dk.pul,a.pul,()=>{
        k.bitti=true;
        if(ortak) {
          G.elifSaat+=a.iade;
          if(G.elifSaat>ONERI_ELIF.uyari) G.elifUyari=false;
        }
        else al(a.iade);
        if(eb) G.ebediye.dikkat=Math.max(0,G.ebediye.dikkat-a.dikkat);
        else G.aranma=Math.max(0,G.aranma-a.aranma);
        k.sonuc=pay+' '+fmt(a.iade)+' iade edildi. '+(eb?'İşleminiz tamamlandı.':'İmza kurudu. Sıradaki.');
        Baglar.gozle('yoklama_'+kent,ortak?'elif':'muhtar',G.ad+' yoklamadan geçti.');
        return k.sonuc;
      });
    }
    for(const kayit of Object.values(d)) {
      const satirlar=kayit.kalem.map(i=>i.tarih+' · '+i.ad+' · '+i.dk+' dk'+(i.bedel?' · −'+fmt(i.bedel):''));
      api.yazi('Tutanak '+kayit.no,satirlar.join('\n'));
    }
  }

  // Aynı gündeki dört biletten biri oyuncunun. Üç pay kazanana gider.
  // Çekiliş ne günlük olay kurasını ne de sokağın rastgeleliğini tüketir.
  function bilet(i) {
    const d=defter(), bedel=a.pay*katsayi();
    if(sonKupon()?.gun===gun() || kapanis() || G.t<=bedel) return;
    const zar=(Math.imul(G.tohum^gun(),a.carpan)>>>0)/a.aralik;
    d.kuponlar.push({
      gun:gun(),tarih:tarih(),secim:i,damga:Math.floor(zar*a.muhurler.length),
      bedel,dk:dakika(a.dk.kupon),kasa:bedel*a.kasaPayi
    });
    ver(bedel,'Kupon');
    // Aynı kayıtta hem ödenmiş tutar hem de değişmeyecek çekiliş var.
    // Sonuç beklenirken yükleme olursa yeniden ücret alınmayacak.
    kaydet();
    return G.ebediye?'Biletiniz hazır. Sonucu sabah bildireceğiz.':'Bileti aldın. Yarın sabaha kadar kaybetmezsin.';
  }
  function sonuc(k) {
    if(!k.odendi) return 'Sabah çekilecek.';
    return 'Çıkan mühür '+a.muhurler[k.damga]+'. '+(k.odul?'Kazandın · +'+fmt(k.odul):'İkramiye yok.');
  }
  function kupon(api) {
    if(G.kule) return;
    if(!kuponVar()) return api.yazi('Merkez Vakit İdaresi','Kupon gişesi '+a.kupon+'. gün açılır.');
    const eb=!!G.ebediye, adet=a.muhurler.length, k=sonKupon();
    const odul=a.pay*(adet-a.kasaPayi);
    api.yazi(eb?'Özel çekiliş':'Merkez Vakit İdaresi · Kupon',
      (eb?'Bir mühür seçmenizi rica ederiz.':'Sabaha hangi mühür basılır?')+' '+
      adet+' bilet, bir kazanan. Biri senin, kalanı başka kollarda. Sabah kazanana '+tutar(odul)+
      ', kasaya '+tutar(a.pay*a.kasaPayi)+'.');
    if(k && !k.odendi) api.yazi('Gişe kapalı',eb?'Biletiniz sabah çekilişine katılacaktır.':'Bir bileğin bir bileti olur.');
    else if(kapanis()) api.yazi('Gişe kapalı','Yarın için bilet basılmıyor.');
    else a.muhurler.forEach((ad,i)=>api.islem('kupon_'+i,ad+' · −'+tutar(a.pay),
      a.dk.kupon,()=>bilet(i),yetmez(a.dk.kupon,a.pay*katsayi())));
    for(const eski of [...(G.idare?.kuponlar||[])].reverse())
      api.yazi(eski.tarih+' · '+a.muhurler[eski.secim],
        '−'+fmt(eski.bedel)+' · '+eski.dk+' dk. '+sonuc(eski));
  }
  function sabah() {
    if(!G || G.bitti || G.kule || G.t<=0) return;
    const k=sonKupon();
    if(!k || k.odendi || k.gun>=gun()) return;
    k.odendi=gun();
    k.odul=k.damga===k.secim?k.bedel*(a.muhurler.length-a.kasaPayi):0;
    if(k.odul) al(k.odul);
  }
  function ilan() {
    if(!G || G.kule) return '';
    const k=sonKupon();
    if(k?.odendi===gun()) return 'Kupon · '+sonuc(k);
    if(!G.ebediye && G.gun===a.yoklama) return 'e-Vakit · Yoklama sırası açıldı.';
    if(!G.ebediye && G.gun===a.kupon) return 'Kupon · Dört payın biri kasaya. İdarenin şansı hep yerinde.';
    if(G.ebediye?.gun===a.ilkGun) return 'Yoklama ve çekiliş için özel gişelerimiz hizmetinizde.';
    return '';
  }
  function fis(s) {
    const d=G.idare;
    if(!d) return;
    const liste=[];
    for(const k of Object.values(d.dosyalar)) {
      const bedel=k.kalem.reduce((n,i)=>n+i.bedel+i.dk/ONERI_TEL.oturum,0);
      const kime=k.kimlik==='ortak'?'Elif’e':'sana';
      liste.push(['Yoklama '+k.no,fmt(bedel)+' · '+(k.bitti?kime+' +'+fmt(a.iade):'yarım')]);
    }
    const b=d.kuponlar;
    if(b.length) {
      const toplam=id=>b.reduce((n,i)=>n+(i[id]||0),0);
      const net=toplam('odul')-toplam('bedel');
      liste.push(['Kupon · '+b.length+' bilet',fmt(toplam('bedel'))+' yatırıldı'],
        ['İkramiye',fmt(toplam('odul'))],['Kupon neti',(net>0?'+':'')+fmt(net),net<0?'kotu':'iyi'],
        ['Kasa payı',fmt(toplam('kasa'))]);
      if(!b.at(-1).odendi) liste.push(['Son bilet',G.neden?'Sabahı görmedi.':'Çekiliş sabah.']);
    }
    s.push(...liste);
  }
  function soz(son) {
    const d=G.idare, k=sonKupon(), yok=Object.values(d?.dosyalar||{}).at(-1);
    if(!k && !yok) return '';
    const iz=k?'Son biletinde '+a.muhurler[k.secim]+' var.':'Yoklamada sıran '+yok.no+'.';
    const kapanis=k?{
      dagit:'İdare kasa payını ilk kez sıraya dağıttı.',
      baskan:'Yarın hangi mührün basılacağını artık sen biliyorsun.',
      kac:'Elif koçanın arkasına yeni adresinizi yazdı.'
    }:{
      dagit:'Zabıta kapıdaki sırayı da içeri aldı.',
      baskan:'Yoklamada senin adını okudular. Bu defa masanın arkasından cevap verdin.',
      kac:'Elif sıra numarasından bir kayık yaptı.'
    };
    return iz+' '+kapanis[son];
  }
  Dakka.bagla('evakit',yoklama);
  Dakka.bagla('kupon',kupon);
  Dakka.bagla('haber',api=>{const metin=ilan();if(metin) api.yazi('İdareden',metin);});
  return {sabah,ilan,fis,soz};
})();
if(!SADE) Mahalle.ekle(Idare);
