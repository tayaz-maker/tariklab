'use strict';

// Öğütler tek seferlik. Söz kesmezler, karar eklemezler.
const ONERI_REHBER = {ilkAdim:9, son:5}; // Ev eşiğinden çıkış uzaklığı ve ders sayısı.
const Rehber = (() => {
  const kurallar={
    taksit:'Cuma günü Kadir’e taksiti öde, yoksa Vadeci akşam kapına gelir.',
    kira:'Pazar akşamı kira kesilir, iki hafta üst üste aksarsa kilit değişir.',
    kredi:'Bugün aldığın '+fmt(DENGE.LOAN)+' için '+DENGE.LOAN_DAYS+' gün sonra '+fmt(DENGE.LOAN_BACK)+' ödersin.',
    kapisma:'Çizgi ortaya gelince bas, kaçan her vuruş bahisten yer.',
    aranma:'Aranma yükseldikçe yakalanma ihtimalin artar, sabah biraz azalır.',
    itibar:'Yardımı mahalle hatırlar, itibarın arttıkça maaşın da artar.',
    elif:'Elif’in kolu ayrı işler, kendi yevmiyesini alır.',
    kopru:'10. günden sonra e-Vakit’ten sıra al. Bilet iki kişilik, dönüş yok.',
    kosma:'Yürümek daha çok ömür yer, koşarsan zabıta seni fark eder.'
  };
  function hazirla() {
    G.ogrenilen ??= {};
    G.tanidik ??= [];
    G.ders ??= G.gun===1 && !G.ebediye ? 0 : ONERI_REHBER.son;
    for(const kim of Object.keys(G.tanisma)) tanis(kim==='kahve'?'kahveci':kim);
  }
  function tanis(kim) {
    if(kim==='ben') return;
    const ad=typeof kim==='string'?KIM[kim]?.ad:kim?.ad;
    if(ad && !$('panel').classList.contains('belge') && !G.tanidik.includes(ad)) G.tanidik.push(ad);
  }
  function anlat(k,panel=false) {
    if(G.ogrenilen[k]) return;
    G.ogrenilen[k]=kurallar[k];
    if(panel || Panel.acik) {
      const p=document.createElement('p');
      p.className='ilkKural';
      p.textContent=kurallar[k];
      $('pSec').prepend(p);
      $('pSec').scrollTop=0;
    } else bildir(kurallar[k]);
  }
  function karsilas(kim,sc) {
    if(!G.ogrenilen) hazirla();
    tanis(kim);
    if(kim==='kadir' || kim==='vadeci') anlat('taksit',true);
    if(kim==='kadir' && sc.some(s=>s.id==='b')) anlat('kredi',true);
    if(kim==='hatice') anlat('kira',true);
    if(kim==='recep') anlat('kapisma',true);
    if(kim==='muhtar') anlat('itibar',true);
    if(kim==='gorevli') anlat('kopru',true);
    if(kim==='duru' && G.ebediye) anlat('kosma',true);
    if(kim==='elif' && G.ders===4 && sc.some(s=>s.id==='u')) G.ders++;
  }
  function adim() {
    if(!G.ogrenilen) hazirla();
    if(G.aranma>0 && !G.ogrenilen.aranma) anlat('aranma');
    if(G.itibar>0 && !G.ogrenilen.itibar) anlat('itibar');
    if(G.elifSaat!=null && G.akar && !G.durum && !G.ogrenilen.elif) anlat('elif');
    if(G.ebediye || G.gun!==1 || G.ders===ONERI_REHBER.son || !serbest() || G.is) return;
    if(G.ders===3 && Math.hypot(oy.x-KAPI.ev.x,oy.y-KAPI.ev.y)<ONERI_REHBER.ilkAdim) G.ders=4;
    if(!G.ders && Math.hypot(oy.x-KAPI.ev.x,oy.y-KAPI.ev.y)>ONERI_REHBER.ilkAdim) G.ders=1;
    if(G.ders<2 && G.yedi) G.ders=2;
    if(G.ders<3 && G.calisti) G.ders=3;
  }
  const etkin=()=>G?.gun===1 && !G.ebediye && !G.is && G.ders<ONERI_REHBER.son;
  function hedefi() {
    if(!etkin()) return;
    switch(G.ders) {
      case 0: return {s:document.body.classList.contains('dokunmatik')?'Boş alanda sürükleyerek yürü.':'Oklarla bakkala doğru yürü.',yer:KAPI.bakkal};
      case 1: return {s:'Nuri’den erzak alıp karnını doyur.',yer:KAPI.bakkal};
      case 2: return {s:'Depoya git ve vardiyanı seç.',yer:KAPI.depo};
      case 3: return {s:'Kalan ömrünü aşağıdaki yeşil saatten oku.',yer:KAPI.ev};
      case 4: return {s:'Eve dön, Elif seni bekliyor.',yer:KAPI.ev};
    }
  }
  function goster() {
    const acik=etkin() && serbest() && !durak;
    if($('biliyorum').hidden===acik) $('biliyorum').hidden=!acik;
    if($('saatOku').hidden===(acik && G.ders===3)) $('saatOku').hidden=!(acik && G.ders===3);
    if(!$('saatOku').hidden) yazi('saatOku',fmt(G.t)+' · Okudum');
  }
  function kur() {
    if(SADE) return;
    $('hedef').insertAdjacentHTML('afterend','<div id="ders"><button id="saatOku" hidden></button><button id="biliyorum" hidden>Biliyorum, geç</button></div>');
    $('biliyorum').onclick=()=>{G.ders=ONERI_REHBER.son;goster();Kayit.dene(true);};
    $('saatOku').onclick=()=>{G.ders=4;goster();Kayit.dene(true);};
  }
  // Sadece gerçekten sunulmuş, açık bir seçenek son çıkış sayılır.
  function secim(kim,sc,sec) {
    if(!sec || sc.length<2) return;
    const varMi=id=>sc.some(s=>s.id===id && !s.kapali && (!s.h || s.h<G.t));
    let cikis;
    if(sec.id==='sus' && varMi('sokak')) cikis='adresi söyleyip tutanaktan kurtulabilirdin';
    else if(sec.id==='y' && varMi('h')) cikis='Elif’in uyarısında kalkabilirdin';
    else if(sec.id==='yat' && varMi('kalk')) cikis='yatmadan önce dışarı çıkabilirdin';
    else if(sec.id==='e' && varMi('y') && kim===KIM.amir) cikis='dört saatlik yevmiyeyi seçebilirdin';
    else if(sec.id==='nobet' && (varMi('sahte') || varMi('izin'))) cikis='nöbeti beklemeden belgeyle girebilirdin';
    else if(kim===KIM.kadir && sec.id==='x' && varMi('b')) cikis='Kadir’in kredi teklifini kabul edebilirdin';
    else if(kim===KIM.vadeci && varMi('z') && sec.id!=='z') cikis='Vadeci’ye yalnızca alabileceği kadarını bırakabilirdin';
    else if(kim===KIM.recep && varMi(0) && sec.id) cikis='bahisten vazgeçebilirdin';
    else if(kim===KIM.hatice && sec.id==='o' && varMi('x')) cikis='kirayı erteleyebilirdin';
    else if(sec.id==='gec' && varMi('x')) cikis='gişeden mahalleye dönebilirdin';
    else if(sec.id==='k' && kim===KIM.kahveci && varMi('x')) cikis='yazı tura yerine kapıyı seçebilirdin';
    else if(sec.id==='u' && varMi('x')) cikis='uyumadan önce sokağa dönebilirdin';
    else if(sec.id==='g' && varMi('x')) cikis='Depo 9’un kapısından dönebilirdin';
    else if(varMi('x') && sec.id!=='x') cikis='“'+sc.find(s=>s.id==='x').t+'” seçeneği açıktı';
    if(cikis) {
      G.sonCikis=cikis.replace(/[.!?]$/,'');
      G.cikisGun=G.gun;
    }
  }
  function olum(nd) {
    let neden='Sokakta saatin bitti';
    if(Duel.acik) neden='Bilek kapışmasında son vuruşu saatin yaptı';
    else if(Cubuk.acik) neden='Çubuğu durduramadan saatin durdu';
    else if(G.is) neden='Ücret yatmadan '+(G.is.tur==='mesai'?'mesaide':G.is.tur==='ek'?'ek işte':'yevmiyede')+' saatin bitti';
    else if(G.durum==='nezaret' || sahne==='nezaret') neden='Nezarette saatin bitti';
    else if(G.durum==='uyku') neden='Uykuda saatin bitti';
    else if(G.kule) neden='Kulede evrak beklerken saatin bitti';
    else if(G.ebediye && Panel.kim===KIM.zabita) neden='Kimlik kontrolünde saatin bitti';
    else if(G.ebediye && !G.akar) neden='Nöbet değişmeden saatin bitti';
    else if(G.ebediye) neden='Ebediye’de saatin bitti';
    else if(Semt.yolda) neden='Yolda, iki durak arasında saatin bitti';
    else if(Meslek.acik) neden=Meslek.simdi.olum+' saatin bitti';
    else if(G.sonOdeme && G.sonOdeme.dk===G.yasanan) neden=G.sonOdeme.tur+' son dakikanı da aldı';
    else if(Panel.acik || sahne) neden='Karar verirken saatin bitti';
    if(G.dakikaBitti) neden='Dakikan bitti';
    if(G.tutanak) neden='Tutanak süresi kolundaki ömrü aştı';
    if(Semt.yolda) {G.sonCikis='kalan ömrünü yol süresiyle karşılaştırabilirdin';G.cikisGun=G.gun;}
    if(G.kule) G.sonCikis='belgeleri daha erken kapatabilirdin';
    else if(!G.sonCikis || G.cikisGun!==G.gun) {
      G.sonCikis=G.ebediye?'çatıya daha erken varabilirdin':G.calisti?'gündüz işinden sonra ek işe yazılabilirdin':'gündüz depodan yevmiye alabilirdin';
    }
    return [neden+', '+G.sonCikis+'.',nd[1]];
  }
  return {kur,hazirla,karsilas,adim,goster,hedefi,secim,olum};
})();
