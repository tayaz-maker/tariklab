'use strict';
// Tuşlu telefon ve Defter aynı pencereyi ve aynı hesabı paylaşır.
// Bir saniyelik görüşme sokakta bir dakikadır. Ebediye'de santral ağır.
const ONERI_TEL={islem:1, vardiya:2, santral:2, oturum:60};
const Dakka=(()=>{
  if(SADE) return;
  const a=ONERI_TEL, p=$('defterPencere'), bolum=$('defterSayfa'), nav=p.querySelector('nav');
  p.classList.add('dakkafon');
  p.insertAdjacentHTML('beforeend',`
    <div id="telIcerik" tabindex="0"></div>
    <p id="telSonuc" role="status" hidden></p>
    <footer id="telAlt">
      <button type="button" id="telGeri">Geri</button>
      <button type="button" id="telAna">Ana ekran</button>
      <span id="telSaat"></span>
    </footer>`);
  $('hud').insertAdjacentHTML('beforeend','<button type="button" id="telefonAc" hidden aria-label="Dakkafon">P</button>');
  const icerik=$('telIcerik'), sonuc=$('telSonuc');
  const adlar={ana:'Dakkafon',mesaj:'Mesajlar',rehber:'Rehber',evakit:'e-Vakit',hesap:'Hesap',
    isler:'İşler',gun:'Saat Günü',kupon:'Kupon',haber:'Haberler',atlas:'Atlas',conk:'Cönk',liste:'Liste',kol:'Kol',huner:'Hüner',defter:'Defter'};
  const kulede=['defter','hesap','atlas','conk','liste','kol']; // Kulede hat yok, kolundakiler var.
  const uygulamalar=new Map();
  let hedef, sayfa='ana', eskiDurak=false, konusma=null, sonDakika,bugun,ebGun,durum,gecmis=[];
  function yaz(kutu,etiket,sinif,metin) {
    const e=document.createElement(etiket);
    e.className=sinif;
    if(metin) e.textContent=metin;
    if(etiket==='button') e.type='button';
    kutu.append(e);
    return e;
  }
  function yazi(ad,metin) {
    const k=yaz(hedef,'div','telKart');
    if(ad) yaz(k,'h3','',ad);
    if(metin) yaz(k,'p','',metin);
    return k;
  }
  function uyar(metin) {
    sonuc.textContent=metin||'';
    sonuc.hidden=!metin;
  }
  function goster() {
    $('telSaat').textContent=fmt(konusma?.sabit??G.t);
    Kol.isaret();
    $('defterTarih').textContent=(G.kule?'Şebeke yok':G.ebediye?'Ebediye · Özel hat':G.gun+'. gün')+' · '+saatYaz(G.dk);
  }
  function izin() {
    return mod==='oyun' && !!G && !G.bitti && !G.is && !Panel.acik && !sahne && !G.mesgul &&
      !G.durum && !Duel.acik && !Cubuk.acik && iris.r>=.99 && iris.h===1 && G.akar && Kayit.izin();
  }
  function degis(id,gecmise=true) {
    if(konusma || !p.open) return;
    if(gecmise && sayfa!==id) gecmis.push(sayfa);
    sayfa=id;
    ciz();
  }
  function kapat() {
    if(!p.open) return;
    p.close();
    if(p.contains(document.activeElement)) document.activeElement.blur();
    if(konusma && G.t>0) Kayit.dene(true);
    konusma=null;
    durak=eskiDurak && !G?.bitti;
    if(!durak) $('durak').hidden=true;
    for(const k in tus) tus[k]=false;
  }
  function disari(fn) {
    eskiDurak=false;
    kapat();
    return fn();
  }
  function gec(dk) {
    if(konusma?.id==='donuk') ver(dk*(ONERI_ARKA.kat-1)/ONERI_ARKA.hece,'Donuk');
    sureGec(dk);
    G.gost=G.t;
    if(G.t<=0) {
      kapat();
      G.dakikaBitti=true;
      sifir();
      return false;
    }
    if(G.ajanda?.sahte && G.dk>=O.sonme) sahteSaat.aksam();
    if(G.bitti) {kapat();return false;}
    guncelle();
    return true;
  }
  function tamamla(fn,id) {
    const metin=fn();
    if(!G || G.bitti) {kapat();return;}
    if(G.telefon) G.telefon.son=id;
    if(p.open) {
      const konum=hedef===icerik?icerik:bolum, kay=konum.scrollTop;
      ciz();
      konum.scrollTop=kay;
      if(typeof metin==='string') uyar(metin);
    }
    Kayit.dene(true);
  }
  function islem(id,baslik,dk,fn,kapali='',canli=false) {
    const sure=dk*(G.ebediye?a.santral:1);
    const b=yaz(hedef,'button','telIslem');
    b.dataset.islem=id;
    b.dataset.dk=sure;
    yaz(b,'span','',baslik);
    if(!kapali && !izin()) kapali='Önce sokağa çık.';
    if(!kapali && G.dk+sure>=ONERI_EBEDIYE.ertesi) kapali='Gün kapanıyor.';
    const son=sure>=G.t*a.oturum;
    yaz(b,'small','',sure+' dk'+(kapali?' · '+kapali:son?' · ÖMRÜN YETMEZ':''));
    b.disabled=!!kapali;
    b.onclick=()=>{
      if(!p.open || !b.isConnected || konusma || b.disabled || !izin()) return;
      if(son && !b.dataset.onay) {
        b.dataset.onay='1';
        uyar('Dakikan bitti. Bir kez daha basarsan bu görüşme sonun olur.');
        return;
      }
      if(canli) {
        konusma={id,fn,sure,ad:baslik,sabit:id==='donuk'?G.t:null};
        icerik.inert=true;
        uyar(baslik+' · '+sure+' dk');
        $('defterKapat').textContent='Kapat';
      } else if(gec(sure)) tamamla(fn,id);
    };
    return b;
  }
  function ara(id,ad,dk,fn,kapali) {
    return islem(id,ad,dk,fn,kapali,true);
  }
  function arama(dt) {
    const q=konusma;
    if(!q || !p.open || document.hidden) return;
    const dk=Math.min(q.sure,dt);
    q.sure-=dk;
    if(!gec(dk)) return;
    goster();
    if(q.sure>1e-8) {
      uyar(q.ad+' · '+Math.ceil(q.sure)+' dk');
      return;
    }
    konusma=null;
    icerik.inert=false;
    tamamla(q.fn,q.id);
  }
  function git(id,baslik,fn) {
    const b=yaz(hedef,'button','telIslem');
    b.textContent=baslik;
    b.dataset.git=id;
    b.onclick=fn||(()=>degis(id));
    return b;
  }
  function anasayfa() {
    const menu=yaz(icerik,'div','');
    menu.id='telMenu';
    for(const [id,ad] of Object.entries(adlar)) {
      if(['ana','defter','huner'].includes(id)) continue; // Hüner, İşler'den açılır.
      const b=yaz(menu,'button','');
      b.dataset.uygulama=id;
      b.append(TelefonCam.simge(id));
      yaz(b,'span','',ad);
      b.onclick=()=>degis(id);
    }
    if(G.kule) yazi('Şebeke yok','Kule dışarıyı aramaz.');
    else if(!G.ebediye) yazi('Kadir Vakit · İlan','İlk imza bedava. Sonraki üç gün bizim.');
    else yazi('Özel müşteri hattı','Beklettiğimiz için teşekkür ederiz. Süreler santral payını içerir.');
  }
  function hesap() {
    const b=G.borclar.slice().sort((a,b)=>a.gun-b.gun)[0];
    const tk=Math.min(G.baba,DENGE.INSTALL);
    if(!G.ebediye) {
      if(tk>0 && !G.taksit) islem('taksit','Taksiti öde · '+fmt(tk),a.islem,()=>{
        taksitOde(tk); return 'Kadir · Bu haftanın çizgisini çektim.';
      },G.t<=tk+a.islem/a.oturum?'Saatin yetmez':'');
      islem('kredi','Kredi +'+fmt(DENGE.LOAN)+' · '+DENGE.LOAN_DAYS+' gün sonra −'+fmt(DENGE.LOAN_BACK),a.islem,()=>{
        krediAl(); return 'Dijital imza yerine nabzını aldık.';
      },G.borclar.length>=DENGE.LOAN_MAX?'Kredi sınırı':'');
      if(b) islem('kapat','İlk krediyi kapat · '+fmt(b.m),a.islem,()=>{
        borcOde(b);return 'Borç kapandı. Kadir seni özleyecek.';
      },G.t<=b.m+a.islem/a.oturum?'Saatin yetmez':'');
    }
    git('defter','Kişiler, kurallar ve babanın izleri');
  }
  function isler() {
    if(G.ebediye) {
      const h=Ebediye.hedef();
      yazi('Günlük vazifeniz',h.s);
      git('atlas','Atlas’ta bul');
    } else if(G.semt) {
      yazi(Semt.ad(G.semt),'Depo Akrep Sokağı’nda. '+SEMT_YER[G.semt].is.rehber);
      git('atlas','Atlas’ta bul');
    } else {
      yazi(!G.calisti&&Takvim.bayram()?'Bayram · tam mesai yok':G.calisti?'Akşam listesi':'Kurye listesi',G.calisti?'Ek iş 16.00’dan sonra. İki saat sürer, sabahı da yorar.':
        Takvim.bayram()?'Yevmiye 4 saat. Akşam ek iş açık.':'Tam mesai 10 saat. 09.00’dan sonra geç kalırsın. Yevmiye 4 saat.');
      islem('depo','Amirin listesini aç',a.vardiya,()=>disari(()=>isYap(depo)),
        G.dk+a.vardiya>=1440?'Depo kapalı':G.calisti && G.ek?'Bugün paydos':'');
    }
  }
  function ciz() {
    p.dataset.sayfa=sayfa;
    p.dataset.sehir=G.kule?'kule':G.ebediye?'ebediye':'akrep'; // Semtler Akrep’in renklerini kullanır.
    $('defterAd').textContent=adlar[sayfa]||({gece:'Gece kapısı',edebiyat:'Komşular'})[sayfa];
    uyar('');
    goster();
    $('telGeri').disabled=!gecmis.length;
    $('telAna').disabled=sayfa==='ana';
    const defter=sayfa==='hesap' || sayfa==='defter';
    nav.hidden=bolum.hidden=!defter;
    icerik.hidden=defter;
    icerik.inert=false;
    icerik.replaceChildren();
    hedef=defter?$('defterHesap'):icerik;
    if(defter) {
      Defter.doldur();
      if(!G.kule) hesap();
      goster();
    }
    if(sayfa==='ana') anasayfa();
    else if(G.kule && !kulede.includes(sayfa))
      yazi('Şebeke yok','Saat Kulesi · Hat dış dünyaya kapalı.');
    else if(['mesaj','rehber','haber'].includes(sayfa)) Mesajlar.ekran(sayfa,api);
    else if(sayfa==='isler') isler();
    if(!G.kule || kulede.includes(sayfa)) for(const fn of uygulamalar.get(sayfa)||[]) fn(api);
    icerik.scrollTop=0;
  }
  function ac(id='ana',mola=false,kisi=null) {
    if(p.open || !G || G.bitti || mod!=='oyun' || (!mola && !izin() && !G.kule)) return;
    if(id==='edebiyat') Edebi.sec(kisi);
    eskiDurak=durak;
    durak=true;
    for(const k in tus) tus[k]=false;
    dokun.x=dokun.y=0;
    gecmis=[];
    sayfa=G.kule && id==='ana'?'defter':id;
    guncelle();
    p.showModal();
    ciz();
    $('defterKapat').focus();
  }
  function guncelle() {
    if(!G || G.bitti) return;
    if(G!==durum || G.gun!==bugun || G.ebediye?.gun!==ebGun || sonDakika!==Math.floor(G.yasanan)) {
      bugun=G.gun; ebGun=G.ebediye?.gun;
      durum=G;
      sonDakika=Math.floor(G.yasanan);
      G.telefon??={};
      Mesajlar.guncelle();
      Atlas.gor();
      Edebi.denetle();
      Baglar.guncelle();
    }
  }
  // K, oyuncu onu yürümeye ya da başka bir işe atamadıysa kol saatini açar.
  const kolTusu=()=>!Object.values(Ayar.deger.tuslar).includes('KeyK');
  function dugme() {
    const acik=!!(document.body.classList.contains('dokunmatik') &&
      (izin()||G.kule) && (!G.kule || mod==='oyun' && !G.bitti) && !durak);
    $('telefonAc').hidden=!acik;
  }
  const api={islem,ara,git,yazi,uyar,disari,degis,temizle:()=>hedef.replaceChildren(),
    ekle:e=>hedef.append(e),yenile:ciz};
  $('defterAc').onclick=()=>ac('defter',true);
  $('telefonAc').onclick=()=>ac();
  $('defterKapat').onclick=kapat;
  $('telGeri').onclick=()=>{if(!konusma && gecmis.length) degis(gecmis.pop(),false);};
  $('telAna').onclick=()=>{if(konusma) return;gecmis=[];degis('ana',false);};
  p.oncancel=e=>{e.preventDefault();kapat();};
  addEventListener('keydown',e=>{
    if(p.open) {
      e.stopImmediatePropagation();
      const git=e.code==='KeyM'?'atlas':e.code==='KeyK'&&kolTusu()?'kol':'';
      if(git && sayfa!==git && !konusma) {e.preventDefault();degis(git);return;}
      if(e.code==='Escape'||e.code==='KeyP'||git) {e.preventDefault();kapat();}
      return;
    }
    if(mod!=='oyun'||Tanit.acik||e.repeat||e.target.closest?.('dialog[open],input,select,textarea')||durak) return;
    if(['KeyP','KeyM'].includes(e.code) || e.code==='KeyK' && kolTusu()) {e.preventDefault();e.stopImmediatePropagation();ac({KeyM:'atlas',KeyK:'kol'}[e.code]||'ana');}
  },true);
  return {izin,kolTusu,ac,kapat,degis,guncelle,dugme,arama,bagla:(id,fn)=>uygulamalar.set(id,[...(uygulamalar.get(id)||[]),fn]),
    get acik(){return p.open;},get sayfa(){return sayfa;}};
})();
