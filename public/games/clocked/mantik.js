'use strict';

const ONERI_MANTIK={tekrar:5, saat:60, yayilma:12, ilk:8, defter:5};
// Açılış sözü ile ücret, belge, geçmiş mesaj ve oyun kuralları farklıdır.
// Ödenmiş bir borç eski fişten silinmez. Yeni tahsilat çağrısı ise yapılmaz.
const Mantik=(()=>{
  if(SADE) return;
  const a=ONERI_MANTIK;
  const tarih=()=>G.gun+(G.ebediye?.gun||0);
  const canli=id=>!!G && !G.baglar?.suskun?.includes(id) &&
    (!G.edebiyat?.[id] || !G.edebiyat[id].oldu && Edebi.kalan(id)>0);
  function uygun(kim,metin) {
    if(!canli(kim)) return false;
    const m=String(metin).toLocaleLowerCase('tr');
    if(G.evsiz && /eve (git|dön|gir|gidip|gel)|kiranı|kirayı (ver|öde)|evde bekliyor/.test(m)) return false;
    if(G.kiraTamam && /kiranı|kirayı öde/.test(m)) return false;
    if(!G.baba && /baba borcu|taksitini|babanızın bana|taksiti (öde|ver)/.test(m)) return false;
    if(!G.veresiye && kim==='nuri' && /borcun|veresiyeni|açık hesabın/.test(m)) return false;
    if(!G.baba && !G.veresiye && !G.kiraBorc && !G.borclar.length &&
       /borcun|borcu(nu)? (öde|ver|bekliyor)|taksit öde|tahsilat/.test(m)) return false;
    if(G.ebediye && /bakkala uğra|depoya git|eve dön/.test(m)) return false;
    return true;
  }
  function defter() {
    const d=G.dil??={tarih:0,soz:{},is:{},duydu:{},sayac:0};
    const gun=tarih();
    if(d.tarih!==gun) {
      d.tarih=gun;
      for(const [laf,an] of Object.entries(d.soz)) if(gun-an>=a.tekrar) delete d.soz[laf];
    }
    return d;
  }
  function hatirla(id,tur) {
    const d=defter(), kayit=d.is[id]??=[];
    if(kayit.at(-1)?.tur===tur && kayit.at(-1)?.gun===tarih()) return;
    kayit.push({tur,gun:tarih()});
    if(kayit.length>a.defter) kayit.shift();
  }
  function soz(s) {
    const d=defter();
    const metin=s.trim();
    if(Object.hasOwn(d.soz,metin)) return false;
    d.soz[metin]=tarih();
    return true;
  }
  const konusur=new Set(['amir','nuri','hatice','kadir','muhtar','kahveci','recep','elif']);
  function panel(kim,s,secenekler) {
    if(typeof kim!=='string'||!kim||!G||!s||G.kule||kim==='ben') return [kim,s];
    if(!canli(kim)) return ['ben','Cevap yok. Eski fişteki işlemler duruyor.'];
    const d=defter();
    if(!uygun(kim,s)) s=G.evsiz&&kim==='hatice'?'Anahtarı bırakmıştın. Kapıyı iki kez kilitlemişler.':'O satır kapanmış. Yeni hesap ayrı.';
    if(!konusur.has(kim) || G.ebediye || G.durum || secenekler.length<2 && kim!=='hatice' || s.includes('Hesap ·')) return [kim,s];
    // Rakamlı risk uyarıları ve süreler kaybolmasın. Kurumun kapanış saati sabit.
    if(/saatin bit|sabahı göreme|yetişmez|ölür|başka yer/i.test(s)) return [kim,s];
    const son=d.is[kim]?.at(-1);
    const normal=secenekler.some(q=>['mesai','y','b','t','x'].includes(q.id));
    if(normal && son && son.gun<tarih() && !son.anildi) {
      son.anildi=true;
      const an={selam:'Geçen selamını aldım.',borc:'Çizgiyi deftere atmıştık.',odedi:'Son ödemenin makbuzu bende.',kazik:'O hesabı hâlâ kapatmadık.'}[son.tur];
      if(an && (son.tur!=='borc'||(kim==='nuri'?G.veresiye:G.borclar.length)) && soz(an)) return [kim,an];
    }
    if(normal && !Panel.tur && !G.ebediye) {
      const duyum=Baglar.bilgi(kim).find(h=>h.kaynak && !d.duydu[h.id] &&
        (h.id.startsWith('olay_') || h.id.startsWith('ed_')) && uygun(kim,h.metin));
      if(duyum) {
        d.duydu[duyum.id]=true;
        const ad=KIM[duyum.kaynak]?.ad||ONERI_EDEBI.kisi[duyum.kaynak]?.[0]||'Komşu';
        const laf=ad+' anlattı. '+duyum.metin;
        if(soz(laf)) return [kim,laf];
      }
    }
    if(normal && !Panel.tur) hatirla(kim,'selam');
    if(soz(s)) return [kim,s];
    const say=++d.sayac;
    const hesap={nuri:G.veresiye?'Defterde '+fmt(G.veresiye):'Erzak '+fmt(enf(DENGE.FOOD)),
      amir:'Teslim '+G.ist.paket+' paket',kadir:'Açık kredi '+G.borclar.length,
      kahveci:'Çay '+fmt(4/60*G.fiyat),recep:masaYazisi(),muhtar:'İtibar '+G.itibar,
      elif:'Sabaha '+fmt(Math.max(0,(1800-G.dk)/60)),hatice:G.evsiz?'Kapı kilitli.':'Kira '+fmt(enf(DENGE.RENT))};
    return [kim,hesap[kim]+' · '+saatYaz(G.dk)+' · Fiş '+say];
  }
  function balon(k,s) {
    if(!s||k.durum==='olu'||k.saat<=0 || k.sp && !canli(k.sp)) return '';
    // Koordinatlı saha etiketi bir konuşmacı değildir. İsimli balonlarda söz takibi var.
    if(!k.ad && !k.sp && !k.durum) return s;
    if(soz(s)) return s;
    if(k.durum==='muhtac') return 'Kaldı '+fmt(k.saat)+'!';
    const an=k.ani?.sonuc;
    const dizi=an==='caldi'?['Cebimi diktim.','O kolu tanırım.','Düğmeyi boşuna takmamışım.','Bugün bozuk yok.','İki adım geride dur.']:
      an==='verdi'?['O gün el verdin.','Bir sabah daha gördüm.','Kahvede yerin hazır.','Unutmadım, kurye.','Sağ ol.']:
      ['Buyur.','Hayırdır?','Vakit dar.','Yol ver.','Sonra.'];
    // Susmak da konuşma sırasını kullanır. Yeni bir oyun zarı atılmaz.
    return dizi.find(soz)||'…';
  }
  function sonuc(o,s,once,cevap) {
    const fark=G.t-once.t, i=G.itibar-once.itibar, r=G.aranma-once.aranma;
    const imza=h=>h>0?'+':'−';
    const rakam=h=>imza(h)+String(+Math.abs(h).toFixed(2)).replace('.',',');
    const parca=[];
    if(Math.abs(fark)>1e-6) parca.push(imza(fark)+fmt(Math.abs(fark)));
    if(i) parca.push('itibar '+rakam(i));
    if(r) parca.push('aranma '+rakam(r));
    if(!parca.length) parca.push('saat, itibar ve aranma değişmedi');
    if(o.kim && o.kim!=='ben' && canli(o.kim)) {
      Baglar.gozle('olay_'+o.id,o.kim,o.ad+' · '+s.t+'.',a.yayilma);
      if(i) hatirla(o.kim,i<0?'kazik':'selam');
    }
    return cevap+'\nHesap · '+s.t+' · '+parca.join(', ')+'.';
  }
  function mesaj(id,k) {
    if(!canli(k)) return false;
    if((id==='teblig'||id==='vadeci') && !G.baba) return false;
    if(id==='karbon' && !G.veresiye) return false;
    return true;
  }
  return {uygun,canli,panel,hatirla,balon,sonuc,mesaj};
})();
