'use strict';

// İki ayrı kayıt var. Mahallenin duyduğu, oyuncunun bildiği anlamına gelmez.
const ONERI_BAGLAR={soru:2, saat:60, gecikme:12};
const Baglar=(()=>{
  if(SADE) return;
  const a=ONERI_BAGLAR;
  const defter=()=>G.baglar??={notlar:{},haber:{},suskun:[]};
  const ad=id=>KIM[id]?.ad||id;
  const hayatta=id=>!defter().suskun.includes(id);
  // Bunlar haberin yürüyebileceği yollar. Özel görüşmeler kendiliğinden yayılmaz.
  const komsu={
    sehrazat:['perde'],perde:['sehrazat','kahveci'],kihano:['sadik'],sadik:['kihano','muhtar'],
    katip:['muhtar'],palto:['katip'],rasit:['kadir'],gurkan:['amir'],kazan:['nuri'],bihruz:['patron'],
    elif:['hatice','nuri'], hatice:['elif','muhtar'], nuri:['elif','muhtar','kahveci'],
    muhtar:['hatice','nuri','kadir'], kahveci:['nuri','recep'], recep:['kahveci','amir'],
    amir:['recep','vadeci'], kadir:['muhtar','vadeci'], vadeci:['kadir','amir']
  };
  function yay(h) {
    // Uykuda birden çok durak geçebilir. Her sözü ilk duyulduğu andan say.
    while(h.sira.length && h.sira[0].an<=G.yasanan) {
      const {kim,an}=h.sira.shift();
      if(!hayatta(kim)) continue;
      for(const id of komsu[kim]||[]) {
        if(!hayatta(id)||Object.hasOwn(h.alan,id)) continue;
        h.alan[id]={an,kaynak:kim};
        h.sira.push({kim:id,an:an+(h.edebi?2:1)*h.bekle});
      }
    }
  }
  function gozle(id,kimler,metin,gecikme=a.gecikme) {
    const tanik=[kimler].flat().filter(k=>typeof k==='string' && k && hayatta(k));
    if(!tanik.length || !id || !metin) return;
    const bekle=a.saat*Math.max(a.gecikme,Number(gecikme)||a.gecikme);
    const h=defter().haber[id]??={metin,bekle,edebi:id.startsWith('ed_'),alan:{},sira:[]};
    yay(h);
    for(const kim of tanik) {
      if(Object.hasOwn(h.alan,kim)) continue;
      h.alan[kim]={an:G.yasanan,kaynak:null};
      h.sira.push({kim,an:G.yasanan+h.bekle});
    }
  }
  function sustu(kim) {
    if(hayatta(kim)) {
      guncelle();
      defter().suskun.push(kim);
    }
  }
  function duydu(kim,id) {
    const h=defter().haber[id];
    if(!h || !hayatta(kim)) return false;
    yay(h);
    return Object.hasOwn(h.alan,kim);
  }
  function bilgi(kim) {
    const liste=[];
    for(const [id,h] of Object.entries(defter().haber)) {
      if(duydu(kim,id)) liste.push({id,metin:h.metin,...h.alan[kim]});
    }
    return liste.sort((x,y)=>y.an-x.an);
  }
  function guncelle() {
    if(!G || G.bitti) return;
    const d=defter();
    if(G.mesajlar?.pano && !d.haber.pano)
      gozle('pano','muhtar',G.ad+' sandığa pay bıraktı.');
    for(const h of Object.values(d.haber)) yay(h);
  }

  // İlk ad, sözü oyuncuya veren kişidir. Cevap gelmeden ikinci ad görünmez.
  const konular={
    elif:['nuri','borç','Bakkalın terazisini kırdım. Nuri yenisini taktı. Parasını maaşımdan vereceğim.','Teraziyi sor'],
    nuri:['hatice','borç','Camı Hatice Teyze taktırdı. Benim payımı kurşun kalemle yazmış.','Vitrini sor'],
    hatice:['muhtar','küs','Şükrü’yle konuşmuyorum. Merdiveni de kiracı saymış.','Merdiveni sor'],
    kadir:['amir','küs','Amire selamı kestim. Babana mesaiyi ben yazmışım gibi konuştu.','Puantajı sor'],
    muhtar:['kadir','borç','Makam saatini Kadir onardı. Ücretini cebimden vereceğim. Makamın cebi yok.','Duvar saatini sor'],
    recep:['kahveci','küs','Kahveciyle aram açık. Sol elimle içtiğim çayı iki kişilik yazdı.','Çay hesabını sor']
  };
  function ekran(api) {
    guncelle();
    const d=defter();
    const bag=(kim,kime,tur,not)=>{
      if(tur==='küs' && Takvim.baristi(kim,kime)) {tur='barış';not='Bayramda el sıkıştılar.';}
      const kart=api.yazi(ad(kim)+' → '+ad(kime),(tur==='borç'?'Borç':tur==='barış'?'Barıştı':'Küs')+' · '+not);
      kart.dataset.bag=tur;
      kart.style.borderLeftColor=tur==='borç'?'#ffc375':'#fb799e';
    };
    api.yazi('Kişi ağı','Ok, borçlu ya da küs olandan çıkar.');
    Gun.baglar(bag);
    if(G.daire?.geri) bag('ben',G.daire.geri.kim==='Muhtar'?'muhtar':'nuri','borç','Sıra tutma sözü · '+G.daire.geri.gun+'. gün');
    if(G.daire?.kus) bag('ben',G.daire.kus==='Muhtar'?'muhtar':'nuri','küs','Sıra sözünü tutmadın.');
    if(G.baba>0) bag('ben','kadir','borç','Babandan kalan '+fmt(G.baba));
    if(G.kiraBorc>0) bag('ben','hatice','borç','Birikmiş kira '+fmt(G.kiraBorc));
    if(G.veresiye>0) bag('ben','nuri','borç','Veresiye '+fmt(G.veresiye));
    for(const b of G.borclar) if(b.m>0)
      bag(b.sahibi==='elif'?'elif':'ben','kadir','borç','Kredi '+fmt(b.m)+' · '+b.gun+'. gün');
    if(G.hikaye?.vadeci?.[3]==='evet')
      bag('vadeci','İdare','borç','Vadeci kendi tebligatını imzaladı.');
    if(G.hikaye?.recep?.[2] && !d.notlar.recep)
      bag('recep','kahveci','küs','Recep sayacı sordu. Çay kesildi.');
    for(const [kim,gun] of Object.entries(d.notlar)) {
      const [kime,tur,soz]=konular[kim];
      bag(kim,kime,tur,gun+'. gün · “'+soz+'”');
    }
    if(!G.kule && !G.ebediye) {
      for(const [kim,[,,,soru]] of Object.entries(konular)) {
        if(!G.tanidik?.includes(ad(kim)) || !hayatta(kim) || d.notlar[kim] || Takvim.baristi(kim,konular[kim][0])) continue;
        api.islem('bag_'+kim,ad(kim)+' · '+soru,a.soru,()=>{
          d.notlar[kim]=G.gun;
          return ad(kim)+' · '+konular[kim][2];
        });
      }
    }
    $('telIcerik').scrollTop=0;
  }
  return {guncelle,gozle,duydu,bilgi,sustu,ekran};
})();
