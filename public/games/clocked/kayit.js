'use strict';

// Kayıt, ekrandaki sonuçlanmamış sözleri değil, son kesin hesabı taşır.
// Geçiş bileti Ebediye defteri kapanıp Kule henüz açılmadığında kullanılır.
const ONERI_KAYIT = {surum:5, aralik:60}; // Dakika. Eski sabah kayıtlarında sürüm yok.
const Kayit = (() => {
  let saat=-1, sorun='', yazmaUyarisi=false, bekliyor=false;
  const izin=()=>!Kurtar.durdu && (typeof Sekme==='undefined' || Sekme.izin());
  const bilet=()=>KEY+'-kule';
  const etiket=()=>Math.floor(G.dk/ONERI_KAYIT.aralik);
  const guvenli=()=>serbest() && G.akar && !G.durum && !Duel.acik && !Cubuk.acik &&
    iris.h===1 && iris.r>=.999 && $('para').hidden && !$('perde').classList.contains('ac');
  function hata() {
    sorun='Bu cihazda kayıt kullanılamıyor. Kapatırsan bu hayat burada kalır.';
    if(!yazmaUyarisi) {yazmaUyarisi=true; bildir(sorun,'kotu');}
  }
  function sil() {
    if(!izin()) return;
    try { localStorage.removeItem(KEY); localStorage.removeItem(bilet()); sorun=''; }
    catch { hata(); }
  }
  // Başlık, telefon ve komşu dosyalarından önce açılır. Burada yalnızca
  // kayıt yapısını kur. Ne sabah işlemlerini tekrarla ne de depoya yaz.
  const nesne=x=>x!==null && typeof x==='object' && !Array.isArray(x);
  const sayi=Number.isFinite, tam=Number.isInteger, yazi=x=>typeof x==='string';
  const liste=(d,uygun)=>Array.isArray(d) && d.every(uygun);
  const gun=g=>tam(g) && g>0;
  function denetle(ok) {if(!ok) throw Error('Kayıt alanı geçersiz');}
  function tamamla(k,ornek) {
    denetle(nesne(k));
    for(const [ad,v] of Object.entries(ornek)) {
      if(k[ad]==null) k[ad]=v;
      else if(Array.isArray(v)) denetle(Array.isArray(k[ad]));
      else if(nesne(v)) tamamla(k[ad],v);
      else if(v!==null) denetle(typeof k[ad]===typeof v);
    }
    return k;
  }
  function yeniAlanlar(k) {
    tamamla(k,{
      telefon:{}, mesajlar:{posta:{},aramalar:{}}, atlas:{}, yol:null,
      baglar:{notlar:{},haber:{},suskun:[]}, dil:{tarih:0,soz:{},is:{},duydu:{},sayac:0},
      daire:{hatir:0,verdi:0,sira:0,istedi:0,odedi:0}, idare:{dosyalar:{},kuponlar:[]},
      gunDefteri:{}, takvim:{vardiya:0,prim:0,zam:0,itiraz:0,baris:{},fallar:[]},
      geceDefteri:{satir:[]}, arkaDefter:{iyilik:[],is:[]},
      conk:{bulunan:[],okunan:[],secili:null}, edebiyat:{}, uyari:null
    });
    if(k.uyari!==null) {
      const u=k.uyari;
      denetle([1,2].includes(u.seviye) && gun(u.gun) && sayi(u.an) && sayi(u.t) && u.t>0);
    }
    const sokak=['ev','hatice','mektup','bakkal','saatci','kahve','depo','muhtar','depo9','gece','kopru'];
    if(k.yol!==null) denetle(yazi(k.yol) && !k.kule &&
      (k.semt?/^[a-z_]{2,24}$/.test(k.yol):k.ebediye?Object.hasOwn(EB_YER,k.yol):[...sokak,'durak'].includes(k.yol)));
    for(const yer of Object.values(k.atlas)) denetle(nesne(yer) && (yer.not==null||yazi(yer.not)));
    for(const m of Object.values(k.mesajlar.posta)) {
      denetle(nesne(m) && gun(m.gun) && sayi(m.dk) && sayi(m.son) &&
        ['bekliyor','gecikti','erken','ret','gec','cevapsiz','kapali'].includes(m.durum));
    }
    for(const m of Object.values(k.mesajlar.aramalar))
      denetle(nesne(m) && yazi(m.kim) && yazi(m.sonuc));
    const b=k.baglar;
    denetle(liste(b.suskun,yazi));
    for(const [kim,g] of Object.entries(b.notlar))
      denetle(['elif','nuri','hatice','kadir','muhtar','recep'].includes(kim) && gun(g));
    for(const h of Object.values(b.haber)) {
      denetle(nesne(h) && yazi(h.metin) && sayi(h.bekle) && h.bekle>0 && nesne(h.alan) &&
        liste(h.sira,r=>nesne(r) && yazi(r.kim) && sayi(r.an)));
      for(const r of Object.values(h.alan))
        denetle(nesne(r) && sayi(r.an) && (r.kaynak==null||yazi(r.kaynak)));
    }
    for(const anilar of Object.values(k.dil.is))
      denetle(liste(anilar,x=>nesne(x) && gun(x.gun) && yazi(x.tur)));
    denetle(Object.values(k.dil.soz).every(sayi));
    const d=k.daire;
    if(k.randevu!=null) denetle(gun(k.randevu.gun) && yazi(k.randevu.yol));
    if(d.geri!=null) denetle(gun(d.geri.gun) && yazi(d.geri.kim));
    if(d.senet!=null) denetle(gun(d.senet.gun) && sayi(d.senet.m) && d.senet.m>0);
    for(const dosya of Object.values(k.idare.dosyalar))
      denetle(nesne(dosya) && liste(dosya.kalem,x=>nesne(x) && sayi(x.bedel) && sayi(x.dk)));
    denetle(liste(k.idare.kuponlar,x=>nesne(x) && gun(x.gun) && tam(x.secim) && tam(x.damga) &&
      sayi(x.bedel) && sayi(x.dk) && sayi(x.kasa) && (x.odul==null||sayi(x.odul))));
    denetle(Object.values(k.takvim.baris).every(sayi) &&
      liste(k.takvim.fallar,x=>nesne(x) && yazi(x.gun) && yazi(x.metin) && sayi(x.bedel)));
    for(const [kent,v] of Object.entries(k.gunDefteri)) {
      denetle(['akrep','ebediye'].includes(kent));
      tamamla(v,{zarflar:[],kayit:[]});
      denetle(liste(v.zarflar,z=>nesne(z) && sayi(z.h) && yazi(z.tarih) && gun(z.gun)) &&
        liste(v.kayit,x=>nesne(x) && yazi(x.is) && sayi(x.h) && gun(x.gun)));
      if(v.grup!=null) denetle(gun(v.grup.paylar) && gun(v.grup.sira));
      if(v.bina!=null) denetle(gun(v.bina.gun) && yazi(v.bina.soz) &&
        v.kayit.some(x=>x.is.startsWith('Dönüşüm')));
    }
    denetle(liste(k.arkaDefter.iyilik,tam) && liste(k.arkaDefter.is,yazi) &&
      liste(k.geceDefteri.satir,x=>nesne(x) && gun(x.gun) && sayi(x.h) && sayi(x.dk) && yazi(x.baslik)));
    const c=k.conk, sayfa=i=>tam(i) && i>=0 && i<c.bulunan.length;
    denetle(liste(c.bulunan,x=>nesne(x) && gun(x.gun) && yazi(x.anahtar)) &&
      liste(c.okunan,sayfa) && (c.secili==null||sayfa(c.secili)));
    for(const [id,v] of Object.entries(k.edebiyat)) {
      denetle(['sehrazat','rasit','kihano','sadik','palto','katip','gurkan','bihruz','kazan','perde'].includes(id));
      tamamla(v,{guven:0,ani:[],sozler:{}});
      denetle(sayi(v.omur) && v.omur>=0 && sayi(v.an) && liste(v.ani,yazi) &&
        Object.values(v.sozler).every(sayi) && (v.karar==null||[0,1,2].includes(v.karar)));
    }
  }
  // TarikLab'dan uyarlanan ekler. Eski kayıtta hiç yoklar, o zaman dokunma. Başlık ekranı o dosyalardan
  // önce okur, bu yüzden adlar burada ayrıca yazılı. test/ilham.py ikisini karşılaştırır.
  const EK_AD={liste:'deniz alacak kedi gece mum islik'.split(' '),
    kat:'legen canak sigara hayalet ruj sayac kova pano kacak kedi mendil yabanci'.split(' '),
    manset:'kilit kasa olum cep comert imece bilek kirik tura dik kapi kira sapka liste merdiven zam hafta sakin hava'.split(' '), ilan:14, semt:'rakkas zemberek kumsaati yelkovan'.split(' ')};
  function ekAlanlar(k) {
    const sinir=(v,n)=>tam(v) && v>=0 && v<=n;
    if(k.liste!=null) denetle(nesne(k.liste) && liste(k.liste.sec,id=>EK_AD.liste.includes(id)) && k.liste.sec.length<=3 &&
      nesne(k.liste.adim) && Object.values(k.liste.adim).every(n=>sinir(n,3)) && typeof k.liste.son==='string' && sinir(k.liste.gun,P1.gun));
    if(k.mahir!=null) denetle(nesne(k.mahir) && nesne(k.mahir.bitti) && ['imza','geri','sus','hayir'].every(a=>sinir(k.mahir[a],3)) &&
      (k.mahir.acik==null || nesne(k.mahir.acik) && ['elif','nuri'].includes(k.mahir.acik.tur) && gun(k.mahir.acik.gun) && (k.mahir.acik.m==null||sayi(k.mahir.acik.m))));
    if(k.katlar!=null) denetle(nesne(k.katlar) && liste(k.katlar.gorulen,id=>EK_AD.kat.includes(id)) && ['ariza','tur','son','corba'].every(a=>sinir(k.katlar[a],99)));
    if(k.gazete!=null) denetle(nesne(k.gazete) && (k.gazete.eski==null||nesne(k.gazete.eski)) && liste(k.gazete.sayilar,s=>nesne(s) && gun(s.gun) && EK_AD.manset.includes(s.m) &&
      (s.iki==null||EK_AD.manset.includes(s.iki)) && nesne(s.f) && sayi(s.erzak) && sayi(s.kopru) && liste(s.ilan,i=>sinir(i,EK_AD.ilan-1))));
    if(k.kol!=null) denetle(nesne(k.kol));
    if(k.kart!=null) denetle(yazi(k.kart));
    if(k.donus!=null) denetle(sinir(k.donus,9));
    if(k.gelisim!=null) {
      const g=k.gelisim, ev=['soba','kilit','radyo','yatak'], taraf=['oda','sendika','idare'];
      denetle(nesne(g));
      tamamla(g,{xp:{kol:0,el:0,dil:0,ayak:0},ev:{},taraf:{uye:null,gun:0,eski:[],kapi:null},rehin:null,son:{paket:0,cal:0},hediye:[],yol:{gun:0,n:0},soba:0});
      denetle(Object.values(g.xp).every(v=>sinir(v,999)) && Object.entries(g.ev).every(([ad,v])=>ev.includes(ad) && gun(v)) &&
        (g.taraf.uye==null||taraf.includes(g.taraf.uye)) && (g.taraf.kapi==null||taraf.includes(g.taraf.kapi)) && liste(g.taraf.eski,t=>taraf.includes(t)) &&
        sinir(g.taraf.gun,P1.gun) && liste(g.hediye,yazi) && sayi(g.son.paket) && sayi(g.son.cal) && sinir(g.yol.n,99) && sinir(g.soba,9) &&
        (g.rehin==null || nesne(g.rehin) && ev.includes(g.rehin.id) && sayi(g.rehin.m) && g.rehin.m>0 && gun(g.rehin.gun)));
    }
    if(k.semt!=null) denetle(EK_AD.semt.includes(k.semt) && !k.ebediye && !k.kule);
    if(k.semtler!=null) {
      const s=k.semtler, tutar=(v,uygun)=>nesne(v) && Object.values(v).every(uygun);
      denetle(nesne(s));
      tamamla(s,{guven:{},adim:{},konusma:{},iz:[],olay:[],esya:[],gorulen:[],tanitim:[],gunluk:{},tezgah:{kez:0,puan:0}});
      denetle(tutar(s.guven,v=>tam(v) && v>=-3 && v<=8) && tutar(s.adim,v=>sinir(v,40)) && tutar(s.konusma,gun) && tutar(s.gunluk,gun) &&
        ['iz','olay','esya','gorulen','tanitim'].every(ad=>liste(s[ad],yazi)) && sinir(s.tezgah.kez,99) && sinir(s.tezgah.puan,100) && (s.kutu==null||gun(s.kutu)));
      for(const ad of ['hat','hal','katip']) if(s[ad]!=null) {
        const is=s[ad];
        denetle(nesne(is) && sinir(is.kez,P1.gun) && sinir(is.puan,100) &&
          (is.acik==null || gun(is.acik) && is.acik<=k.gun));
      }
      if(s.bugun!=null) denetle(nesne(s.bugun) && gun(s.bugun.gun) && EK_AD.semt.includes(s.bugun.semt) && (s.bugun.id==null||yazi(s.bugun.id)) && sayi(s.bugun.x) && sayi(s.bugun.y));
    }
  }
  function eskiAlanlar(k) {
    tamamla(k,{tanisma:{},hikaye:{},ogrenilen:{},izler:{},sokak:[],komsular:[],
      buHafta:[],buAy:[],vardiyalar:[],tanidik:[]});
    for(const ad of ['buHafta','buAy','vardiyalar','tanidik']) denetle(liste(k[ad],yazi));
    denetle(liste(k.komsular,x=>nesne(x) && yazi(x.ad)) && liste(k.sokak,x=>nesne(x) &&
      ['muhtac','vadeci'].includes(x.durum) && sayi(x.x) && sayi(x.y) && sayi(x.saat) &&
      liste(x.hedef,p=>liste(p,sayi) && p.length===2) && (x.durum!=='muhtac'||liste(x.olay,yazi))));
    if(k.ajanda) {
      denetle(nesne(k.ajanda.bitti));
      for(const ad of ['buyuk','kucuk']) {
        const id=k.ajanda[ad];
        if(id!=null) denetle(OLAYLAR.some(o=>o.id===id));
      }
    }
    if(k.kule) {
      const b=k.kule.belgeler;
      denetle(b.every(id=>['makbuz','zil','liste'].includes(id)) && b.length===new Set(b).size &&
        (k.kule.kat<2||b.length===3));
    }
    if(k.ebediye) denetle(['dikkat','durdurma','kasa','getiri'].every(a=>sayi(k.ebediye[a])) &&
      typeof k.ebediye.is==='boolean');
    if(k.is) {
      const s=k.is;
      denetle(gun(s.n) && tam(s.bitti) && sayi(s.sn) && s.sn>0 && sayi(s.dk) && s.dk>0 &&
        (s.carpan==null||sayi(s.carpan)) && (s.iz==null||nesne(s.iz)));
    }
    if(k.elifSaat!=null) denetle(sayi(k.elifSaat));
    denetle(Object.values(k.ist.har).every(sayi));
    for(const b of k.borclar) {
      b.ana??=DENGE.LOAN;
      denetle(sayi(b.ana));
    }
    k.kiraSeri??=k.kiraKacan;
    k.kiraBorc??=k.kiraKacan*DENGE.RENT*k.fiyat;
    denetle(sayi(k.kiraBorc) && sayi(k.kiraSeri));
  }
  function oku() {
    sorun='';
    let veri;
    try {veri=localStorage.getItem(KEY) ?? localStorage.getItem(bilet());}
    catch {hata(); return null;}
    if(veri===null) return null;
    try {
      const k=JSON.parse(veri,(ad,v)=>{
        denetle(ad!=='__proto__' && ad!=='constructor' && ad!=='prototype');
        if(typeof v==='number') denetle(sayi(v));
        return v;
      });
      denetle(nesne(k) && (k.surum==null || gun(k.surum)));
      if(!k || k.surum>ONERI_KAYIT.surum || !Number.isInteger(k.gun) ||
         k.gun<1 || k.gun>P1.gun || !Number.isFinite(k.t) || k.t<=0 || k.neden ||
         (k.bitti && !k.dokum && !k.bilet)) throw Error();
      for(const ad of ['tanisma','hikaye','ogrenilen','ajanda','izler','ist','elifPlan','ebediye','kule','is','konum'])
        if(k[ad]!=null && !nesne(k[ad])) throw Error();
      if(k.hikaye && Object.values(k.hikaye).some(v=>!Array.isArray(v) || v.length>4 ||
         v.some(c=>!['evet','hayir'].includes(c)))) throw Error();
      if(k.elifPlan && !Array.isArray(k.elifPlan.odendi)) throw Error();
      if(k.risk && !['kumar','recep','vadeci','cep','vurgun'].includes(k.risk)) throw Error();
      if(k.bilet && (!k.ebediye?.yol || k.kule || !k.bitti)) throw Error();
      if(k.kule?.son || (k.ebediye?.yol && !['izin','sahte','nobet'].includes(k.ebediye.yol))) throw Error();
      const taban=yeniOyun('İsimsiz Kurye');
      tamamla(k,taban);
      if(typeof k.ad!=='string' || !Number.isFinite(k.dk) || !Number.isFinite(k.yasanan) ||
         !Array.isArray(k.borclar) || !k.borclar.every(b=>Number.isFinite(b?.m) && Number.isInteger(b.gun)) ||
         !Number.isFinite(k.hiz) || k.hiz<=0 || !Number.isFinite(k.fiyat) || k.fiyat<=0) throw Error();
      if(k.ajanda) {
        k.ajanda.bitti ??= {};
        if(!k.buAy) k.buAy=[...new Set([...(k.buHafta||[]),k.ajanda.buyuk,k.ajanda.kucuk].filter(Boolean))];
      }
      if(k.ebediye) {
        if(!Number.isInteger(k.ebediye.gun) || k.ebediye.gun<1 || k.ebediye.gun>ONERI_EBEDIYE.gun) throw Error();
        if(k.ebediye.haberler!=null && !Array.isArray(k.ebediye.haberler)) throw Error();
        k.ebediye.dikkat ??= 0; k.ebediye.durdurma ??= 0;
        k.ebediye.kasa ??= 0; k.ebediye.getiri ??= 0; k.ebediye.is ??= false;
      }
      if(k.kule && (!k.ebediye?.yol || ![0,1,2,3].includes(k.kule.kat) || !Array.isArray(k.kule.belgeler))) throw Error();
      if(k.is && (!['mesai','yevmiye','ek'].includes(k.is.tur) || !Number.isFinite(k.is.son) ||
         ![k.is.elde,k.is.kalan].every(d=>Array.isArray(d) && d.every(i=>ADRES.includes(i))))) throw Error();
      if(k.konum && ![k.konum.x,k.konum.y].every(Number.isFinite)) throw Error();
      eskiAlanlar(k);
      yeniAlanlar(k);
      ekAlanlar(k);
      k.surum=ONERI_KAYIT.surum;
      return k;
    } catch {
      sorun='Kayıt açılamadı. Dosya bozuk veya daha yeni bir sürüme ait. Eski kayıt duruyor.';
      return null;
    }
  }
  function yaz(k,gecis=false) {
    if(!izin() || !G || G.neden || G.t<=0 || k.t<=0) return;
    try {
      localStorage.setItem(gecis?bilet():KEY,JSON.stringify(k));
      localStorage.removeItem(gecis?KEY:bilet());
      saat=etiket(); bekliyor=false;
    } catch { hata(); }
  }
  function kopya() {
    // Sokakta süren bir yardım çağrısı veya tahsilat, yüklenince kaybolmasın.
    const sokak=(G.semt?Semt.halk():halk).filter(k=>k.durum==='muhtac'||k.durum==='vadeci')
      .map(({sh,...k})=>{
        // Resume the waiting time at the save instant, without aging the live objects twice.
        if(G.semt && k.durum==='muhtac' && Semt.akrepte) k.saat-=(G.yasanan-Semt.akrepte.an)/60;
        return k;
      });
    return {...G,sokak,surum:ONERI_KAYIT.surum,konum:{...oy},mesgul:false,durum:null,
      depoIcinde:false, risk:undefined,bilet:undefined, gost:G.t};
  }
  function al() {
    if(!G || G.neden || G.bitti && !G.dokum) return;
    yaz(kopya());
    Miras.denetle();
  }
  function gecit() {
    const k=kopya();
    k.bilet=true;
    yaz(k,true);
  }
  function dene(zorla=false) {
    if(!G || G.bitti || mod!=='oyun') return;
    if(zorla) bekliyor=true;
    if((bekliyor || saat!==etiket()) && guvenli()) al();
  }
  function yukle(k) {
    bekliyor=false;
    saat=etiket();
    if(k?.konum) {Object.assign(oy,k.konum); kamera(1);}
    if(k && !k.ebediye) {
      for(const kisi of k.sokak||[]) {
        if(kisi.durum==='muhtac' || kisi.durum==='vadeci' && !G.taksit) halk.push(new Kisi(kisi));
      }
      if(G.vadeciSokak && !halk.some(i=>i.sp==='vadeci')) G.vadeciSokak=false;
    }
    if(k?.is) {
      k.mesgul=false;
      void isYurut(k.is.tur,k.is.gec,k.is);
    }
  }
  // Riski almadan önce ayrı kopyada en kötü sonuç kesinleşir. Canlı
  // hesabı değiştirmeyiz. Oyun tamamlanırsa bu makbuz sonuçla değiştirilir.
  function risk(tur,bahis=0,kisi=null) {
    const k=kopya();
    k.risk=tur;
    k.ist={...k.ist,har:{...k.ist.har}};
    let tutar=0,ad='Ceza';
    if(tur==='kumar') k.ist.kumarNet-=DENGE.BET; // Bahis çoktan kasada.
    if(tur==='vurgun' || tur==='cep') {
      const depo=tur==='vurgun';
      k.aranma+=depo?DENGE.HEAT_HEIST_CAUGHT:DENGE.HEAT_CAUGHT;
      tutar=clamp(k.t-.5,0,depo?DENGE.HEIST_FINE:DENGE.PICK_FINE);
      if(kisi) k.komsular=[...(k.komsular||[]),{ad:kisi.ad,k:kisi.k,spec:kisi.spec,sonuc:'caldi',gun:k.gun}];
    }
    if(tur==='recep' || tur==='vadeci') {
      ad='Bilek kapışması';
      tutar=bahis;
      k.ist.kayK++;
      if(tur==='vadeci') {
        k.taksit=true;
        k.baba=Math.max(0,k.baba-bahis)*(1+DENGE.MISS_INTEREST);
      }
    }
    if(tutar) {
      k.gost=k.t-=tutar;
      k.ist.har[ad]=(k.ist.har[ad]||0)+tutar;
      k.gunGid+=tutar;
      k.sonOdeme={tur:ad,dk:k.yasanan};
    }
    yaz(k);
  }
  async function borcluDon() {
    const tur=G.risk;
    delete G.risk;
    G.akar=true;
    bildir('Masadan kalkan kaybeder.','kotu');
    if(tur==='vurgun') await nezaret();
    else al();
    G.mesgul=false;
  }
  function baslik(k) {
    const b=$('kuleDon');
    b.hidden=!k?.bilet;
    if(k?.bilet) $('devam').hidden=true;
    if(typeof Sekme!=='undefined') Sekme.uyar();
  }
  function kur() {
    if(SADE) return;
    $('kuleDon').onclick=()=>{const k=oku(); if(k?.bilet) oyunuAc(k);};
    $('birak').onclick=()=>{dene(true);baslikAc();};
    $('durak').lastElementChild.textContent='Her saat, sokaktayken kaydedilir. Masadan kalkan kaybeder.';
    document.addEventListener('visibilitychange',()=>{if(document.hidden) dene(true);});
    addEventListener('pagehide',()=>dene(true));
  }
  return {EK_AD,oku,sil,al,dene,yukle,risk,borcluDon,gecit,baslik,kur,izin,get okumaHatasi(){return sorun;}};
})();
