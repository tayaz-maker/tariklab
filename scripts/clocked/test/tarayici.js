'use strict';

// Test profili. Oyun ayarlarını, karakteri, saati ve kayıtları değiştirme.
// Tarayıcı her tuşu kendi işler. Uzun yürüyüşlerde rota.js 60 adım/sn oynar.
const Tarayici = (() => {
  const bak=Yol.izle;
  const dokunmalar=[];
  document.addEventListener('pointerdown',e=>{
    if(e.isTrusted && e.pointerType==='touch')
      dokunmalar.push(e.target.closest('button')?.id || e.target.id);
  },true);

  function kur(tohum) {
    elle=true;
    __tohum(tohum);
    HATA=.3;
    POL={duel:1, cb:[1,0], temel:[
      (ids,a)=>ids.includes('depoda') ? (a('kahvede')?'kahvede':'sokak') : undefined,
      ...temel({kira:'kacin'})
    ]};
    POL.sira=POL.temel;
    bak(!SADE && mod==='baslik' && !$('baslik').hidden && IMG.kapak.hazir,'Açılış sahnesi');
    ciz();
  }

  async function acilis() {
    await ad(60); ciz();
    bak(dokunmalar.includes('basla') && Panel.kim===KIM.elif && Panel.coz,'İlk dokunma');
    bak(G.ad==='Ömür' && G.gun===1 && G.t>0,'İlk gün');
    for(let i=0; i<200 && !Panel.bitti; i++) Panel.ciz();
    bak(Panel.bitti,'İlk diyalog');
  }

  async function ses() {
    // Ana hatta paralel, hoparlöre ikinci kez bağlanmayan bir dinleyici.
    const ac=Ses.ac;
    bak(ac && Ses.acik && Ses.ana && Ses.efekt,'WebAudio başlatılamadı');
    const dinle=ac.createAnalyser(), dizi=new Float32Array(dinle.fftSize);
    Ses.ana.connect(dinle);
    let tepe=0;
    const bas=ac.currentTime;
    for(let i=0;i<100;i++){
      await new Promise(r=>setTimeout(r,40));
      dinle.getFloatTimeDomainData(dizi);
      for(const v of dizi) tepe=Math.max(tepe,Math.abs(v));
      if(ac.currentTime>bas+.2 && tepe>1e-5 && Ses.muzI>0) break;
    }
    Ses.ana.disconnect(dinle);
    bak(ac.state==='running' && ac.currentTime>bas && tepe>1e-5 && Ses.muzI>0,
        'WebAudio sinyali '+[ac.state,ac.currentTime,tepe,Ses.muzI]);
    return [ac.sampleRate,+tepe.toFixed(5)];
  }

  async function sokak() {
    await ad(4); await cevap(); await ad(35); ciz();
    bak(serbest() && yakin?.x===KAPI.ev.x,'Evin önüne çıkış');
  }

  async function evde() {
    await ad(75); ciz();
    bak(dokunmalar.includes('hi') && dokunmalar.includes('bE') &&
        sahne==='ic_ev' && Panel.coz && Panel.kim===KIM.elif,'Dokunarak eve giriş');
    return dokunmalar.length;
  }

  async function ilkGun() {
    await ad(4); await cevap(); await ad(32);
    bak(serbest() && !sahne && G.gun===1,'Evden çıkış');
    await Yol.takvim({duel:12,ek:'hep',kira:'kacin'});
    await ad(30); ciz();
    const kayit=kayitOku();
    bak(G.gun===2 && !G.bitti && serbest() && G.ist.paket>0 && G.ist.kaz>0 &&
        G.yasanan>=1439 && kayit?.gun===2 && kayit.ist.paket===G.ist.paket,
        'Tam gün, kurye işi ve otomatik sabah kaydı');
    return G.ist.paket;
  }

  function ozet(k) {
    return [k.ad,k.gun,k.t,k.dk,k.yasanan,k.ist.paket,k.ist.kaz,k.ajanda,k.baba,k.itibar];
  }
  function kayit() {
    const k=kayitOku();
    bak(k?.gun===2 && !k.neden && k.t>0 && k.ad==='Ömür','İkinci gün kaydı');
    return ozet(k);
  }
  async function devam() {
    bak(dokunmalar.includes('devam') && serbest() && G.gun===2,'Kayda dokunarak dönme');
    ciz();
    return ozet(G);
  }

  async function kopru() {
    await Yol.kopruye('evet',true);
    ciz();
    bak(!G.bitti && G.ebediye.gun===1 && G.ist.har['Mühlet Köprüsü']>0,'Ücretli geçiş');
    return G.gun;
  }

  // Ebediye ve Kule'nin her yeni işinde gerçek iç mekânı ve portreyi çiz.
  const sahneler=new Set();
  const goz=new MutationObserver(()=>{
    if(sahne && G?.ebediye && !sahneler.has(sahne)) {
      sahneler.add(sahne); ciz();
    }
  });
  async function ebediye(yol) {
    goz.observe($('pAd'),{childList:true});
    await Yol.ebediye(yol); ciz();
    bak(G.ebediye.gun===7 && $('kagit').textContent.includes('EBEDİYE · YEDİ GÜN'),
        'Ebediye dekontu');
    return G.ebediye.gun;
  }
  async function kule(yol) {
    const son=await Yol.kule(yol);
    goz.disconnect(); ciz();
    const ad={dagit:'DAĞIT',baskan:'BAŞINA GEÇ',kac:'KAÇ'}[son];
    bak(G.kule.belgeler.length===3 && $('kagit').textContent.includes(ad+' · SON DEKONT')
        && !kayitOku() && mod==='son','Son dekont');
    for(const n of ['ic_matbaa','ic_ruhsat','ic_turnike','kule_arsiv','kule_kadran'])
      bak(sahneler.has(n) && IMG[n]?.hazir,'Çizilmeyen sahne '+n);
    return [ad,sahneler.size];
  }
  return {kur,acilis,ses,sokak,evde,ilkGun,kayit,devam,kopru,ebediye,kule};
})();
