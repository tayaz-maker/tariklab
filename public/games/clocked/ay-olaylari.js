'use strict';

// İlk haftanın dağılımı aynı. Sonraki üç haftada var olan mekânlara
// ikinci hikâyeler gelir. Takvimde 21 açık gün, destede 21 büyük olay var.
const ONERI_AY_OLAYI={baslangic:8,secim:{},alt:-4,ust:6};
function ayOlayi(id,ad,yer,kim,haber,giris,secenekler,sahne) {
  const a=ONERI_AY_OLAYI;
  const liste=secenekler.map(([t,y,net=0,itibar=0,aranma=0],i)=>{
    const kod=id+'_'+i;
    if(net<a.alt || net>a.ust || O.secim[kod]) throw Error('Olay hesabı '+kod);
    O.secim[kod]=a.secim[kod]=[net,itibar,aranma];
    return secim(kod,t,y);
  });
  const kart=olay(id,ad,yer,kim,haber||ad+'.',giris,()=>liste.map(s=>({...s})),!!sahne);
  kart.sart=()=>G.gun>=a.baslangic && !G.ebediye;
  kart.sahne=sahne;
}
