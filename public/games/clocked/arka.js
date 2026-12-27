'use strict';
// İkinci kapı gece açılır. Yetişkin bölümünde dış dünya ve mesajlar görünmez.
const ONERI_ARKA={
  acilis:10, donuk:8, kat:2, nakil:4, pul:1, dosya:3, sira:2,
  gec:3, pay:1, iyi:5, isaret:2, hece:60,
  guzel:[['Askıda bir saat bırak',60,'Nuri kimin bıraktığını yazmadı. Defterde bir çizgi var.'],
    ['Kapıya aşure koy',12,'Kâse sabah yıkanmış döndü. İçinde bir nar tanesi.'],
    ['Dükkânın kedisine kap aç',6,'Kepenk bir pati boyu aralık kaldı.'],
    ['Masaya çay söyle',4,'Kahveci bardakları üst üste koydu. Hesabı sormadı.'],
    ['Martıya simit at',5,'Martı önce susamı seçti. Sonra vapura yetişti.'],
    ['Penceredeki şarkıyı dinle',3,'Son dizeyi karşı pencereden tamamladılar.']]
};
const Dil=(()=>{
  const sec=(sert,temiz)=>Ayar.deger.sert?sert:temiz;
  if(!SADE) {
    const uyari=document.createElement('aside');
    uyari.id='yasUyari';
    uyari.textContent='18+ · Yalnız yetişkinler için. Sert dil, kumar, ölüm ve sömürü. Dili Ayarlar’dan değiştirebilirsin.';
    $('girisSoz').before(uyari);
  }
  return {sec};
})();
const Arka=(()=>{
  if(SADE) return;
  const a=ONERI_ARKA;
  const defter=()=>G.arkaDefter??={iyilik:[],is:[]};
  const yer=()=>({x:KAPI.otel.x,y:KAPI.otel.y});
  function kur() {
    KAPI.gece=yer();
    noktalar.push({...KAPI.gece,ad:'Gece kapısı · 18+',var:()=>Gece.acik(),fn:goster});
  }
  function goster() { if(Gece.acik()) Dakka.ac('gece'); }
  function ciz(c,cx,cy) {
    if(!Gece.acik()) return;
    const k=yer();
    c.save();c.translate(Math.floor(k.x-cx),Math.floor(k.y-cy));
    c.fillStyle='#190e24'; c.fillRect(-21,-33,42,11);
    c.fillStyle='#f67caf'; c.fillRect(-21,-34,42,1);
    c.font='bold 8px monospace'; c.textAlign='center'; c.fillText('GECE 18+',0,-25); c.restore();
  }
  function gece(api) {
    if(!Gece.acik()) return Gece.ekran(api);
    const d=defter();
    api.yazi('Gece kapısı · 18+','Kapanış 05.00. Adisyonu sakla.');
    Gece.ekran(api);
    function sec(id,ad,dk,fn,kilit='') {
      if(d.is.includes(id)) return;
      api.islem('arka_'+id,ad,dk,()=>{
        d.is.push(id);return fn();
      },kilit|| (G.dk+dk>=ONERI_GECE.kapanis?'Kapı kapanıyor':''));
    }
    if(G.gun>=12) {
      api.yazi('Evrakçı','İki mühür var. Biri kâğıda, biri cebe.');
      sec('rusvet','Rüşvet ver · −1 sa · aranma −1',a.dosya,()=>{
        ver(a.pul,'Zarf');G.aranma=Math.max(0,G.aranma-a.pul);
        d.kopya=G.gun+a.gec;return 'Dosya inceldi. Üç gün sonra karbonu açacaklar. Aranma +1 geri gelir.';
      },G.aranma<=0?'Dosyan temiz':G.t<=a.pul+a.dosya/a.hece?'Saatin yetmez':'');
      sec('nakil','Kaçak nakil · +4 sa · aranma +1',a.nakil,()=>{
        al(a.nakil);G.aranma+=a.pul;d.iz=G.gun;
        return Dil.sec('Damarına çay kaşığıyla girdiler, narkoz diye de küfür ettiler. Dört saat geçti. Öbür bilek hâlâ sıcaktı. İkinizde de aynı seri numarası.','Dört saat geçti. İki bilekte aynı seri numarası. Emanetçi seni tanır.');
      });
    }
    if(G.gun>=14) {
      api.yazi('Koğuş ağası',d.iz?'O numara bizim ranzadan çıktı.':Dil.sec('Parayı ver, üst ranzada yat. Verme, tuvaletin dibinde yat. Orada herkes senden önce işer.','Dışarıda adamım var. Yatak boş değil. Adını yazarım.'));
      if(!d.aga) {
        sec('aga','Sıra satın al · −2 sa',a.sira,()=>{
          ver(a.sira,'Ranza');d.aga='yer';
          return Dil.sec('Adın demire kazındı. Altında üç isim daha var, üçü de çizilmiş. Nezarete düşersen kahvaltın hazır.','Adın demire kazındı. Nezarete düşersen kahvaltın hazır.');
        },G.t<=a.sira+a.sira/a.hece?'Saatin yetmez':'');
        sec('ters','Defteri zabıtaya ver · aranma +1',a.sira,()=>{
          G.aranma++;d.aga='ifsa';return 'Kapağına senin adını yazdılar. Aranma bir arttı.';
        });
      }
      api.yazi('Donuk · Uydurma madde','Vakit durdu sanırsın. Kolun iki kat öder. Tutanağa da geçer.');
      if(!d.donuk) api.ara('donuk','Donuk · 8 dk boyunca 16 dk yanar',a.donuk,()=>{
        d.donuk=G.gun;
        G.aranma+=a.pul;
        return Dil.sec('Hayat durdu, ne güzeldi amk. Ayıldığında altına işemiştin, zabıta da not alıyordu. Kolunda on altı dakika eksik. Aranma +1.','Duvarda akrep yerinde. Kolunda on altı dakika eksik. Tutanak yüzünden aranma +1.');
      },G.t<=a.donuk*a.kat/a.hece?'Ömür yetmez':G.dk+a.donuk>=ONERI_GECE.kapanis?'Kapı kapanıyor':'');
    }
    if(d.is.length) api.yazi('Emanet fişi',d.is.length+' kayıt. '+(d.aga==='yer'?'Bir yatak adına.':d.aga==='ifsa'?'Defter zabıtada.':'Karbonu var.'));
  }
  function hapis() {
    const d=G.arkaDefter;
    if(d?.aga!=='yer') return;
    d.aga='yatti';G.yedi=true;
    bildir('Ranzada bir dilim ekmek. Bugün aç kalkmadın.');
  }
  function iyi(api) {
    if(G.ebediye || G.kule) return;
    const i=Math.floor((G.gun-a.isaret)/a.iyi), k=a.guzel[i];
    if(k && (G.gun-a.isaret)%a.iyi===1 && G.arkaDefter?.iyilik.includes(i)) {
      api.yazi('Dünden',[
        G.arkaDefter.kurtuldu?'Askıdaki saati biri aldı. Nuri adı kapattı.':'Nuri · O satır hâlâ açık.',
        'Kapının önünde boş kâse. Dibine kurşun kalemle bir teşekkür sıkışmış.',
        'Kedi bugün kepengin hangi ucunu kaldıracağını biliyor.',
        'Kahveci · Senin çayı alan masaya bir bardak da kendi bıraktı.',
        'İskeleci · Şu beyaz başlı yine aynı direğe kondu. Seni bekliyor.',
        'Gece yarım kalan nakaratı sabah ekmek sırası tamamladı.'
      ][i]);
      return;
    }
    if(!k || (G.gun-a.isaret)%a.iyi || i===5&&G.dk<1200) return;
    const d=defter();
    if(d.iyilik.includes(i)) return api.yazi('Sokakta kalan',k[2]);
    api.yazi('Bir ara','Karşılığı yok. Dekontunu da kesmezler.');
    api.islem('guzel_'+i,k[0],k[1],()=>{
      d.iyilik.push(i);
      if(i===0) d.askida=G.gun;
      return k[2];
    });
  }
  function kurtar(k) {
    const d=G.arkaDefter;
    if(!d?.askida||!k||k.durum!=='muhtac'||k.saat<=0||k.saat>1/a.hece) return;
    k.saat+=a.pay;d.askida=null;d.kurtuldu=k.ad;
    bildir('Bakkaldaki bir saat '+k.ad+' için alındı. Adını bilmedi.');
  }
  function sabah() {
    const d=G.arkaDefter;
    if(d?.kopya===G.gun&&!G.ebediye) {G.aranma+=a.pul;d.karbon=true;}
  }
  function ilan() {
    return G.arkaDefter?.kopya===G.gun && !G.ebediye?'Evrak karbonu çıktı. Aranma +1.':'';
  }
  function fis(s) {
    const d=G.arkaDefter;
    if(d?.is.length) s.push(['Gece kaydı',d.is.length+' işlem'+(d.karbon?' · karbon çıktı':'')]);
    if(d?.donuk) s.push(['Kaybolan dakika','16 dk']);
    if(d?.iyilik.length) s.push(['İsimsiz iyilik',String(d.iyilik.length)]);
    if(d?.kurtuldu) s.push(['Askıdan alan',d.kurtuldu]);
  }
  function soz(son) {
    if(!G.arkaDefter?.iz) return '';
    return {dagit:'Aynı numaraya iki pay gitti.',baskan:'İlk itiraz çift basılan numaraya.',kac:'Kapıda aynı numarayla bir başkası geçti.'}[son];
  }
  Dakka.bagla('gece',gece);
  Dakka.bagla('isler',api=>{
    if(!G.ebediye && G.gun>=a.acilis) api.git('gece','Gece kapısı · 18+ · 22.00–05.00');
  });
  Dakka.bagla('haber',iyi);
  return {goster,kur,ciz,hapis,kurtar,sabah,ilan,fis,soz};
})();
if(!SADE) Mahalle.ekle(Arka);
