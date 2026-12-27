'use strict';

// Bu defter hiçbir zaman oyuncu kaydına açılmaz. Buradan sokağa yalnız
// bir isim çıkar. Damgalar kazanıldıklarında saklanır, hesap değiştirmez.
const ONERI_MIRAS={sinir:20,hatira:5}; // Hayat sayısı ve hatıranın ekranda kalacağı saniye.
const Miras=(()=>{
  const anahtar='clocked-miras-1';
  const adlar={dagit:'Dağıt',baskan:'Başına geç',kac:'Kaç'};
  const damgalar=[
    ['yemek','İki kişilik','Nuri’den erzak al.',g=>g.ist.har.Yemek>0],
    ['paket','İlk zil','Bir paket teslim et.',g=>g.ist.paket],
    ['ek','Ay ışığında','Ek işi tamamla.',g=>g.ek && !g.is && g.yorgunYarin],
    ['taksit','Baba payı','Baba borcundan bir ödeme yap.',g=>g.ist.har['Baba borcu']>0],
    ['kira','Bir pazar daha','Kira öde.',g=>g.ist.har.Kira>0],
    ['yardim','Elden ele','Birine saat ver.',g=>g.ist.verilen>0],
    ['bilek','Masa payı','Bilek kapışması kazan.',g=>g.ist.kazK],
    ['kumar','Ters yüz','Bir el yazı tura oyna.',g=>g.ist.kumarEl],
    ['kredi','Vadeli nefes','Kadir’den kredi çek.',g=>g.borclar.some(b=>b.sahibi!=='elif')],
    ['cep','Kısa kol','Bir cep yokla.',g=>g.cep],
    ['vurgun','Gece sayımı','Depo 9’dan ganimetle çık.',g=>g.vurgunAdet>0],
    ['tahliye','Kapı önü','Tahliyeyi gör.',g=>g.evsiz],
    ['posta','Mahalle postası','Altı kişinin dört mektubunu da cevapla.',()=>Mektup.sonlar().length===6],
    ['tanik','Üç tanık','Babanın üç izini bir araya getir.',g=>ONERI_ELIF.izGunleri.every(n=>g.izler?.[n])],
    ['ay','Ayın sonu','Akrep Sokağı’nda ayı tamamla.',g=>g.aySonu],
    ['gecis','Tek yön','Ebediye’ye geç.',g=>g.ebediye],
    ['izin','İki imza','İzin belgesiyle gir.',g=>g.kule && g.ebediye.yol==='izin'],
    ['sahte','Islak mühür','Sahte belgeyle gir.',g=>g.kule && g.ebediye.yol==='sahte'],
    ['nobet','Çay molası','Nöbet değişiminde gir.',g=>g.kule && g.ebediye.yol==='nobet'],
    ['belge','Küsurat','Üç arşiv belgesini oku.',g=>g.kule?.belgeler.length===3],
    ['dagit','Açık kasa','Kasayı mahalleye aç.',g=>g.kule?.son==='dagit'],
    ['baskan','Tek sandalye','Kurulun başına geç.',g=>g.kule?.son==='baskan'],
    ['kac','Cam kenarı','Şehri terk et.',g=>g.kule?.son==='kac'],
    ['olum','Hesap kapandı','Kolun sıfıra insin.',g=>g.neden]
  ];
  function bos() {return {hayatlar:[],damga:[]};}
  function getir() {
    if(SADE) return bos();
    try {
      const veri=JSON.parse(localStorage.getItem(anahtar));
      if(Array.isArray(veri?.hayatlar)&&Array.isArray(veri.damga)) return veri;
    } catch {}
    return bos();
  }
  let defter=getir(), kazanilan=new Set(defter.damga);
  const oku=()=>defter;
  const iz=()=>defter.hayatlar.find(h=>h.olum)?.ad||'';
  function yaz() {
    if(!Kayit.izin()) return;
    try {localStorage.setItem(anahtar,JSON.stringify(defter));}
    catch {bildir('Miras yalnız bu sekmede tutulabildi.','kotu');}
  }
  function sil() {
    if(SADE || !Kayit.izin()) return;
    try {localStorage.removeItem(anahtar);}
    catch {return false;}
    defter=bos();
    kazanilan.clear();
    return true;
  }
  function denetle(bitti=false) {
    if(SADE || !G || !Kayit.izin()) return;
    const n=kazanilan.size;
    for(const [id,,,uygun] of damgalar) if(!kazanilan.has(id) && uygun(G)) kazanilan.add(id);
    if(n!==kazanilan.size) defter.damga=[...kazanilan];
    if(bitti) {
      const olum=!!G.neden, borc=G.baba+(G.kiraBorc||0)+G.veresiye+G.borclar.reduce((n,b)=>n+b.m,0);
      const gun=G.gun+(G.ebediye?.gun||1)-1;
      const son=olum?G.neden[0]:adlar[G.kule?.son]||'Ay sonu';
      const elif=(G.elifSaat==null?'':fmt(G.elifSaat)+' · ')+(borc>.05?fmt(borc)+' borç':'borç yok, bir tencere');
      defter.hayatlar.unshift({ad:G.ad,gun,unvan:unvan(!olum),son,elif,olum});
      defter.hayatlar.length=Math.min(defter.hayatlar.length,ONERI_MIRAS.sinir);
    }
    if(bitti || n!==kazanilan.size) yaz();
  }
  function duvar(c) {
    if(!iz()) return;
    const s=iz().toLocaleUpperCase('tr');
    const x=KAPI.ev.x-15, y=KAPI.ev.y-48;
    c.fillStyle='#19152f';
    c.fillRect(x-3,y-3,Math.max(70,ptextW(s)+6),11);
    ptext(c,s,x,y,'#df9eb5');
  }
  function selam() {
    const k=halk.find(k=>k.sp==='hatice');
    if(k && iz()) de(k,iz()+' da her sabah şu kapıdan çıkardı.',ONERI_MIRAS.hatira);
  }
  return {oku,denetle,sil,iz,duvar,selam,damgalar,anahtar};
})();
