'use strict';

// Hatice'nin defteri. Her mahallede ayrı sıra, bütün hayat boyunca tek kayıt.
const ONERI_GUN={
  islem:2, dakika:60, uyeler:3, ilkSira:2, kacis:3, iyi:1, ayrilma:1,
  akrep:{ilk:8,donem:7,pay:2,risk:12,imzaSon:21,tasima:6,rapor:2,dugun:18,zarfSon:25,ince:1,kalin:3},
  ebediye:{ilk:2,donem:1,pay:6,risk:3,imzaSon:6,tasima:12,rapor:5,dugun:4,zarfSon:6,ince:4,kalin:9}
};
const Gun=(()=>{
  if(SADE) return;
  const a=ONERI_GUN;
  const sehir=()=>G.ebediye?'ebediye':'akrep';
  const gun=()=>G.ebediye?.gun||G.gun;
  const yer=()=>a[sehir()];
  const kaynak=()=>G.ebediye?'mudire':'hatice';
  const evSahibi=()=>G.ebediye?'Banka Müdiresi':'Hatice Teyze';
  const sira=()=>Math.floor((gun()-yer().ilk)/yer().donem)+1;
  const tarih=i=>yer().ilk+(i-1)*yer().donem;
  const noter=()=>G.gunDefteri??={};
  const defter=()=>noter()[sehir()]??={zarflar:[],kayit:[]};
  const boyCizgileri=()=>G.hikaye?.hatice?.[0]==='evet';
  const damga=()=>sehir()+'_'+gun();
  const acik=()=>gun()>=yer().ilk && !G.kule;
  const deger=h=>h>0?'+'+fmt(h):fmt(h);
  const borc=(b,y)=>b.aldi?(a.uyeler-b.paylar)*y.pay:0;
  // Pay, sıradaki tur açılana kadar yatırılabilir. Oyuncu bunu bilsin: bayramdan önce yatırmak zorunda değil.
  const sonGun=()=>tarih(sira()+1)-1;
  const mehil=()=>sonGun()>gun()?' Son gün '+sonGun()+'.':'';
  const adlar={kacti:'kaçtın',ayrildi:'ayrıldın',yarim:'pay eksik',tamam:'tamamlandı'};
  function yaz(is,h=0,itibar=0) {
    const eski=G.itibar;
    G.itibar=clamp(eski+itibar,0,DENGE.REP_CAP);
    const fark=G.itibar-eski;
    defter().kayit.push({gun:gun(),is,h,itibar:fark});
    if(h>0) al(h);
    if(h<0) ver(-h,is);
    G.gost=G.t;
  }
  // Ödeme koşulu, telefonda geçen gerçek dakikaları da içerir.
  function tus(api,id,ad,h,fn) {
    const sure=a.islem*(G.ebediye?ONERI_TEL.santral:1);
    const engel=h<0 && G.t+h<=sure/a.dakika?'Saatin yetmez':'';
    api.islem('gun_'+id,ad+(h?' · '+deger(h):''),a.islem,fn,engel);
  }
  function duyur(kod,soz) {
    Baglar.gozle(sehir()+'_'+kod,kaynak(),soz);
  }
  function bitir(b,son) {
    b.son=son;
    if(son==='kacti') duyur('kacis',G.ad+' sırayı aldı. Sonraki payı getirmedi.');
    if(son==='yarim') duyur('yarim',G.ad+' grubun payını aksattı.');
    if(son==='tamam') duyur('tam',G.ad+' son payı da yatırdı.');
  }
  function sabah() {
    if(!G || G.bitti || G.t<=0 || G.kule) return;
    // Köprüden geçerken de zarf yolda kalmaz. Bir önceki günün takısı aynen döner.
    for(const d of Object.values(noter())) for(const z of d.zarflar) {
      if(z.donus || z.tarih===damga()) continue;
      z.donus=damga();
      if(z.h>0) {
        al(z.h);
        G.gost=G.t;
        bildir('Takı defteri · '+fmt(z.h)+' geri geldi.','iyi');
      }
    }
    // Yeni adrese geçince eski halkanın kalan payı hâlâ defterde.
    const eski=noter().akrep?.grup;
    if(G.ebediye && eski && !eski.son) {
      eski.son=eski.aldi?'kacti':'ayrildi';
    }
    if(!acik()) return;
    const b=defter().grup;
    if(!b || b.son) return;
    if(b.paylar<sira()-1) bitir(b,'yarim');
  }

  function grup(api,d,y) {
    const b=d.grup, tur=sira(), pot=y.pay*a.uyeler;
    if(!b && tur===1) api.yazi(evSahibi(),G.ebediye?
      'Vade salonuna hoş geldiniz. Burada hafta beklemiyoruz. Her sabah bir kabul günüdür.':
      'Elif sandalyeleri saydı. “Üç kişiyiz. Biri borçlanmazsa herkes oturur.”');
    if(!b) {
      if(tur>1) return api.yazi('Sıra doldu','İlk payı verenlerin adı yazıldı.');
      api.yazi('Üç kişilik halka','Üç '+(G.ebediye?'gün':'hafta')+' boyunca her '+(G.ebediye?'gün ':'hafta ')+fmt(y.pay)+
        '. İkinci sırada '+fmt(pot)+' senin. Payı kaçırırsan sıra düşer.');
      tus(api,'katil','İlk payı ver',-y.pay,()=>{
        d.grup={paylar:1,sira:a.ilkSira};
        yaz('Saat Günü',-y.pay);
        return 'Adın ikinci satırda. Öne geçersen toplu saati bugün alırsın, bu haftanın kirasına yetişir.';
      });
      return;
    }
    const kalan=borc(b,y);
    api.yazi('Saat Günü · '+(b.son?adlar[b.son]:b.sira+'. sıra'),
      'Ödenen '+fmt(b.paylar*y.pay)+(b.aldi?' · Alınan '+fmt(pot):' · Sıran '+tarih(b.sira)+'. gün')+
      (kalan?'\nKalan pay borcu '+fmt(kalan):'')+(!b.son && b.paylar<tur && tur<=a.uyeler?'\nBu payı yatırmak için'+(mehil()||' son gün bugün.').toLowerCase():''));
    if(b.son) return;
    if(tur===1 && !b.aldi && b.sira!==1)
      tus(api,'one','Öne geç · toplu saat bugün',0,()=>{
        b.sira=1;
        yaz('Sıra değişti');
        return evSahibi()+' ikinci sıraya geçti.';
      });
    if(b.paylar<tur && tur<=a.uyeler)
      tus(api,'ode','Sıradaki payı yatır',-y.pay,()=>{
        b.paylar++;
        yaz('Saat Günü',-y.pay);
        if(b.paylar===a.uyeler && b.aldi) bitir(b,'tamam');
        return b.son?'Hesabın kapandı. Sandalyeler sende.':'Payın deftere geçti.';
      });
    if(!b.aldi && tur>=b.sira && b.paylar>=Math.min(tur,a.uyeler))
      tus(api,'al','Toplu saati al',pot,()=>{
        b.aldi=true;
        yaz('Toplu saat',pot);
        if(b.paylar===a.uyeler) bitir(b,'tamam');
        return 'Toplu saat kolunda. '+(b.son?'Hesap tamam.':'Diğerleri sırada.');
      });
    if(kalan) {
      tus(api,'kac','Ödemeden kaç · −'+a.kacis+' itibar',0,()=>{
        bitir(b,'kacti');
        yaz('Grubu ortada bıraktın',0,-a.kacis);
        return evSahibi()+' kalan '+fmt(kalan)+' için adını silmedi.';
      });
    } else if(!b.aldi && b.paylar<a.uyeler) {
      tus(api,'birak','Payları bırak · −'+a.ayrilma+' itibar',0,()=>{
        bitir(b,'ayrildi');
        yaz('Sırayı bıraktın',0,-a.ayrilma);
        duyur('ayrilik',G.ad+' sırasını bıraktı.');
        return 'Yatırdığın paylar sıradakine kaldı.';
      });
    }
  }
  function donusum(api,d,y) {
    if(gun()<y.risk) return;
    if(d.bina) return api.yazi('Dönüşüm · '+d.bina.gun+'. gün',d.bina.soz);
    if(gun()>y.imzaSon) return api.yazi('Dönüşüm','İmza süresi doldu. Karar defteri kapandı.');
    const e=!!G.ebediye, eski=G.evsiz;
    const tutar=!e && boyCizgileri()?0:y.rapor;
    api.yazi(e?'Cephe yenileme':'Bina riskli · '+y.imzaSon+'. gün son',
      e?'Terasın manzarasını özel mülkiyete açıyoruz. Görüşünüzü satın alabilir miyiz?':
      (eski?'Eski kiracıdan da imza istiyorlar.':'Müteahhit kapıda. İmza atarsan bu gece Elif’le dışarıdasınız.')+
      (boyCizgileri()?' Hatice boy çizgilerinin fotoğrafını buldu. İtiraz masrafsız.':''));
    tus(api,'imza',e?'Manzara hakkını devret':eski?'Eski kiracı olarak imzala':'İmzala ve evi boşalt',y.tasima,()=>{
      if(!e && !eski) {
        G.evsiz=G.yorgun=G.kiraTamam=true;
        G.tabak=false;
        const kapi=noktalar.find(n=>n.fn===ev);
        if(kapi) kapi.ad='Kapı önü · Yer bul';
      }
      const soz=e?'Çatı ortak kaldı. Manzaranın tapusu başkasında.':
        eski?'Boşalttığın daireye bir de imza attın.':'Elif kapının tokmağını söküp çantaya attı. “Yeni yerin kapısı olmazsa?”';
      d.bina={gun:gun(),imza:true,soz};
      yaz('Dönüşüm imzası',y.tasima);
      duyur('imza',G.ad+' dönüşüm kâğıdını imzaladı.');
      return soz;
    });
    tus(api,'itiraz','İtiraz et · +'+a.iyi+' itibar'+(!e && G.kiraSeri && !eski?' · kira uyarısı silinir':''),-tutar,()=>{
      if(!e && !eski) G.kiraSeri=0;
      const soz=e?'Seyir hakkı herkeste kaldı. Masrafı yalnız size yazdık.':
        eski?'Kiracı listesine eski sakinleri de yazdılar.':'Hatice raporu geri çevirdi. Birikmiş kira varsa hâlâ duruyor.';
      d.bina={gun:gun(),imza:false,soz};
      yaz('Dönüşüm itirazı',-tutar,a.iyi);
      duyur('itiraz',G.ad+' itiraz dilekçesi verdi.');
      return soz;
    });
  }
  function zarf(h,tur) {
    const z={h,tur,tarih:damga(),gun:gun(),az:h<yer().kalin};
    defter().zarflar.push(z);
    if(z.az) duyur('az_'+tur+'_'+gun(),G.ad+(h?' takıya '+fmt(h)+' ayırdı.':' takı yerine halaya girdi.'));
    return h?'Deftere '+fmt(h)+' yazıldı. Sabah aynısı döner.':'Zarf boş. Adın okunuyor.';
  }
  function dugun(id) {
    if(!acik() || !['ince','kalin','halay'].includes(id)) return '';
    if(defter().zarflar.some(z=>z.tarih===damga() && z.tur==='kahve')) return '';
    return ' '+zarf(-O.secim[id][0],'kahve');
  }
  function taki(api,d,y) {
    if(gun()>=y.dugun && gun()<=y.zarfSon && !d.zarflar.some(z=>z.tur==='davet')) {
      api.yazi(G.ebediye?'Nikâh salonu · Davet':'Elif · Üst kat evleniyor',
        (G.ebediye?'Katkınızı hanenize iade etmekten mutluluk duyarız.':'“Takıyı bana ver, ben götüreyim. Adımızı da iri yaz.”')+
        ' Aynı saat sabah geri gelir. Küçük zarf konuşulur.');
      for(const ad of ['ince','kalin']) tus(api,'taki_'+ad,ad==='ince'?'İnce zarf':'Kalın zarf',-y[ad],()=>{
        yaz('Düğün takısı',-y[ad]);
        return zarf(y[ad],'davet');
      });
    }
    for(const z of d.zarflar) api.yazi('Takı · '+z.gun+'. gün',
      (z.tur==='kahve'?'Kahve':'Davet')+' · '+(z.h?fmt(z.h)+(z.donus?' geri geldi.':' geri gelecek.'):'Halay.')+
      (z.az?' Küçük zarfı ayrı yazdılar.':''));
  }
  function ekran(api) {
    if(G.kule) return;
    if(!acik()) return api.yazi('Saat Günü',evSahibi()+' ilk payı '+yer().ilk+'. gün topluyor.');
    const d=defter(),y=yer();
    grup(api,d,y);
    donusum(api,d,y);
    taki(api,d,y);
  }
  function ilan() {
    if(!acik()) return '';
    const y=yer();
    if(gun()===y.ilk) return evSahibi()+' Saat Günü için sıra açtı.';
    if(gun()===y.risk) return G.ebediye?'Çatı için ortak malik aranıyor.':'Bina riskli. Müteahhit imza topluyor.';
    if(gun()===y.dugun) return 'Düğün var. Takı defteri Saat Günü’nde.';
    if(defter().grup && !defter().grup.son && gun()===tarih(sira()) && sira()<=a.uyeler)
      return 'Saat Günü · Yeni pay sırası açıldı.'+mehil();
    return '';
  }
  function baglar(bag) {
    for(const [id,d] of Object.entries(noter())) {
      const b=d.grup, k=id==='akrep'?'hatice':'mudire';
      if(!b) continue;
      const pay=borc(b,a[id]);
      if(pay) bag('ben',k,'borç','Saat Günü '+fmt(pay));
      if(['kacti','yarim'].includes(b.son)) bag(k,'ben','küs','Grubun payı eksik kaldı.');
    }
  }
  function fis(s) {
    for(const [id,d] of Object.entries(G.gunDefteri||{})) {
      const b=d.grup, bolge=id==='akrep'?'':'Ebediye · ';
      if(b) s.push([bolge+'Saat Günü',fmt(b.paylar*a[id].pay)+' yatırdın, '+
        fmt(b.aldi?a[id].pay*a.uyeler:0)+' aldın · '+(adlar[b.son]||'sırada')]);
      if(b && borc(b,a[id])) s.push([bolge+'Eksik pay',fmt(borc(b,a[id]))]);
      if(d.bina) s.push([bolge+'Dönüşüm',(d.bina.imza?'imza':'itiraz')+' · '+
        deger(d.kayit.find(k=>k.is.startsWith('Dönüşüm')).h)]);
      if(d.zarflar.length) {
        const toplam=z=>z.reduce((u,v)=>u+v.h,0);
        s.push([bolge+'Takı',fmt(toplam(d.zarflar))+' taktın, '+fmt(toplam(d.zarflar.filter(z=>z.donus)))+' döndü']);
      }
    }
  }
  function soz(son) {
    const d=Object.values(G.gunDefteri||{}).find(v=>v.grup||v.bina||v.zarflar.length);
    if(!d) return '';
    const iz=d.grup?.son==='kacti'?'eksik payın':d.bina?'dönüşüm kâğıdın':d.zarflar.length?'takı zarfın':'sıra numaran';
    return {dagit:'Saatler dağıldı. Defterin arasından '+iz+' düştü.',
      baskan:'İlk gelen evrak senin '+iz+'. Altında kendi mührün var.',
      kac:'Elif cebini yokladı. “Şu '+iz+' ne olacak?”'}[son]||'';
  }
  Dakka.bagla('gun',ekran);
  for(const kanal of ['haber','mesaj']) Dakka.bagla(kanal,api=>{
    if(G.kule || !acik()) return;
    const haber=ilan();
    if(haber) {
      api.yazi(kanal==='haber'?'Saat Günü':evSahibi(),haber);
      api.git('gun','Deftere bak');
    }
    if(kanal==='haber' && !G.ebediye) {
      const bilgi=Baglar.bilgi('kahveci').find(h=>h.id.startsWith('akrep_az_') || h.id==='akrep_kacis');
      if(bilgi) api.yazi('Kahveci duydu',bilgi.metin);
    }
  });
  return {sabah,fis,soz,ilan,dugun,baglar};
})();

if(!SADE) Mahalle.ekle(Gun);
