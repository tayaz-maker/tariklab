'use strict';

const ONERI_KATIP = {
  sure:1.1, son:.76, adet:10,
  evrak:[['KİRA','#ffff98'],['İZİN','#80edff'],['BORÇ','#ff8ab6'],['DEVİR','#b4ff9a'],['İADE','#dab4ff']],
  prim:2.5, ilan:3, itiraz:2, ihbar:.75
};

// Each file has two chances. The stamps travel in the same order on the second circuit.
// Drawing without replacement limits the number of files a player can stamp blindly.
const Katip = SADE ? undefined : Meslek.ekle(Meslek.vardiya({
  id:'katip', semt:'yelkovan', kim:'lutfi', ad:'Kâtip',
  ipucu:'Yazılar aynıysa mühürle', dugme:'Mühürle', olum:'İdare’de evrak başında',
  anlat:'Solda dilekçe, sağda değişen mühür. İkisinde aynı söz varsa bir kez bas. Erken yakalarsan primin artar. Kaçırdığın mühür bir daha gelir, sonra sıra dolar.',
  adet:ONERI_KATIP.adet,
  yeni(i,liste) {
    const a = ONERI_KATIP, konum = [0,0,0,1,1,1,2,2,2,2], evrak = a.evrak.slice();
    for (const once of liste) konum.splice(konum.indexOf(once.ilk),1);
    const sira = Array.from({length:3}, () => evrak.splice(ri(0,evrak.length-1),1)[0]);
    return {ilk:pick(konum), sira, sure:lerp(a.sure,a.son,i/(a.adet-1))};
  },
  kontrol(m,bas) {
    const an = m.t/m.sure;
    if (an >= 6) return [0,'SIRA DOLDU'];
    if (!bas) return;
    if (Math.floor(an)%3 !== m.ilk) return [0,'YANLIŞ MÜHÜR'];
    if (an >= 3) return [.45,'SON ANDA'];
    return an-m.ilk <= .45 ? [1,'JET ONAY'] : [.7,'ONAYLANDI'];
  },
  ciz(m,{p,yaz,w,t}) {
    const an = Math.min(5.999,t/m.sure), dilim = Math.floor(an), [belge,renk] = m.sira[m.ilk], [muhur,murekkep] = m.sira[dilim%3];
    const sol = w>>2, sag = w-sol, koyu = '#180f30', kagit = '#ffe7c1';
    const orta = (s,x,y,r,k=1) => yaz(s,x-(ptextW(s,k)>>1),y,r,k);
    // The printed names are always readable without relying on colour.
    p(sol-31,22,65,44,'#a96a67'); p(sol-34,20,65,44,kagit); p(sol-30,23,12,3,'#bc6f57');
    orta('DİLEKÇE',sol+5,24,koyu); p(sol-28,31,54,1,'#b86657');
    p(sol-28,34,54,20,renk); orta(belge,sol,40,koyu,2);
    for (let j=0;j<2;j++) p(sol-26,57+j*3,44-j*16,1,'#a17569');
    if (m.sonuc && t < 6*m.sure) {
      const damga = m.puan ? '#20653f' : '#ae1f3f';
      p(sol+21,20,13,12,damga);
      for (let j=0;j<7;j++) {
        if (m.puan) p(sol+23+j,27-Math.abs(j-2),2,2,kagit);
        else {
          p(sol+23+j,22+j,2,2,kagit);
          p(sol+23+j,28-j,2,2,kagit);
        }
      }
    }
    const x = w>>1;
    for (let j=-4;j<=4;j++) p(x+2-Math.abs(j),44+j,2,1,'#eee2ff');
    p(x-6,44,9,1,'#eee2ff');
    p(sag-17,18,34,9,'#704466'); p(sag-10,27,20,5,'#504264');
    orta('MÜHÜR',sag,21,'#fff7c4');
    p(sag-34,32,68,26,murekkep); p(sag-32,34,64,22,koyu);
    orta(muhur,sag,40,murekkep,2);
    p(sag-31,61,62,4,'#433755'); p(sag-31,61,62*(1-an+dilim),4,murekkep);
    yaz('SIRA',9,73,'#d9c5eb');
    const dx = (w-40)/6;
    for (let i=0;i<6;i++) {
      const r = i===dilim ? '#fff8da' : i<dilim ? '#e4476b' : '#59496b', xx = Math.round(30+dx*i);
      p(xx,72,dx-3,9,r); p(xx+2,74,dx-7,5,koyu);
      p(xx+4,76,(dx-11)*clamp(an-i,0,1),1,r);
    }
  }
}));

