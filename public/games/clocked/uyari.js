'use strict';

// Altı saat eşiği iş sırasında da görülür. Ölümden sonra uyarı üretmeyiz.
// İmece ya da ödeme tehlikeyi kaldırırsa yeni bir uyarı gerekir.
const ONERI_UYARI={esik:6, son:1};
const Uyari=(()=>{
  if(SADE) return;
  const kutu=document.createElement('span');
  kutu.id='canUyarisi';
  kutu.setAttribute('role','alert');
  kutu.hidden=true;
  $('hud').append(kutu);
  let eski;
  function guncelle() {
    if(!G || G.bitti || G.t<=0) return;
    const red=G.t<=ONERI_UYARI.son;
    const seviye=red?2:G.t<=ONERI_UYARI.esik?1:0;
    if(eski===G && seviye===(G.uyari?.seviye||0)) return;
    eski=G;
    kutu.hidden=!seviye;
    if(!seviye) {G.uyari=null;return;}
    kutu.textContent=red?'Son saat · Sıfırda ölürsün':'Altı saat sınırı · Saati kolla';
    kutu.classList.toggle('sonSaat',red);
    G.uyari={seviye,gun:G.gun,an:G.yasanan,t:G.t};
  }
  return {guncelle};
})();
