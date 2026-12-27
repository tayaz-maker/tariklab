'use strict';
// Saatler ve adresler bu kartlardan okunur. Sağ kalan, yevmiyesini sabah alır.
const ONERI_EDEBI={
  ilk:8, saat:60, gun:24, ilkOmur:33, emek:23.8, sinir:3, akil:5, basamak:20, sir:60,
  tanis:2, konus:2, cevap:[3,2,1], haber:24, yakin:32, son:5, bekle:5,
  // ad, yer, x, y, ilk dakika, son dakika, haber bağı
  kisi:{
    sehrazat:['Şehrazat Anlatır','Gece radyosu',266,336,1260,1740,'perde'],
    rasit:['Raşit Kolçak','Saatçinin karşısı',385,186,960,1380,'kadir'],
    kihano:['Kihano Bey','Köprü altı',933,336,420,1140,'sadik'],
    sadik:['Sadık Göbekli','Köfte arabası',890,338,600,1260,'kihano'],
    palto:['Memur Saffet','Berber önü',173,337,480,1140,'katip'],
    katip:['Kâtip Baki','Muhtarlık',867,187,480,1080,'muhtar'],
    gurkan:['Gürkan Hamamcı','Depo durağı',753,187,360,780,'amir'],
    kazan:['Kazan Ustası','Bakkal karşısı',100,331,480,1140,'nuri'],
    perde:['Perdeci Hamdi','Kahvehane yanı',566,185,1200,1620,'kahveci'],
    bihruz:['Bihruz Bey','Kafe Sonsuz',424,198,540,1440,'patron']
  }
};
const Edebi=(()=>{
  if(SADE) return;
  const a=ONERI_EDEBI, kim=a.kisi, adlar=Object.keys(kim);
  // İstek ve üç karar. Net saat, itibar ve aranma aynı satırdan uygulanır.
  const is={
    sehrazat:['Masalı bitirirsem yarın yayın yok. Her geceye bir gün veriyorlar.',
      ['Kayda al','Bir gece daha yayın var. Perdeci o saati bekleyecek.',-.5,1],
      ['Perdeciye devret','Perdeci sahnede. Masalcının payı yarım kaldı.',0,0],
      ['Yayını kes','Cızırtı durdu. Yarınki yevmiye de kesildi.',0,-1]],
    rasit:['Kadir kasayı açık bırakmış. Şu dükkâna kaç adım? Ben saymadım.',
      ['Kadir’i uyar','Kasa kapandı. Raşit kendi hesabını anlattı.',-.5,1],
      ['Raşit’e iş bul','Amir bir yer açtı. Kadir kimin kapıda olduğunu öğrenemedi.',-1,1],
      ['Sessiz kal','Alarm çaldı. Sen de tutanağa girdin.',0,0,1]],
    kihano:['Dev her gün bir komşuyu yutuyor. Dürbünü tut. Ya bir gün gözüm açılırsa?',
      ['Kule yolunda eşlik et','Kalkandaki yağ lekesi Kule’nin gölgesine denk geldi.',-1,1],
      ['Sadık’ı çağır','Dürbün köftecide rehin. Akşam yemeği çıktı.',0,0],
      ['Kapağı indir','Kihano gitti. Kaldırımda bir tencere kapağı.',0,-1]],
    sadik:['Büfe ruhsatına bir sıra fişi lazım. Arabayı kaldırırlarsa açız.',
      ['Sıra fişini ver','Ruhsatı aldı. Kihano’nun dolabına iki kap bıraktı.',-.5,1],
      ['Arabayı kirala','Köfte bitti, arabanın tekeri kaldı. Ruhsat yarına kaldı.',1,0,.5],
      ['Tezgâhı geri it','Tekerin biri çukura girdi. Sadık adını saydı.',0,-1]],
    palto:['On iki taksitte aldığım palto kayıp. Omzumdaki bu soğuk nereye yazılır?',
      ['Emanetten getir','Cebinden son taksitin makbuzu çıktı.',-1,1],
      ['Kendi ceketini bırak','Memur ısındı. Asıl paltoyu bulan ödülü aldı.',-.5,1],
      ['Paltoyu sakla','Astarından iki saat çıktı. Memur düğmeyi tanıdı.',2,-1,1]],
    katip:['Mesaiye geldim. Çalışmamayı tercih ederim. Bunu yazarsam çalışmış olurum.',
      ['Ret dilekçesini yaz','Kâtip mührü reddetti. Amir ikinizi de yazdı.',-.5,1],
      ['Amiri tanık göster','Amir şahit oldu. Kâtip artık arşivde oturuyor.',0,0],
      ['Yok yaz','Masanın cebinden bir saatlik devam primi çıktı.',1,-1]],
    gurkan:['Kapıdan sığmıyorum. Evdekiler yine kaç paket sattın, diye soruyor.',
      ['Mesaiyi üstlen','Vardiya onun hanesine geçti. Kapının altından fiş uzattı.',-1,1],
      ['Raporu taşı','Doktor kapının ölçüsünü aldı. Amir itiraz etti.',-.5,1],
      ['Kapıyı kendi hâline bırak','Yoklama çizildi. Evdeki telefon hâlâ çalıyor.',0,-1]],
    kazan:['Ödünç aldığın saate bir de yavrusu takılmış. Doğduğuna inandın mı?',
      ['Yavruyu geri ver','Kapak kapandı. Yarın senden cenaze parası isteyemez.',-.5,1],
      ['Kefil çağır','Nuri saydı. Bir saat, iki yelkovan. Fazla yok.',0,0],
      ['Fazlayı tut','İki saat aldın. Yarın kazan ölürse üç saat isteyecek.',2,0]],
    perde:['Bu gece seni oynatacağım. Adınla mı, gölgenle mi?',
      ['Adını ver','Hamdi tasviri ışığa astı. Ön sırada bir sandalye boş.',-.5,1],
      ['Gölgeyi ödünç ver','Yüzün perdenin öbür yanında. Cebin bu yanında.',1,0],
      ['Perdeyi kapat','Lamba söndü. Çaycı bardakları topladı.',0,-1]],
    bihruz:['Arabanın haftası doldu. Herkes benim sansın. Şu kira dekontunu saklar mısınız?',
      ['Dekontu sakla','Banka arabayı arıyor. Şoför seni tanıdı.',-1,1],
      ['Arabayı iade et','Yayan gidiyor. Alacaklı şoföre bir pay verdi.',0,0],
      ['Borcunu açıkla','Kafenin hesabı birden herkese ayrı geldi.',1,-1]]
  };
  const gun=()=>G.ebediye?'E'+G.ebediye.gun:'A'+G.gun;
  const yerli=id=>!!G.ebediye===(id==='bihruz') && !G.kule && G.gun>=a.ilk;
  const defter=id=>G.edebiyat?.[id];
  function kalan(id) {
    const d=defter(id);
    return d?Math.max(0,d.omur-(G.yasanan-d.an)/a.saat):0;
  }
  function aktif(id) {
    const k=kim[id];
    return yerli(id) && G.dk>=k[4] && G.dk<k[5] && kalan(id)>0;
  }
  function sabah() {
    if(G.gun<a.ilk||G.kule) return;
    G.edebiyat??={};
    for(const id of adlar) {
      if(!yerli(id)) continue;
      const d=G.edebiyat[id]??={guven:0,ani:[],omur:a.ilkOmur,an:G.yasanan,sozler:{}};
      if(d.sabah===gun()) continue;
      let t=kalan(id);
      if(!t) {Baglar.sustu(id);d.oldu=true;continue;}
      if(d.sabah) {
        const son=d.karar;
        let odeme=id==='sehrazat'?a.gun:a.emek;
        if(id==='sehrazat' && son===2) odeme=0;
        if(id==='gurkan' && son===2) odeme/=2;
        d.omur=t+odeme;
        d.an=G.yasanan;
      }
      if(id==='kazan' && d.alacak && !d.yas) d.yas=true;
      d.sabah=gun();
    }
    if(secili && !yerli(secili)) secili=null;
  }
  function denetle() {
    if(!G.edebiyat) return;
    for(const id of Object.keys(G.edebiyat)) {
      const d=defter(id);
      if(!d.oldu && yerli(id) && !kalan(id)) {
        Baglar.sustu(id);d.oldu=true;
      }
    }
  }
  function kur() {
    if(G.gun<a.ilk || G.kule) return;
    for(const id of adlar) if(yerli(id)) {
      const [ad,,x,y]=kim[id];
      const fn=()=>{Dakka.ac('edebiyat',false,id);};
      fn.karsi=id;
      noktalar.push({x,y,ad,fn,var:()=>aktif(id)});
    }
  }
  const ruh=d=>d.guven>=a.basamak*2?'iyi':d.karar===2?'kotu':'normal';
  function ciz(c,cx,cy) {
    if(G.gun<a.ilk||G.is||G.kule) return;
    for(const id of adlar) {
      const [,,x,y]=kim[id];
      if(x<cx-20||x>cx+VW+20||!aktif(id)) continue;
      const u=G.ebediye?x:x-cx,v=G.ebediye?y:y-cy;
      Yuzler.ciz(c,id,u,v,ruh(defter(id)));
      if(id==='sadik' && aktif('kihano') && !G.mesgul) ptext(c, Math.floor(T)%4<2?'...':'!',u+14,v-30,NEON.c);
      if(!defter(id).tanis) ptext(c,'?',u-1,v-34,NEON.a);
    }
  }
  let secili=null;
  const acik=()=>Object.entries(G.edebiyat||{}).filter(([id,d])=>yerli(id)&&d.tanis&&d.karar==null&&kalan(id)>0).length;
  function an(d,t) {
    d.ani.push((G.ebediye?'Ebediye '+G.ebediye.gun:G.gun)+'. gün · '+t);
    if(d.ani.length>a.akil) d.ani.shift();
  }
  const kademe=d=>['Yabancı','Tanıdık','Dost','Sırdaş','Yoldaş'][Math.min(4,Math.floor(d.guven/a.basamak))];
  function laf(id,i) {
    const d=defter(id);
    const t=Math.floor(G.yasanan/(a.saat*a.gun));
    for(const k of [i,3,4,5,6,7,8,9,10,11]) {
      if(t-(d.sozler[k]??-a.bekle)<a.bekle) continue;
      d.sozler[k]=t;
      return KOMSUSOZ[id][k];
    }
    return '…';
  }
  const hayal=()=>G.cep?'Karagöz cebini yokladı. Cebi başkasında.':G.ek?'İki vardiya, bir gölge. İkincinin sigortası yok.':
    G.calisti?'Karagöz paketi bıraktı. Kapıyı kendi gölgesi açtı.':'Hamdi gölgeyi astı. Bugün işe bir tek o gitti.';
  function uygula(id,i) {
    const d=defter(id);
    if(d.karar!=null) return;
    const [ad,s,h,it=0,r=0]=is[id][i+1];
    if(h>0) al(h);
    if(h<0) ver(-h,kim[id][0]);
    if(id==='palto' && i===2) G.ist.calinan+=h;
    if(id==='kazan' && i===2) d.alacak=3;
    if(i===0) {d.omur+=a.gun; G.ist.verilen+=Math.max(0,-h);}
    d.karar=i;d.guven=[40,20,0][i];d.selam=gun();
    G.itibar=clamp(G.itibar+it,0,DENGE.REP_CAP);
    G.aranma=Math.max(0,G.aranma+r);
    an(d,ad);d.sonuc=s;
    d.son=laf(id,i===0?13:i===2?14:3);
    Baglar.gozle('ed_'+id,id,kim[id][0]+' · '+s,a.haber);
    Conk.bul('kisi'+id);
    return s;
  }
  function saat(h) {
    if(G.ebediye) return (h/ONERI_EBEDIYE.hafta).toFixed(3).replace('.',',')+' hafta';
    return fmt(h);
  }
  function yaz(h,it,r) {
    return (h?' · '+(h>0?'+':'−')+saat(Math.abs(h)):'')+(it?' · '+(it>0?'+':'')+it+' itibar':'')+(r?' · +'+r+' aranma':'');
  }
  function liste(api) {
    api.temizle();
    api.yazi('Sokak rehberi',acik()+'/'+a.sinir+' açık iş · Günde bir selam. Bir sözden fazlasını yarına bırak.');
    for(const id of adlar) if(yerli(id)) {
      const [ad,yer,,,ilk,son]=kim[id];
      const b=api.git('kisi_'+id,ad+' · '+yer+' · '+saatYaz(ilk)+'–'+saatYaz(son)+(aktif(id)?' · Burada':''),()=>{
        secili=id;ekran(api);
      });
      b.classList.add('edebiSatir');
    }
    $('telIcerik').scrollTop=0;
  }
  function ekran(api) {
    if(G.gun<a.ilk || G.kule) return;
    sabah();
    if(!secili||!yerli(secili)) return liste(api);
    const id=secili,d=defter(id),[ad,yer,x,y,ilk,son,bag]=kim[id];
    api.temizle();
    api.git('kadro','Sokak rehberine dön',()=>{secili=null;liste(api);});
    const kart=api.yazi(ad,yer+' · '+saatYaz(ilk)+'–'+saatYaz(son)+' · '+(kalan(id)?fmt(kalan(id)):'Saat durdu')+' · '+kademe(d));
    kart.classList.add('edebiKart');kart.prepend(yuz(Yuzler.al(id,ruh(d))));
    $('telIcerik').scrollTop=0;
    if(!kalan(id)) {Baglar.sustu(id);return;}
    if(!aktif(id)) {api.yazi('Hat kapalı','Çalıştığı saatte ara.');return;}
    const b=kim[bag];
    const yanyana=b && aktif(bag) && Math.hypot(x-b[2],y-b[3])<60;
    const muhabbet=()=>{
      if(!yanyana) return;
      const dost=defter(bag);
      api.yazi('Aralarında',dost.karar===0?'Dürbün tezgâhın üstünde. Kihano nöbeti Sadık’a bıraktı.':
        dost.karar===2?'Sadık arabayı çekiyor. Kihano yolun ortasında kalmış.':
        'Kihano devin boyunu ölçüyor. Sadık dürbünün kirasını.');
    };
    const kapanis=(dk,h=0)=>G.dk+Math.max(a.son,dk*(G.ebediye?2:1))>=son || kalan(id)*a.saat<=dk*(G.ebediye?2:1)?'Paydos':
      h<0&&G.t+h<=dk*(G.ebediye?2:1)/a.saat?'Saatin yetmez':'';
    if(!d.tanis) {
      api.islem('tanis_'+id,'Tanış',a.tanis,()=>{
        d.tanis=true;
        if(!G.tanidik.includes(ad)) G.tanidik.push(ad);
        d.son=laf(id,0);an(d,'Tanıştınız');
      },acik()>=a.sinir?'Açık işlerden birini bitir':kapanis(a.tanis));
      muhabbet();return;
    }
    muhabbet();
    api.yazi(ad+' · Güven '+d.guven,d.son);
    if(id==='perde') api.yazi('Karagöz perdesi',hayal());
    const haber=Baglar.bilgi(id).find(h=>h.kaynak && h.id.startsWith('ed_'));
    if(haber) api.yazi('Kulağına gelmiş',haber.metin);
    if(d.karar==null) {
      api.yazi('İsteği',is[id][0]+' Görüşme süresi ayrıca düşer.');
      is[id].slice(1).forEach(([t,,h,it,r],i)=>api.islem('sec_'+id+'_'+i,t+yaz(h,it,r),a.cevap[i],()=>uygula(id,i),kapanis(a.cevap[i],h)));
    } else {
      api.yazi('Aklında kalan',d.sonuc+' '+d.ani.at(-1));
      if(d.yas && d.alacak) api.islem('kazan_ode','Kazan öldü · borcu kapat −3 sa',1,()=>{
        ver(d.alacak,'Kazan');d.alacak=0;an(d,'Cenaze payını verdin');d.guven+=20;
        return 'Başın sağ olsun. Kapak senin.';
      },kapanis(1,-d.alacak));
      api.islem('selam_'+id,'Selam ver · güven +20',a.konus,()=>{
        d.selam=gun();d.guven=Math.min(100,d.guven+a.basamak);
        d.son=laf(id,d.guven===a.sir?12:d.guven>=a.sir?1:d.karar===2?2:4);
        an(d,'Selam verdin');
      },d.selam===gun()?'Bugün konuştunuz':kapanis(a.konus));
    }
  }
  function fis(s) {
    for(const [id,d] of Object.entries(G.edebiyat||{})) if(d.karar!=null)
      s.push([kim[id][0],is[id][d.karar+1][0]+(d.alacak?' · '+fmt(d.alacak)+' borç':'')]);
  }
  function soz(son) {
    const id=adlar.find(i=>defter(i)?.guven>=a.sir);
    return id?kim[id][0]+{dagit:' payını sıranın en arkasına bıraktı.',baskan:' için bir sandalye ayırdın.',kac:' çıkış fişinde sana kefil oldu.'}[son]:'';
  }
  Dakka.bagla('rehber',api=>{
    if(G.gun>=a.ilk) api.git('edebiyat','Sokak rehberi · '+acik()+' açık iş',()=>{secili=null;api.degis('edebiyat');});
  });
  Dakka.bagla('edebiyat',ekran);
  return {sabah,aktif,kalan,kur,ciz,ekran,fis,soz,denetle,sec:id=>{secili=id;}};
})();
if(!SADE) Mahalle.ekle(Edebi);