if (!SADE) {
  const a = ONERI_KATIP;
  const teminat = () => Semt.durum().gunluk.sigorta === G.gun-1 && G.yorgun && !Semt.bir('tazmin');
  Object.assign(Semt.hizmet,{
    idare:Meslek.kapi(Katip),
    hastane:{
      sc:() => [
        {id:'ye', t:'Yemekhanede karnını doyur', h:enf(DENGE.FOOD), kapali:G.yedi?'bugün yedin':0},
        ...(teminat() ? [{id:'tazmin', t:'Sigortanla dinlen', alt:'bugünün yorgunluğu geçer'}] : []),
        {id:'sigorta', t:'Yarın için yorgunluk sigortası', h:enf(a.prim), alt:'yorgun uyanırsan buraya uğra',
          kapali:Semt.bir('sigorta')?'yarın sigortalısın':teminat()?'önce bugünkü hakkını kullan':G.gun>=P1.gun?'son gün':0}
      ],
      yap(id) {
        if (id==='ye') {
          ver(enf(DENGE.FOOD),'Yemek'); G.yedi=true;
          return 'Pilavın üstündeki nohutları saydıysan boşları mutfağa alayım. Aşçı da saymıştı.';
        }
        if (id==='tazmin' && teminat()) {
          Semt.birYap(id); G.yorgun=false;
          return 'Önlük giyip sedyede biraz kestirdin. Kalkınca sen de hasta çağırmaya başladın. Yorgunluk geçti.';
        }
        if (id!=='sigorta' || teminat() || Semt.bir(id) || G.gun>=P1.gun) return 'Poliçenin arkasına bak, tarihi yazdım.';
        ver(enf(a.prim),'Sigorta'); Semt.birYap(id);
        return 'Yarın yorgun kalkarsan işe gitmeden buraya uğra. Şu yastığa adını işliyorum.';
      }
    },
    gazete:{
      sc:() => [{id:'ilan', t:'Aşevi için ilan ver', h:enf(a.ilan), alt:'+1 itibar',
        kapali:Semt.bir('ilan')?'bugünkü sayıya girdin':G.itibar>=DENGE.REP_CAP?'itibarın tam':0}],
      yap() {
        ver(enf(a.ilan),'İlan'); Semt.birYap('ilan'); G.itibar=Math.min(DENGE.REP_CAP,G.itibar+1);
        return 'Aşevinin adresini iri dizdik. Adın küçücük kaldı. Gazeteyi alan gene önce onu gösteriyor.';
      }
    },
    arzuhalci:{
      sc:() => [{id:'itiraz', t:'Aranmaya itiraz dilekçesi', h:enf(a.itiraz), alt:'aranma −1',
        kapali:Semt.bir('itiraz')?'itirazın kayda geçti':G.aranma<=0?'şimdilik aranmıyorsun':0}],
      yap() {
        ver(enf(a.itiraz),'Dilekçe'); Semt.birYap('itiraz'); G.aranma=Math.max(0,G.aranma-1);
        return 'Sana benzeyen birini sordular. Ben de “Vaktiyle benziyordu, bu aralar çöktü” dedim. Bir dosya kapandı.';
      }
    },
    karakol:{
      sc:() => [{id:'ihbar', t:'Kaçak saatçiyi ihbar et', alt:'−1 itibar · +'+fmt(a.ihbar),
        kapali:Semt.bir('ihbar')?'bugün ödül aldın':G.itibar<1?'sözüne güvenen yok':0}],
      yap() {
        if (Semt.bir('ihbar') || G.itibar<1) return 'Senin ağzından çıkan sözü başkası da doğrulasın hele.';
        Semt.birYap('ihbar'); G.itibar--; al(a.ihbar);
        return 'İhbar gizli. İkramiye töreni meydanda. Komşulara el sallasana.';
      }
    },
    kulup:{
      sc:() => [{id:'buz', t:'Buzlu vişne iç', h:enf(EK.DRINK), alt:'bugün nefesin iki kat dayanır',
        kapali:G.icecek?'ferahladın':0}],
      yap() {
        ver(enf(EK.DRINK),'Ufak tefek'); G.icecek=true;
        return 'Vişne çekirdeği çıkarsa bana getir. Saksıya dikerim, seneye içecek masrafım azalır.';
      }
    }
  });
}
