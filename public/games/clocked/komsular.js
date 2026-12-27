'use strict';

// Mektuplar kapıda birikir. Yeni oyuncunun kapıdan geçmesini geciktirmez.
// Her cevap bir sonrakinde alıntılanır. Son satır Kuleye ve dekonta taşınır.
const ONERI_KOMSU = {
  gunler:[1,8,15,22], // Takvimin başında bir mektup, sonra her pazartesi.
  uzaklik:68, // Ev ile bakkal arasındaki boş duvar.
  vade:24, nobet:8 // Vadeci bir gününü harcar. Her vardiyada yalnız sekiz saat alır.
};
const Mektup = (() => {
  const a=ONERI_KOMSU;
  // Konu, iki farklı cevap, iki ayrı hatıra. Son mektubun hatırası sonuçtur.
  const posta={
    nuri:[
      ['Babandan kalma bir çentik var. Yanına yarım ekmek çizmişim.','Ekmeği Elif’e ayır','Çentiği kaşı','Yarım ekmek tezgâhın altında.','Bıçağın izi tahtayı geçti.'],
      ['Veresiye defterine yağ damlamış. Silince alttan ikinci bir isim çıktı.','Işığa tut','Sayfayı katla','İki borçluya bir numara vermişler.','İkinci ismi görmedim saydım.'],
      ['Bugün memur geldi. Defterin aslını istiyor.','Soğan çuvalına sakla','Temiz bir kopya çıkar','Defter biraz kokuyor.','Karbonu koparıp aldım.'],
      ['Memur gitti. Dükkânı kapatırken kime anahtar bırakayım?','Elif’e ver','Kendinde tut','Elif’in cebinde bakkalın anahtarı var.','Nuri kepengi içeriden kilitledi.']
    ],
    kadir:[
      ['Babanın kayışında fazladan bir delik var. Ben açmadım.','Deliği ölç','Kayışı bırak','Delik tam mühür iğnesi kadar.','Kayışı kasaya kaldırdım.'],
      ['Yukarıdan boş bir liste indi. İmzayı alta istiyorlar.','Kenarına tarih at','Kalemi cebine koy','Tarihin üstüne adlar basıldı.','İmza için kurşun kalem yolladılar.'],
      ['Mühür kuru basıyor. Kâğıdın arkasında daha iyi okunur.','Arkadan kopyala','Islak bezle sil','Kabartmada üç harf kaldı.','Mürekkep avucumda kaldı.'],
      ['Şimdi damgayı geri çağırdılar.','Sapını kır','Kutuyu mühürle','Kadir’in mührü iki parça.','Kadir’in kutusu açılmadan iade edildi.']
    ],
    vadeci:[
      ['İş saatiyle kol saatini karıştırmışım. Akşamı ben ödedim.','Puantajı iste','Kolunu göster','Amir sekiz saat yazdı.','Senin kol da benimki gibi sıcak.'],
      ['Kapı kapı gezerken geçen vakti kimden alayım?','Merdivenleri de yaz','Asansör fişini sakla','Altı katı fazla mesaiye girdim.','Fişe iki kişilik basmışlar.'],
      ['Dün sabah zil çaldığında benim numaram da bembeyaz oldu.','Nöbeti bırak','Listeni kontrol et','Bir sandalye çektim. İlk kez oturdum.','Kendi kapıma tebligat var.'],
      ['Tebligatı kendi elime mi teslim edeyim?','Teslim al','Kapıda yok yaz','Vadeci kendi borcuna imza attı.','Vadeci evde bulunamadı.']
    ],
    hatice:[
      ['Kapının boyasını kazıdım. Altında eski kiracının boy çizgileri.','Çizgileri koru','Yeniden boya','En üstte Elif’in çentiği var.','Boya sabaha kadar kurumadı.'],
      ['Merdiven boşluğuna bir karyola sığar. Ayakları dışarıda kalır.','Karyolayı taşı','Ayaklarını sök','Yastığı da ben verdim.','Biri üstüne minder koymuş.'],
      ['Yeni kilidin kutusundan üç anahtar çıktı. İki kişisiniz.','Üçüncüyü sor','Fazlayı sakla','Üçüncü anahtar idareninmiş.','Anahtar saksının altında.'],
      ['Bugün binanın numarasını değiştirdiler.','Eski levhayı al','Yeni numarayı yaz','Hatice eski kapı numarasını sakladı.','Hatice yeni adrese ilk mektubu attı.']
    ],
    recep:[
      ['Sağ bileğim artık çay bardağını tutmuyor.','İnce belli getir','Soluna koy','Bardak yerinde kaldı.','Sol kolun da bir marifeti varmış.'],
      ['Masanın altından küçük bir sayaç çıktı. İki kolu da dinliyor.','Fişini çek','Vuruşları say','Kahvenin ışıkları da gitti.','On altı vuruş. Kasada on yedi.'],
      ['Bir vuruş kime gidiyor diye sordum. Çayı kestiler.','Kahveciye dön','Masayı ters çevir','Kahveci tabağıma bir vida koydu.','Altında kule damgası var.'],
      ['Yarın ilk defa karşıma oturacak adam bulamadılar.','Sandalyeyi kaldır','Boş bırak','Recep masayı söküp odun yaptı.','Recep’in karşısında boş bir sandalye var.']
    ],
    muhtar:[
      ['Yazıcı sabah yediyi çeyrek geçe kendi kendine uyandı.','Şeridi sök','Kâğıdı değiştir','Şerit mor parmak izi bıraktı.','Yeni ruloda da aynı üç dakika.'],
      ['Babanın makbuzu koçanda yok. Bir alttaki yaprak kabarık.','Kurşun kalemle tara','Camın önüne as','Yaprağa 07.15 çıkmış.','Güneş çıkınca üç rakam gördüm.'],
      ['İdare nüfus sayımını sabah kahvaltısından önce istiyor.','Önce kapıları çal','Sofraları say','Bir evden iki ses geldi.','Bir tabak fazla konmuş.'],
      ['Sayımı gönderiyorum. Babanın satırı boş.','Adını yaz','Boşluğu çerçevele','Muhtar babanı hâlâ burada gösteriyor.','Muhtarın cetvelinde bir kişilik boşluk var.']
    ]
  };
  const adlar=Object.keys(posta);
  const sayi=id=>G.hikaye?.[id]?.length||0;
  const hazir=id=>G.gun>=a.gunler[sayi(id)];
  const ani=(id,i)=>posta[id][i][G.hikaye[id][i]==='evet'?3:4];
  const izler=()=>adlar.filter(sayi).map(id=>[KIM[id].ad,ani(id,sayi(id)-1)]);
  const sonlar=()=>adlar.filter(id=>sayi(id)===a.gunler.length);
  const ad=()=>sonlar().map(id=>KIM[id].ad);
  function yankisi(son) {
    const tamam=id=>sayi(id)===a.gunler.length;
    const ilk=id=>G.hikaye[id].at(-1)==='evet';
    if(son==='dagit' && tamam('nuri')) return ilk('nuri')?
      'Elif anahtarı çevirdi. Nuri ilk kez kendi dükkânında sıraya girdi.':
      'Kepenk açılmadı. Nuri içeriden sırayla ekmek uzattı.';
    if(son==='baskan' && tamam('vadeci')) return ilk('vadeci')?
      'İlk itiraz Vadeci’den geldi. Alacaklı da kendisi.':
      'Vadeci’yi makamına çağırdın. Zarf yine geri döndü.';
    if(son==='kac' && tamam('hatice')) return ilk('hatice')?
      'Hatice eski numarayı bavula koymuş. Artık kapısı olmayan bir adresin var.':
      'Hatice’nin yeni adresten yolladığı mektup arka camda kaldı.';
  }
  function kur() {
    G.hikaye ??= {};
    KAPI.mektup={x:KAPI.ev.x+a.uzaklik,y:KAPI.ev.y};
    noktalar.push({...KAPI.mektup,ad:'Posta kutusu',fn:oku});
  }
  function ciz(c,cx,cy) {
    if(!KAPI.mektup) return;
    const x=KAPI.mektup.x-cx,y=KAPI.mektup.y-cy;
    if(x < -20 || x>VW+20) return;
    const p=(u,v,w,h,r)=>{c.fillStyle=r;c.fillRect(x+u,y+v,w,h);};
    p(-3,-12,6,11,'#150e2e');p(-2,-11,2,9,'#826889');
    p(-10,-24,20,15,'#130c26');p(-9,-23,18,12,'#aa274f');p(-9,-23,18,2,'#ff7691');
    p(-7,-19,14,3,'#291131');p(-5,-14,8,1,'#ffc980');
    if(!adlar.some(hazir)) return;
    p(-6,-33,12,8,NEON.a);p(-5,-32,10,6,'#fff2be');
    for(let i=0;i<5;i++){p(-5+i,-32+i,1,1,'#a34952');p(4-i,-32+i,1,1,'#a34952');}
  }
  async function oku() {
    const id=await sor('ben','Zarfın içinden mahalle çıktı.',[
      ...adlar.map(id=>({id,t:KIM[id].ad,alt:'Mektup '+(sayi(id)+1),
        kapali:hazir(id)?0:sayi(id)===a.gunler.length?'tamamlandı':a.gunler[sayi(id)]+'. gün'})),
      {id:'x',t:'Kapağı kapat'}]);
    if(id==='x') return Panel.kapat();
    const i=sayi(id), kart=posta[id][i];
    const once=i?ani(id,i-1)+' ':'';
    let kol='';
    if(id==='vadeci') {
      // Vadeci'nin ilk mektubundaki avansı, aldığı her vardiya ve geçen her
      // dakika ayrı hesaplanır. Süre oyuncunun hesabına hiç yazılmaz.
      G.vadeAvans ??= a.vade*P1.gun;
      const kalan=Math.max(0,G.vadeAvans+(G.vadeNobet||0)-G.yasanan/60);
      kol='Kolda '+fmt(kalan)+'. ';
    }
    const yazar={...KIM[id]};
    const tercih=await sor(yazar,kol+once+kart[0],[{id:'evet',t:kart[1]},{id:'hayir',t:kart[2]}]);
    (G.hikaye[id]??=[]).push(tercih);
    if(id==='vadeci' && (i!==2 || tercih==='hayir')) G.vadeNobet=(G.vadeNobet||0)+a.nobet;
    await de2(yazar,ani(id,i),'Zarfı katla');
    Panel.kapat();
  }
  function fis(s) {
    const satirlar=izler();
    if(!satirlar.length) return;
    s.splice(s.length-1,0,...satirlar.map(([ad,iz])=>[ad,iz]));
  }
  return {kur,ciz,izler,ad,oku,fis,sonlar,yankisi};
})();
