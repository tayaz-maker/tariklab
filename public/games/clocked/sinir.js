'use strict';

const ONERI_SINIR = {
  izin:4, sahte:8, // Matbaa, memurun iki katını alır. İkisi de bir günlük ücretin altında.
  yurume:3, cam:1.6, // Vitrinlerin önünde sıra yavaş, güvenlik hızlı.
  turnikeX:820, tutanak:10, // İlk kontrolden sonra her yeni bekleyiş on dakika uzar.
  degisim:435, gun:1440, // Gece kartı sonraki sabah 07.15'te geçerli.
  baski:335, sicil:635, nobet:974, alt:222, ust:144
};

const Sinir = (() => {
  const a=ONERI_SINIR;
  const yerler={
    matbaa:{x:a.baski,y:a.alt,ad:'İnce Baskı'},
    ruhsat:{x:a.sicil,y:a.alt,ad:'Sicil Dairesi'},
    turnike:{x:a.nobet,y:a.ust,ad:'Kule Nöbeti'}
  };
  const adlar={izin:'İzin belgesi', sahte:'Sahte belge', nobet:'Nöbet değişimi'};
  const isler=[
    ['matbaa','sami','Kurşun harfleri diz. Masada iki kalıp var. Biri yarınki gazete, biri dünkü izin.',
      ['prova','Gazetenin provasını çek','Nuri’nin yarınki fiyatı','İlk baskıda ekmeğin karşısı boş. Zammı son baskıda yetiştiriyorlar.'],
      ['kopya','İzin kalıbını kopyala','sahte belge yolu','Kalıbı cebine ters koy. Üstüne oturursan yetkili olursun.']],
    ['ruhsat','feride','Giriş defterini temize çek. Sayfanın altında iki kişilik boşluk var.',
      ['kaydet','İki adı da yaz','resmî izin yolu','Deftere girdiniz. Kuleye girmek ayrıca ücrete tabi.'],
      ['sil','İsimlerin üstünü ört','kayıt dışı kal','İki boş satır. İstatistikte kimse işsiz kalmadı.']],
    ['turnike','bekir','Ben çay koyana kadar giriş çıkışı tut. Kırmızı ibreye dokunma.',
      ['say','Çıkanları say','nöbet defteri','İçeri giren on iki. Çıkan on bir. Fazla mesai diye geç.'],
      ['dinle','Zil saatlerini işle','zil şeridi','Sabah yediyi çeyrek geçe iki zil arası bir nefes. Ben o arada anahtarı devrederim.']],
    ['matbaa','sami','Yedi günün cetvelini ciltle. İplik bitti. Daireden kırmızı şerit yürüttüm.',
      ['baski','Aslını ciltle','kurul mührü','Her sayfada aynı delik. Matkabı ben tuttum. İçinden ne düştü, görmedim.'],
      ['karbon','Karbon kâğıdını ayır','arşiv sureti','Üstteki yazıyı kazımışlar. Alttakini kimse düşünmemiş. Sen düşün.']]
  ];
  function kur() {
    for (const [id,ad] of Object.entries({sami:'Dizgici Sami',feride:'Sicil Memuru Feride',bekir:'Gececi Bekir'}))
      KIM[id]={ad,sh:karakter(SP[{sami:'kadir',feride:'hatice',bekir:'amir'}[id]])};
    ustKatlar();
  }
  function oda(id) {
    if (id==='teras') return 'ebediye_genel';
    return IC['ic_'+id] ? 'ic_'+id : 'ebediye_genel';
  }
  function haber(e) {
    const komsu=G.komsular?.find(k=>k.ad)?.ad || 'Nuri';
    const ucret=fmt(enf(DENGE.FOOD)*(1+DENGE.INF_P)**e.gun);
    return [
      'Hatice Teyze aradı. '+(G.evsiz?'Yeni kiracı anahtarın kime ait olduğunu sormuş.':'Kapının önüne çorba bırakmış. Tencereyi kim alacak?'),
      'Nuri’den yeni fiyat geldi. Bir günlük erzak '+ucret+'. Dün aldığın ekmek bugün yatırım sayılıyor.',
      'Hatice Teyze saatin peşinde olduğumuzu duymuş. “Ayarlatmayın,” dedi. “Doğruyu bir kere gösterse yeter.”',
      'Karşıdan kart geldi. '+komsu+(G.itibar?' komşuları toplamış. Sana dönüş bileti bakmışlar.':' apartman zilinden adımızı sökmüş. Kâğıt lazım olmuş.'),
      'Sokakta bu sabah erzak '+ucret+'. Nuri’nin çırağı etiketi öbür eline yazıyor. Kâğıt yetmemiş.',
      'Hatice Teyze geç saatte aradı. “Şu zil sizde de duyuluyor mu?” Sonra telefonu yastığın altına koydu.',
      'Karşı kıyıda mahalle uyumuyor. Herkes saatini aynı pencereye tutmuş.'
    ][e.gun-1];
  }
  async function elifinPlani(e) {
    e.haberler ??= [];
    if (e.haberler.includes(e.gun)) return;
    e.haberler.push(e.gun);
    await de2('duru',haber(e));
    if (e.gun===2) {
      e.elifDosya=e.liste==='denetle'?'cetvel':'bordro';
      await de2('elif',e.elifDosya==='cetvel'?'Cetvel bende kalacak. Kimlik numaralarını kapattım. Borç tanıdık, utanacak kimse yok.':
        'Bordroyu ikiye böldüm. İhsan Bey’in yarısını İhsan Bey’e postaladım.');
    }
    if (e.gun===4) {
      e.elifKarar=e.saat?'muhur':'emanet';
      await de2('elif',e.saat?'Saatin mührünü sabuna bastım. Sabah yıkanmadan önce arşive gireceğim.':
        'Satış numarasını aldım. Saati arşivden kendim alacağım. Bana vekâlet verme, kızıyım.');
    }
    if (e.gun===7) {
      e.elifYolu=(G.elifDestek||0)>0 || e.liste==='denetle'?'yaninda':'ayri';
      await de2('elif',e.elifYolu==='yaninda'?'Bu defa aynı kapıdan giriyoruz. Çıkışa sonra karar veririm.':
        'Sen ön kapıdan gir. Ben servis merdivenini buldum. Beni bekleme, içeri önce ben gireceğim.');
    }
  }
  async function calis(id,e,ode,cik) {
    const is=isler[e.gun-4];
    const kim={matbaa:'sami',ruhsat:'feride',turnike:'bekir'}[id];
    if (!is || is[0]!==id || e.is) return de2(kim,{
      matbaa:e.kopya?'Kalıbın hazır. Son akşam Duru’ya uğra.':'Burada her kâğıt iki kere basılır. İkincisi inkâr için.',
      ruhsat:e.kaydet?'İki kişilik izin çatıda seni bekler.':'Önce kayıt. Beşinci gün listeyi buraya getirirler.',
      turnike:'Gece nöbeti 07.15’te biter. O anda kartı kimse okumaz. Hepimiz çıkışa bakarız.'
    }[id]);
    const yollar=is.slice(3);
    const sec=await sor(kim,is[2],[...yollar.map(([id,t,not])=>({id,t,alt:'+30 sa · '+not})),cik]);
    if(sec==='x') return;
    e[sec]=true;
    ode();
    const ruh={kopya:'gulen',sil:'kusku',dinle:'saskin',karbon:'gulen'}[sec];
    await sor(kim,yollar.find(s=>s[0]===sec)[3],[{t:'Caddeye dön'}],ruh);
  }
  function yuru(dt,e) {
    if (!oy.kos && oy.f && G.akar) {
      sureGec(dt*(a.yurume-1));
      if (G.t<=0) { sifir(); return; }
    }
    const hiz=oy.x>a.turnikeX?a.cam:1;
    e.dikkat=clamp(e.dikkat+dt*(oy.kos?ONERI_EBEDIYE.dikkat*hiz:-ONERI_EBEDIYE.unutma),0,100);
  }
  const bekleme=e=>ONERI_EBEDIYE.beklet+Math.max(0,e.durdurma-1)*a.tutanak;
  async function giris(e,hafta) {
    const bekleDk=a.gun+a.degisim-G.dk;
    const sec=await sor('duru','Tarife Kurulu içeride. Kapıda üç yol var. Hangisinden girersen gir, dönüş sırası yok.',[
      {id:'izin',t:adlar.izin,h:a.izin,alt:hafta(a.izin),kapali:e.kaydet?0:'sicilde isim yok'},
      {id:'sahte',t:adlar.sahte,h:a.sahte,alt:hafta(a.sahte),kapali:e.kopya?0:'kalıp alınmadı'},
      {id:'nobet',t:'Nöbeti bekle · 07.15',alt:fmt(bekleDk/60)+' geçer'+(G.t<=bekleDk/60?' · saatin yetmez!':'')},
      ...(G.dk<a.gun+ONERI_EBEDIYE.sabah?[{id:'x',t:'Caddeye dön'}]:[])
    ]);
    if(sec==='x') return false;
    Panel.kapat();
    if(sec==='nobet') {
      // Zil her iki kolu da bir sonraki sabaha götürür. Geceyi sıfırdan geri çevirme.
      await de2('bekir','Sabah vardiyası kart basana kadar görmedim seni. Çayıma da dokunma.');
      Panel.kapat();
      G.akar=false;
      while(G.dk<a.gun+a.degisim) {
        sureGec(Math.min(a.tutanak,a.gun+a.degisim-G.dk));
        G.gost=G.t; // Beklerken normal gösterge geçişi duruyor.
        if(G.t<=0) {sifir();return false;}
        await bekle(.02);
      }
      G.dk=a.degisim;
      e.zil=true;
      G.elifPlan=null;
      elifSabah();
    } else {
      ver(a[sec],adlar[sec]);
      await de2(sec==='izin'?'feride':'sami',sec==='izin'?'İzin çıktı. Çıkış izni için içeriden başvuracaksınız.':'Mührü kuruyana kadar katlama. Islak imzayı böyle istediler.');
    }
    e.yol=sec;
    return true;
  }
  return {kur,yerler,adlar,oda,calis,elifinPlani,yuru,giris,bekleme,isler};
})();
