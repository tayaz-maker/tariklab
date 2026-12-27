'use strict';

// Gerçek oyunun yazdığı kayıt dizelerini aynen sakla. Robotun seçim
// rastgelesi oyunun Math.random dizisinden bağımsızdır.
const Rastgele = (() => {
  const ornekler=[new Map(),new Map(),new Map()];
  const yollar=['izin','sahte','nobet'];
  let geceKaydi;
  async function sonGun(id,secimler) {
    const yer=EB_YER[id];
    for(let i=0;i<1800 && yakin?.x!==yer.x;i++) {
      tus.l=yer.x<oy.x-2;tus.r=yer.x>oy.x+2;
      tus.u=yer.y<oy.y-2;tus.d=yer.y>oy.y+2;
      await ad();
    }
    dur();
    Yol.izle(yakin?.x===yer.x,'Son gün kapısı '+id);
    POL.sira=[(ids,acik)=>acik(secimler[0])?secimler.shift():undefined];
    bas('e');await ad(3);await cevap();await ad(24);
    Yol.izle(!secimler.length,'Son gün seçimi eksik '+id);
  }
  async function hazirla() {
    const yaz=Storage.prototype.setItem;
    Storage.prototype.setItem=function(anahtar,metin) {
      yaz.call(this,anahtar,metin);
      if(anahtar!==KEY) return;
      const k=JSON.parse(metin);
      if(k.bitti || k.risk || k.is || k.sabahHapis) return;
      if(!k.ebediye && k.gun>=ONERI_GECE.ilk && k.dk>=ONERI_GECE.acilis &&
          k.dk<ONERI_GECE.kapanis-90 && k.t>6) geceKaydi??=metin;
      const p=k.kule?2:k.ebediye?1:0;
      const id=p===2?k.ebediye.yol:p===1?k.ebediye.gun:k.gun;
      if(!ornekler[p].has(id)) ornekler[p].set(id,metin);
    };
    try {
      await Yol.baslat(1);
      await Yol.kopruye('evet');
      await Yol.ebediye('izin');
      await Yol.kule('izin');
      // Son güne ait orijinal sabah kaydıyla iki ayrı kapı daha aç.
      for(const yol of yollar.slice(1)) {
        await oyunuAc(JSON.parse(ornekler[1].get(7)));
        await sonGun('matbaa',['karbon']);
        await sonGun('teras',['uyu',yol]);
        await Yol.dokum();
        await Yol.kule(yol);
      }
    } finally { Storage.prototype.setItem=yaz; }
    Yol.izle(ornekler[0].size>=23 && ornekler[1].size===7 &&
      yollar.every(yol=>ornekler[2].has(yol)), 'Örnek kayıt eksik');
    // Sabah kayıtlarına denk gelmeyebilen kapıları ayrıca yürü. Bu üç ziyaret
    // 500 rastgele koşuya dahil değildir, aynı oyun kayıtlarını kullanır.
    Yol.izle(geceKaydi,'Gece kapısı açıkken saat başı kaydı alınmadı');
    await dene(1,8,'gurkan');
    await dene(1,15,'gece');
    await dene(2,2,'bihruz');
    return ornekler.map(a=>a.size);
  }

  async function dene(perde,tohum,kapi) {
    let sayi=tohum, kare=0, dugme=0, tusSay=0, mesafe=0, pano=0;
    let telefon=0, islem=0, geri=0;
    const sec=n=>{sayi=(Math.imul(1664525,sayi)+1013904223)>>>0;return Math.floor(sayi/4294967296*n);};
    const gunluk=[...ornekler[perde-1].values()];
    const kayit=JSON.parse(kapi==='gece'?geceKaydi:gunluk[(tohum-1)%gunluk.length]);
    const iz=[], konusan=new Set();
    const not=s=>{iz.push(String(s));if(iz.length>14) iz.shift();};
    function hata(tur,aciklama) {
      throw Error([tur,'perde '+perde,'tohum '+tohum,'adım '+kare,aciklama,
        G?.gun,G?.ebediye?.gun,G?.kule?.kat,G?.dk,G?.t,oy.x,oy.y,sahne,Panel.metin,iz.join(' → ')].join(' | '));
    }
    function kontrol() {
      for(const v of [G.t,G.dk,G.yasanan,G.gost,G.elifSaat??0,G.ebediye?.kasa??0])
        if(!Number.isFinite(v)||v<0) hata('Saat','Eksi veya geçersiz değer '+v);
      if(G.t===0 && !G.bitti) hata('Saat','Sıfırda hayat sürüyor');
      if(!Number.isFinite(oy.x)||!Number.isFinite(oy.y)) hata('Çökme','Konum bozuk');
    }
    async function ilerle(n=1) {
      for(let i=0;i<n;i++) {
        if(++kare>15000) hata('Takılma','Koşu sona ermedi');
        adim(1/60);
        await null;await null;await null;
        kontrol();
      }
    }
    function basBir(code) {
      tusSay++;
      window.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true,cancelable:true}));
      window.dispatchEvent(new KeyboardEvent('keyup',{code,bubbles:true}));
    }
    async function secenek() {
      const once=Panel.coz;
      Panel.onay();
      // Yazı zaten bitmişse onay mevcut seçeneği çalıştırır.
      if(Panel.coz!==once) hata('Panel','Yazı açılırken seçim değişti');
      Panel.ciz();
      const acik=Panel.sc.filter(s=>!s.kapali && !s.b.disabled &&
        !(s.h && s.h>=G.t) && !(s.bahis && G.t<=s.bahis+.5));
      if(!acik.length) hata('Panel','Hiçbir açık seçenek yok');
      if(++pano>100) hata('Takılma','Yüz seçimde panel akışı bitmedi');
      const s=acik[sec(acik.length)], i=Panel.sc.indexOf(s);
      konusan.add(Panel.kim.ad);
      not(Panel.kim.ad+' '+(s.id??s.t));
      if(i<9 && sec(2)) basBir('Digit'+(i+1));
      else {s.b.click();dugme++;}
      if(Panel.coz===once) hata('Panel','Açık seçim yanıt vermedi '+s.t);
    }
    async function telefonda() {
      const kullanilan=new Set(), pencere=$('defterPencere');
      // Testte body çizilmez. Yalnız oyun tarafından gizlenmiş, kilitli ya
      // da konuşma bitene kadar etkisiz bırakılmış seçenekleri dışarıda tut.
      const acik=b=>b && !b.disabled && !b.closest('[hidden],[inert]');
      const kimlik=b=>b.id || b.dataset.islem || b.dataset.uygulama ||
        b.dataset.git || b.dataset.nokta || b.getAttribute('aria-controls');
      const tikla=b=>{
        if(!acik(b)) hata('Telefon','Kapalı düğme '+b?.id);
        const id=kimlik(b);
        not(Dakka.sayfa+'/'+id);
        kullanilan.add(id);
        b.click();dugme++;telefon++;
      };
      if(!durak || !acik($('defterKapat'))) hata('Telefon','Çıkış görünmüyor');
      while(Dakka.acik && !G.bitti) {
        const liste=[...pencere.querySelectorAll('button')].filter(b=>acik(b) &&
          !['defterKapat','telGeri','telAna'].includes(b.id) && !kullanilan.has(kimlik(b)));
        if(!liste.length) break;
        const islemler=liste.filter(b=>b.dataset.islem);
        const havuz=islemler.length?islemler:liste;
        const b=havuz[sec(havuz.length)], sure=Number(b.dataset.dk);
        if(++pano>100) hata('Takılma','Yüz seçimde telefon akışı bitmedi');
        const once=G.yasanan;
        tikla(b);
        if(b.dataset.onay && b.isConnected) tikla(b);
        if(b.dataset.islem) {
          islem++;
          // Canlı aramalarda durak devam eder. ad() yerine motoru işlet.
          for(let i=0;i<4500 && Dakka.acik && $('telIcerik').inert && !G.bitti;i++) await ilerle();
          if(Dakka.acik && $('telIcerik').inert) hata('Takılma','Arama bitmedi');
          if(!G.bitti && Math.abs(G.yasanan-once-sure)>1e-5)
            hata('Telefon','Süre yanlış '+(G.yasanan-once)+' / '+sure);
        }
        if(!Dakka.acik || G.bitti) break;
        if(!durak || !acik($('defterKapat'))) hata('Telefon','İşlemden çıkılamıyor');
        // Açık iş kararına ve bağlı ikinci işleme kadar aynı sayfada kal.
        if(kullanilan.size>=6 || (islem && !b.dataset.islem)) break;
      }
      if(Dakka.acik && acik($('telGeri'))) {
        const once=Dakka.sayfa;
        tikla($('telGeri')); geri++;
        if(once===Dakka.sayfa) hata('Telefon','Geri yanıt vermedi');
      }
      if(Dakka.acik && acik($('telAna'))) {
        tikla($('telAna'));
        if(Dakka.sayfa!=='ana') hata('Telefon','Ana ekrana dönülemedi');
      }
      if(Dakka.acik) tikla($('defterKapat'));
      if(Dakka.acik || durak) hata('Telefon','Kapatınca oyun durdu');
    }
    async function akisiBitir() {
      dur();
      let bos=0;
      while((G.is||G.yol||Dakka.acik||!serbest())&&!G.bitti) {
        if(Dakka.acik) {
          await telefonda();
        } else if(Panel.coz) {
          await secenek();
          bos=0;
        } else if(Duel.acik || Cubuk.acik) {
          if(!sec(10)) basBir(sec(2)?'KeyE':'Space');
        } else if(G.is) {
          if(!(kare%22)) {
            tus.l=!!sec(2); tus.r=!tus.l; tus.u=!!sec(2); tus.d=!tus.u; tus.kos=!!sec(2);
          }
        }
        if(++bos>4500) hata('Takılma','Konuşma veya mini oyun ilerlemiyor');
        await ilerle();
      }
      dur();
      if(G.bitti) {
        for(let i=0;i<2400 && (mod!=='son'||$('sonAlt').hidden);i++) await ilerle();
        if(mod!=='son'||$('sonAlt').hidden||!$('kagit').textContent)
          hata('Takılma','Dekont yazılmadı');
      }
    }
    function yon(hedef) {
      let x=hedef.x, y=hedef.y;
      if(!G.ebediye) {
        // Vardiya sonunda iki cadde arasındaki geçitte kalınabilir.
        // Önce bulunduğun geçitten çık, sonra hedefe doğru dön.
        if(oy.y>206 && oy.y<304) x=oy.x;
        else if(sokakY(oy.y)!==sokakY(y)) {
          x=GECIT.map(([a,b])=>(a+b)/2).sort((a,b)=>Math.abs(a-oy.x)-Math.abs(b-oy.x))[0];
          if(Math.abs(x-oy.x)>2) y=oy.y;
        }
      }
      tus.l=x<oy.x-2;tus.r=x>oy.x+2;tus.u=y<oy.y-2;tus.d=y>oy.y+2;
    }
    async function yuru(istenen) {
      const kod=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'][sec(4)];
      window.dispatchEvent(new KeyboardEvent('keydown',{code:kod,cancelable:true}));
      tusSay++;
      const x=oy.x,y=oy.y;
      await ilerle(6+sec(25));
      window.dispatchEvent(new KeyboardEvent('keyup',{code:kod}));
      mesafe+=Math.hypot(oy.x-x,oy.y-y);
      if(!serbest()) return;
      const aday=noktalar.filter(n=>!n.kisi && (!n.var || n.var()));
      const hedef=istenen?aday.find(n=>istenen==='gece'?n.fn===Arka.goster:n.fn.karsi===istenen):
        aday[sec(aday.length)];
      if(!hedef) hata('Kapı','Açık kapı yok '+istenen);
      not(hedef.ad);
      // Rastgele seçilen kapıya gerçek yön tuşlarıyla yaklaş.
      const kos=!istenen && !!sec(2);
      for(let i=0;i<2100 && serbest() && yakin!==hedef;i++) {
        const x=oy.x,y=oy.y;
        yon(hedef);
        tus.kos=kos;
        await ilerle();
        mesafe+=Math.hypot(oy.x-x,oy.y-y);
        if(pano && kurban && !sec(400)) {basBir('KeyQ');break;}
      }
      dur();
      if(serbest()) {
        if(!yakin) hata('Takılma','Kapıya varılamadı '+hedef.ad);
        if(istenen && yakin!==hedef) hata('Kapı','Başka kapı açıldı '+hedef.ad);
        basBir(sec(2)?'KeyE':'Enter');
        if(istenen && !Dakka.acik) hata('Kapı','Telefon açılmadı '+istenen);
      }
    }
    __tohum(tohum);
    dur();
    // Kule.gir ilk seçimin cevabını bekler. Açılışı eşzamansız başlat.
    let sorun;
    oyunuAc(kayit).catch(e=>{sorun=e;});
    await null;await null;await null;
    if(sorun) throw sorun;
    kontrol();
    if(kapi) {
      if(kapi==='bihruz') while(G.dk<ONERI_EDEBI.kisi.bihruz[4] && !G.bitti) await ilerle();
      await yuru(kapi);
      await akisiBitir();
      if(!islem || !mesafe || G.bitti || !serbest() || durak || Dakka.acik)
        hata('Kapı','İşlemden sokağa dönülemedi '+kapi);
      if(kapi!=='gece' && G.edebiyat[kapi].karar==null) hata('Kapı','Karar açık kaldı '+kapi);
      return;
    }
    if(perde===3) {
      await akisiBitir();
      if(!G.kule?.son || !G.bitti) hata('Takılma','Kule sonu yok');
    } else {
      for(let i=0;i<3 && !G.bitti && !G.kule;i++) {
        await yuru();
        await akisiBitir();
      }
      if(!G.bitti && (!serbest()||!mesafe)) hata('Takılma','Sokağa dönülemedi');
    }
    if(sorun) throw sorun;
    if(!pano) hata('Takılma','Seçim görülmedi');
    // Eski üç ziyaret ve panel denetimlerinden sonra ek bir telefon turu.
    if(perde!==3 && !G.bitti && !G.kule) {
      for(let i=0;i<60 && iris.r<.99;i++) await ilerle();
      basBir('KeyP');
      if(!Dakka.acik) hata('Telefon','P yanıt vermedi');
      await akisiBitir();
      if(Dakka.acik || durak || (!G.bitti && !serbest())) hata('Telefon','Sokağa dönülemedi');
    }
    kontrol();
    return {kare,dugme,tusSay,pano,telefon,islem,geri,son:G.neden?'olum':G.kule?.son||'sokak',konusan:[...konusan]};
  }
  async function grup([perde,ilk,adet]) {
    const satirlar=[];
    for(let tohum=ilk;tohum<ilk+adet;tohum++) {
      try {satirlar.push(await dene(perde,tohum));}
      catch(e) {throw Error('Tekrar: python3 test/rastgele.py --perde '+perde+
        ' --tohum '+tohum+' | '+(e.stack||e));}
    }
    return satirlar;
  }
  return {hazirla,grup};
})();
