'use strict';
// İkinci tur yolcusu yalnız gerçek tuş, panel ve düğmeleri kullanır.
// Üretim kodundan saat, para, seviye, ışınlanma veya özel giriş almaz.
const Yol = (()=>{
  const rota = {izin:'dagit',sahte:'baskan',nobet:'kac'};
  const izle = (ok,not)=>{
    if(!ok) throw Error([not,G?.gun,saatYaz(G?.dk||0),G?.neden?.[0],G?.ebediye?.gun,sahne,Panel.metin].join(' | '));
  };
  async function baslat(tohum,ses=false,ad='Ömür') {
    elle=true;
    if(!ses) Ses.basla=()=>{};
    __tohum(tohum);
    HATA=.3;
    const s={duel:12,ek:'hep',kira:'kacin'};
    const barinma=(ids,acik)=>{
      if(!ids.includes('depoda')) return;
      const yol=G.gun===14?'sokak':G.gun===15?'depoda':'kahvede';
      if(yol==='depoda'&&!acik(yol)) return 'x';
      return acik(yol)?yol:'sokak';
    };
    POL={duel:1,cb:[1,0],temel:[barinma,...temel(s)]};
    POL.sira=POL.temel;
    $('isim').value=ad;
    try { localStorage.setItem('clocked-tanit','1'); } catch {} // Turu test/ekran.py gezer.
    $('basla').click();
    if($('kayitOnay')?.open) $('kayitDegistir').click();
    await adimlar();
    izle(serbest(),'Başlayamadı');
    return s;
  }
  async function adimlar() {await ad(3);await cevap();await ad(30);}
  async function dokum() {
    for(let i=0;i<2400 && (mod!=='son'||$('sonAlt').hidden);i++) await ad();
    izle(G.bitti&&mod==='son'&&!$('sonAlt').hidden,'Kâğıt çıkmadı');
  }
  async function takvim(s) {
    const once=G.gun;
    await gun(s);
    dur();
    if(G.dokum) {
      await dokum();
      adimSay=0;
      $('haftaya').click();
      await adimlar();
    }
    izle(G.bitti || G.gun===once+1,'Takvim ilerlemedi');
  }
  async function komsular(tercih) {
    for(const ad of ['nuri','kadir','vadeci','hatice','recep','muhtar']) {
      await kapiIs('mektup',[(i,a)=>a(ad)?ad:a(tercih)?tercih:undefined],G.gun);
      izle(G.hikaye[ad]?.length===haftaNo(),'Mektup '+ad);
    }
  }
  async function kopruye(tercih,erken=false) {
    // Bekçi günün geç saatinde karton serilmesine izin verir.
    const kapi=kapiIs;
    const yataklar=new Set();
    const ileri=adim;
    adim=dt=>{ileri(dt);if(G?.yatak) yataklar.add(G.yatak);};
    kapiIs=async (id,...args)=>{
      if(id==='ev' && G.gun===15 && G.evsiz) await bekleDk(1322,15);
      return kapi(id,...args);
    };
    try {
      while(!G.bitti) {
        if(!erken && [1,8,15,22].includes(G.gun)) await komsular(tercih);
        if(G.gun>=10 && !Daire.uygun()) {
          Dakka.ac('evakit');
          document.querySelector('[data-islem=sira]')?.click();
          Dakka.kapat();
        }
        if(Daire.uygun() && (erken || G.gun>=23) && kopruPayi()>kopruUcreti()+4) break;
        await takvim({duel:12,ek:'hep',kira:'kacin'});
      }
      izle(!G.bitti && kopruPayi()>kopruUcreti(),'Geçişe yetmedi');
      await kapiIs('kopru',[(i,a)=>a('gec')?'gec':'x'],G.gun);
      await ad(30);
      izle(serbest() && G.ebediye?.gun===1,'Köprüden geçemedi');
      return [...yataklar];
    } finally {kapiIs=kapi;adim=ileri;}
  }
  async function kapi(id,secimler) {
    const hedef=EB_YER[id];
    for(let i=0;i<2000&&!G.bitti;i++){
      const x=hedef.x-oy.x, y=hedef.y-oy.y;
      if(Math.hypot(x,y)<8) break;
      tus.l=x < -3;tus.r=x>3;tus.u=y< -3;tus.d=y>3;
      await ad();
    }
    dur();await ad(3);
    izle(yakin?.x===hedef.x,'Varılamadı '+id);
    POL.sira=[(i,a)=>a(secimler[0])?secimler.shift():undefined];
    bas('e');await ad(3);await cevap();await ad(24);
    izle(!secimler.length,'Seçilemedi '+secimler);
  }
  async function ebediye(yol) {
    let isler=[['banka','denetle','x'],['kafe','sor','x'],['muzayede','iz'],
      ['matbaa','kopya'],['ruhsat','kaydet'],['turnike','dinle'],['matbaa','karbon']];
    for(const [i,[yer,...sec]] of isler.entries()){
      izle(G.ebediye.gun===i+1,'Yanlış gün');
      await kapi(yer,sec);
      izle(G.ebediye.is,'Ücret verilmedi');
      await kapi('teras',i===isler.length-1?['uyu',yol]:['uyu']);
    }
    await dokum();
    izle(G.ebediye.yol===yol && !$('kuleye').hidden,'Giriş yolu '+yol);
  }
  async function kule(yol) {
    const son=rota[yol];
    $('kuleye').click();
    POL.sira=[(i,a)=>['makbuz','liste','zil','kurul','kadran',son,'onay'].find(a)];
    await ad(4);await cevap();await dokum();
    izle(G.kule?.son===son && !kayitOku(),'Kule sonu '+son);
    return son;
  }
  return {baslat,dokum,takvim,kopruye,ebediye,kule,izle};
})();
