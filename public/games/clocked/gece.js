'use strict';

// Sokağın gece vardiyası. Karşılaşmalar dışarıda kalır. Defter yalnızca
// tarafları, ücretleri ve alınan kararları saklar. Her hesap bir kez kapanır.
const ONERI_GECE={
  ilk:10, acilis:1320, kapanis:1740,
  dk:{masa:15,fis:3,hesap:1,cek:2,kira:20,iade:3,araci:4,morg:3,satis:4,hatim:5,uyar:4},
  masa:1, ek:2, duzeltme:.5, kira:2, komisyon:1, kalinti:.5, vaat:1,
  iyi:1, kotu:-1, aranma:.5
};
const Gece=(()=>{
  if(SADE) return;
  const a=ONERI_GECE;
  const acik=()=>!!G && !G.bitti && !G.ebediye && !G.kule && G.gun>=a.ilk &&
    G.dk>=a.acilis && G.dk<a.kapanis;
  const defter=()=>G.geceDefteri??={satir:[]};
  const ad=()=>Dil.sec('Amhane','Gece salonu');
  const tutar=h=>h>0?'+'+fmt(h):fmt(h);
  const imza=n=>(n>0?'+':'')+String(n).replace('.',',');
  function tus(api,id,baslik,not,h=0,itibar=0,aranma=0) {
    const dk=a.dk[id];
    const maliyet=[h && tutar(h),itibar && imza(itibar)+' itibar',aranma && imza(aranma)+' aranma']
      .filter(Boolean).join(' · ');
    const kapali=G.dk+dk>=a.kapanis?'Kapanışa yetişmez':
      G.t+Math.min(0,h)<=dk/ONERI_TEL.oturum?'Saatin yetmez':'';
    api.islem('gece_'+id,baslik+(maliyet?' · '+maliyet:''),dk,()=>{
      const d=defter();
      if(d[id]) return Sert.cevir(d[id]);
      const eski=G.itibar;
      d[id]=not;
      G.itibar=clamp(eski+itibar,0,DENGE.REP_CAP);
      G.aranma+=aranma;
      d.satir.push({id,gun:G.gun,dk,baslik,h,itibar:G.itibar-eski,aranma});
      if(h>0) al(h);
      if(h<0) ver(-h,'Gece kapısı');
      G.gost=G.t;
      return Sert.cevir(not);
    },kapali);
  }
  function salon(api,d) {
    const son=d.fis||d.hesap||d.cek;
    if(son) return api.yazi(ad()+' · Adisyon',Sert.cevir(son));
    if(!d.masa) {
      api.yazi(ad()+' · İnci, 38',Dil.sec('Konsomatris. “Yanına dakikayla otururum, kucağına oturmam. Ben su içerim, sana viski yazarlar. Adisyonu sakla, bu pezevenkler toplama bilmez.”','Konsomatris. “Masaya dakikayla otururum. Bana düşen ayrı, kasanın kalemi ayrı. Adisyonu sakla.”'));
      tus(api,'masa','Sohbet et · ek hesap gelebilir','İnci masadan kalktı. Kasada iki kişilik servis, bir sandalye ve “oturma farkı” var.',-a.masa);
      return;
    }
    api.yazi(ad()+' · Ek hesap '+fmt(a.ek),Sert.cevir(d.masa)+' Kalemleri saydırırsan '+fmt(a.duzeltme)+' servis kalır.');
    tus(api,'fis','Adisyonu tek tek saydır','İkinci sandalyeyi sildiler. İnci kopyayı sana bıraktı.',-a.duzeltme);
    tus(api,'hesap','Kasaya öde','Fişin arkasında İnci’nin yazısı var. “Sandalyeyi de alsaydın bari.”',-a.ek);
    tus(api,'cek','Hesabı açık bırak','Kasadaki çizgi adının üstünde. İnci kendi payını önceden almış.',0,a.kotu);
  }
  function vardiya(api,d) {
    const son=d.iade||d.araci;
    if(son) return api.yazi('Ceyda ve Gönül · Vardiya payı',Sert.cevir(son));
    if(!d.kira) {
      api.yazi('Ceyda, 41 · Seks işçisi',
        Dil.sec('“Yirmi dakika, iki saat. Tarifeyi ben koyarım. Öpüşmek yok, ağlamak serbest. Yarısı zaten konuşmaya geliyor, sikişmeye vakti olan yok bu şehirde.”','“Vardiyamın yirmi dakikasını kiraya veririm. Tarifeyi ben koyarım. Saat dolunca kalkarım.”'));
      api.yazi('Gönül, 36 · Seks işçisi',
        Dil.sec('“Ortak defteri ben tutuyorum. O pezevenk her işten bir saat kesiyor, yatağa giren de çıkan da biziz. Fişini bırak, götünden alalım o saati.”','“Ortak defteri ben tutuyorum. Aracı aradan bir saat kesiyor. Fişini bize bırakırsan parasını geri alırız.”'));
      tus(api,'kira','Ceyda’nın vaktini kirala','Süre doldu. Gönül fişin altını çizdi. “Burada ‘komisyon yok’ yazıyor. Bizimkinde var.”',-a.kira);
      return;
    }
    api.yazi('Gönül · İki ayrı tarife',Sert.cevir(d.kira)+(d.fis?' İnci’nin kopyasında da aynı mühür var.':''));
    tus(api,'iade','Fişi ortak deftere bırak','Gönül kesintiyi geri aldı. Ceyda ortak kasanın anahtarını bu kez kendinde tuttu.',0,a.iyi);
    tus(api,'araci','Fişi aracıya sat','Parayı aracıdan aldın. Ceyda adını listeden çıkardı. Gönül kendi nüshasını sakladı.',a.komisyon,a.kotu);
  }
  function emanet(api,d) {
    if(d.morg||d.satis) return api.yazi('Morg · Mühürlü zarf',Sert.cevir(d.morg||d.satis));
    api.yazi('Morgcu Suat, 53',Dil.sec('“Ölünün kolunda kalan dakikayı ben sağarım. İki parmağını ters bük, akıyor. Bu herif sevişirken gitmiş, yüzü gülüyor. Zarfta ','“Ölünün kolunda kalan dakikaları ben toplarım. Bu zarfta ')+fmt(a.kalinti)+
      '. Mirasçı bekler. Arka kapı beklemez.”');
    tus(api,'morg','Zarfı mirasçıya götür','Teslim tutanağı imzalandı. Suat ilk kez boş bir zarfı kilitledi.',0,a.iyi);
    tus(api,'satis','Dakikaları el altından al','Dakikalar kolunda. Suat koçanın ikinci yaprağını koparmadı.',a.kalinti,a.kotu,a.aranma);
  }
  function sahte(api,d) {
    if(d.hatim||d.uyar) return api.yazi('Sahte mühür',Sert.cevir(d.hatim||d.uyar));
    api.yazi('Sahte şeyh · Ömür senedi',
      '“Bir saat bırak, yarın iki saat fazla yaşa.” Senetlerin sıra numarası aynı. '+
      (d.iade?'Gönül’ün defterindeki aracı da bu numarayı kullanmış.':
        Dil.sec('Sakalı takma, bir ucu çorbaya girmiş. Düpedüz üçkâğıt. Kuyruktaki adam ayağını öpüyor, şeyh de saatini söküyor.','Geri ödeme güvencesi yok.')));
    tus(api,'hatim','Senedi al · geri ödeme yok','Senet sende. Adresteki dükkânın yerinde kiralık levhası var.',-a.vaat);
    tus(api,'uyar','İki senedi yan yana as','İki aynı numarayı görenler kuyruğu dağıttı. Mühür ertesi gün başka bir adla satılacak.',0,a.iyi);
  }
  function ekran(api) {
    if(!acik()) return api.yazi('Gece kapısı',G.ebediye||G.kule?'Bu hat yalnız Akrep Sokağı’nda çalışır.':
      a.ilk+'. günden itibaren '+saatYaz(a.acilis)+'–'+saatYaz(a.kapanis)+'.');
    const d=defter();
    salon(api,d);
    vardiya(api,d);
    emanet(api,d);
    sahte(api,d);
    if(d.satir.length) api.yazi('Gece defteri',d.satir.map(k=>k.gun+'. gün · '+k.baslik+
      ' · '+k.dk+' dk'+(k.h?' · '+tutar(k.h):'')+(k.itibar?' · '+imza(k.itibar)+' itibar':'')+
      (k.aranma?' · '+imza(k.aranma)+' aranma':'')).join('\n'));
  }
  function sabah() {
    const d=G.geceDefteri;
    if(!d || G.ebediye || G.kule) return;
    if(d.masa && !d.fis && !d.hesap && !d.cek && !d.uyari) d.uyari=G.gun;
  }
  function ilan() {
    if(G.ebediye || G.kule) return '';
    if(G.gun===a.ilk) return 'Gece kapısı saat '+saatYaz(a.acilis)+'’de açılıyor. Yalnız yetişkinlere.';
    if(G.geceDefteri?.uyari===G.gun) return 'Dünkü adisyon hâlâ açık. Gece kapısına uğra.';
    return '';
  }
  function fis(s) {
    const d=G.geceDefteri;
    if(!d?.satir.length) return;
    const dk=d.satir.reduce((n,k)=>n+k.dk,0), h=d.satir.reduce((n,k)=>n+k.h,0);
    s.push(['Gece kapısı',dk+' dk · hesap '+tutar(h)]);
    if(d.masa) s.push(['Adisyon',d.fis?'düzeltildi':d.hesap?'şişkin hesap ödendi':'açık kaldı']);
    if(d.kira) s.push(['Vardiya fişi',d.iade?'ortak defterde':d.araci?'aracıda':'sende']);
    if(d.morg||d.satis) s.push(['Mühürlü zarf',d.morg?'mirasçıda':'arka kapıdan çıktı']);
    if(d.hatim||d.uyar) s.push(['Ömür senedi',d.hatim?'karşılıksız':'sahte mühür ortaya çıktı']);
  }
  function soz(son) {
    const d=G.geceDefteri;
    if(!d?.satir.length) return '';
    const iz=d.iade?'ortak defterin':d.araci?'aracının':d.satis||d.morg?'morgun':
      d.hatim||d.uyar?'sahte senedin':d.kira?'vardiya çizelgesinin':'adisyonun';
    return {dagit:'Dağıtım listesinde '+iz+' kaydı da var.',
      baskan:'İlk denetimde '+iz+' kaydı önüne geldi.',
      kac:'Çıkışta '+iz+' kopyasını cebinde buldun.'}[son]||'';
  }
  return {acik,ekran,sabah,ilan,fis,soz};
})();
if(!SADE) Mahalle.ekle(Gece);
