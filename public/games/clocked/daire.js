'use strict';
// Başvurular her sabah yeniden açılır. Randevu iki kişiliktir, ay sonuna dek saklanır.
const ONERI_DAIRE={
  ilk:10, sira:434, pencere:12, deneme:2, islem:1, komisyon:3, sahte:.32,
  bol:8, vade:2, fark:1, torpil:3, geri:2, nobet:35, ozel:2
};
const Daire=(()=>{
  const a=ONERI_DAIRE;
  const durum=()=>G.daire??={hatir:0,verdi:0,sira:0,istedi:0,odedi:0};
  const uygun=()=>G.gun>=a.ilk && G.randevu?.gun>=a.ilk && G.randevu.gun<=G.gun;
  const ret='Uygun randevu bulunamadı. 07.14\'te tekrar deneyiniz.';
  function yaz(yol) {
    G.randevu={gun:G.gun,yol};
    return 'İki kişilik sıra ayrıldı. Ay sonuna kadar geçerli. Ödeme gişede.';
  }
  function hatir(kim) {
    const d=durum();
    d.hatir++; d.verdi++;
    d.son=kim;
    Baglar.gozle('iyilik'+d.verdi,kim,'İyiliğini yazdım. Senin kalemin olmasın diye.');
  }
  function iste(kim) {
    const d=durum();
    d.hatir--; d.istedi++;
    d.geri={kim,gun:G.gun+a.geri};
  }
  function talep(api) {
    const d=durum(), b=d.geri;
    api.yazi('Hatır defteri',d.hatir+' açık hatır · '+d.verdi+' iyilik · '+d.istedi+' torpil · '+d.odedi+' karşılık');
    if(!b) return;
    if(G.gun<b.gun && !G.ebediye) {
      api.yazi(b.kim,'Sıra sana da gelir. '+b.gun+'. günü boş tut.');
      return;
    }
    api.yazi(b.kim,'Kapıda sıra beklemem lazım. Tam işe gideceğini biliyorum. Yerime durur musun?');
    api.islem('karsilik','Sıra tut · karşılığını ver',a.nobet,()=>{
      d.odedi++;delete d.geri;return 'Makbuz iki nüsha. Hatır kapandı.';
    });
    api.islem('reddet','Sözünden dön · −1 itibar',a.islem,()=>unut(d));
  }
  function unut(d) {
    const kim=d.geri.kim;
    delete d.geri;
    d.kus=kim; G.itibar=Math.max(0,G.itibar-1);
    Baglar.gozle('torpil'+d.istedi,'muhtar','Sıra bendeyken kapıdan döndü.');
    return kim+' tek başına kaldı. Bir daha kefil olmaz. İtibar '+G.itibar+'.';
  }
  function evakit(api) {
    const d=durum();
    if(G.ebediye) {
      api.yazi('Özel kalem','Sıranız tarafımızdan tutulur. Bekleme bedeli haftanıza eklenir.');
      api.islem('tasdik','Gişe kaydını onaylat · 0,012 hafta',a.islem,()=>{
        ver(a.ozel,'Özel kalem');d.tasdik=true;G.ebediye.dikkat=0;
        return 'Adınız bekleyenler defterinden düştü. Gözetim sıfırlandı.';
      },d.tasdik?'Onaylı':G.t<=a.ozel+a.islem*2/60?'Ömür yetmez':'');
      talep(api);return;
    }
    api.yazi('Mühlet · '+fmt(kopruUcreti()),'İki yolcu. Günlük tarife gişede. İlk sıra 10. gün.');
    if(uygun()) api.yazi('Geçiş sırası',G.randevu.gun+'. gün · '+G.randevu.yol+' · ay sonuna kadar.');
    else if(G.gun<a.ilk) api.yazi('Kontenjan',ret);
    else {
      const dk=Math.max(0,Math.ceil(a.sira-G.dk));
      api.yazi('07.14–07.26',d.denedi===G.gun||G.dk>=a.sira+a.pencere?ret:'İptal edilen sıraları yokla. İkinci sabah yedek listeye girersin.');
      api.islem('sira',dk?'07.14’e dek bekle, sıraya gir':'Sırayı yokla',dk+a.islem,()=>{
        d.denedi=G.gun;
        return ++d.sira>=a.deneme ? yaz('Yedek liste') : ret;
      },d.denedi===G.gun?'Yarın':G.dk>=a.sira+a.pencere?'Sıra kapandı':'');
      api.islem('torpil','Muhtar’ın hatırı · 1 iyilik',a.torpil,()=>{
        iste('Muhtar');return yaz('Muhtarın mührü');
      },d.kus?'Hatır kırıldı':d.geri?'Önce karşılık':!d.hatir?'İyilik gerek':'');
      api.islem('komisyon','Komisyoncu · −'+fmt(a.komisyon)+' · sahte sıra riski',a.torpil,()=>{
        d.araci=G.gun;ver(a.komisyon,'Komisyon');
        if(R()<a.sahte) {d.kazik=true;return 'Mühür ıslaktı. Mürekkep de. Sıra silindi. Komisyon gitti.';}
        return yaz('Komisyoncu');
      },d.araci===G.gun?'Bugünlük gitti':G.t<=a.komisyon+a.torpil/60?'Saatin yetmez':'');
    }
    if(G.gun>=a.bol) {
      api.islem('iyilik','Muhtara evrak taşı · +1 hatır',a.nobet,()=>{
        d.evrak=G.gun;hatir('muhtar');return 'Şükrü dolabın arkasına bir çizik daha attı. Bir hatırın var.';
      },d.evrak===G.gun?'Bugünlük bitti':'');
      api.islem('rica','Nuri’den çorba iste · 1 hatır',a.torpil,()=>{
        iste('Nuri');G.yedi=true;return 'İki tas geldi. Nuri bir sabahını isteyecek.';
      },G.yedi?'Erzak tamam':d.geri?'Karşılık bekleniyor':d.kus?'Küstü':!d.hatir?'Hatır gerek':'');
      talep(api);
    }
  }
  function hesap(api) {
    if(G.gun<a.bol || G.ebediye) return;
    const d=durum();
    if(d.senet) api.yazi('İkinci parça',d.senet.gun+'. gün · '+fmt(d.senet.m)+' · gecikeni Kadir ana borca yazar.');
    if(G.taksit||G.baba<=0||d.senet) return;
    const t=Math.min(DENGE.INSTALL,G.baba), ilk=t/2, ikinci=ilk+a.fark;
    api.islem('bol','Cumayı böl · şimdi '+fmt(ilk)+' · '+(G.gun+a.vade)+'. gün '+fmt(ikinci)+' (fark '+fmt(a.fark)+')',a.islem,()=>{
      taksitOde(ilk);
      // İlk parça baba borcundan düşer. Kalan ana para zaten o hesaptadır.
      G.baba+=a.fark;
      d.senet={m:ikinci,gun:G.gun+a.vade};d.boldu=(d.boldu||0)+1;
      return 'Vadeci makası getirdi. Pazar akşamı ikinci yarıyı alacak.';
    },!cumaGunu()?'Yalnız cuma':G.t<=ilk+a.islem/60?'Saatin yetmez':'');
  }
  async function tahsil() {
    const d=G.daire,b=d?.senet;
    if(!b || b.gun>G.gun) return;
    const t=Math.min(b.m,G.baba);
    if(t>0) {
      const evet=G.t>t+sabahCizgisi();
      await de2('vadeci',evet?'İkinci parça. '+fmt(t)+' alıyorum.':'Kalan '+fmt(t)+' ana borçta duruyor. Hatırın da kırıldı.');
      if(evet) taksitOde(t);
      else {d.gecikti=true;d.hatir=Math.max(0,d.hatir-1);}
    }
    delete d.senet;
  }
  function sabah() {
    const d=durum();
    if(d.geri && G.gun>d.geri.gun) d.not=unut(d);
    else d.not='';
  }
  function ilan() {
    if(G.ebediye) return '';
    const d=durum();
    return d.not || (d.geri?.gun===G.gun?'Hatır sırası sende. İşten önce e-Vakit’e bak.':
      G.gun===a.ilk?'Mühlet sıraları e-Vakit’te. 07.14’te açılır.':
      G.gun>=a.bol&&cumaGunu()&&G.baba?'Cuma taksitini Hesap’tan ikiye bölebilirsin.':'');
  }
  function fis(s) {
    const d=G.daire;
    if(G.randevu) s.push(['İki kişilik sıra',G.randevu.gun+'. gün · '+G.randevu.yol]);
    if(d?.tasdik) s.push(['Özel kalem','Gözetimden çıktın']);
    if(d?.verdi) s.push(['Hatır',d.verdi+' iyilik · '+d.istedi+' istek · '+d.odedi+' karşılık']);
    if(d?.boldu) s.push(['Yapılandırma',d.boldu+' cuma · fark '+fmt(d.boldu*a.fark)]);
    if(d?.kazik) s.push(['Sahte sıra','Aracı kayıp']);
  }
  function soz(son) {
    const d=G.daire;
    const iz=d?.kus?d.kus+' elini çekti.':d?.odedi?'Muhtar iki makbuzu da saklamış.':d?.kazik?'Komisyoncunun mührü çıktı.':'';
    if(!iz) return '';
    return iz+' '+({dagit:'Sıraya önce kuyruğun sonu girdi.',baskan:'Bu kez imza senden isteniyor.',kac:'Çıkışta sıranı Elif aldı.'})[son];
  }
  if(!SADE) {Dakka.bagla('evakit',evakit);Dakka.bagla('hesap',hesap);}
  return {hatir,uygun,tahsil,sabah,ilan,fis,soz};
})();
const Mahalle=(()=>{
  const kurumlar=[Daire];
  // Sabah çağrısı eski kaydı yüklerken tekrarlanmaz.
  function sabah() {
    const anahtar=(G.ebediye?'E'+G.ebediye.gun:'A'+G.gun);
    if(G.sonSabah===anahtar) return;
    G.sonSabah=anahtar;
    if(!G.ebediye && G.gun>=8) Conk.bul('sabah'+G.gun);
    for(const k of kurumlar) if(k!==Daire||!G.ebediye) k.sabah?.();
  }
  function ilan() {
    return kurumlar.map(k=>k.ilan?.()).filter(Boolean).join(' ');
  }
  function fis(s) {
    const ek=[];
    for(const k of kurumlar) {
      k.fis?.(ek);
      const soz=G.kule?.son && k.soz?.(G.kule.son);
      if(soz) ek.push(['n',soz]);
    }
    if(ek.length) s.splice(Math.max(0,s.length-1),0,...ek);
  }
  return {ekle:k=>kurumlar.push(k),sabah,ilan,fis};
})();
