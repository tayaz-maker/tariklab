'use strict';

// Bu pencere oyun döngüsü, çizim ve metin yazıcısı çalışmasa da açılır.
// Hata anında bellekteki yarım işlem son sağlam kaydın üstüne yazılmaz.
const SADE = new URLSearchParams(location.search).get('sade') === '1';
// Dosyalar inerken ekran boyutu değişir ya da tuşa basılırsa oyun daha
// kurulmamış olur. Telefonda adres çubuğunun kayması yeter. Bu olaylar yükleme
// bitene kadar bekletilir, sonunda boyut bir kez yeniden hesaplanır.
{
  const erken=['resize','keydown','keyup','pointerdown','pointermove','pointerup','pointercancel','click','visibilitychange','blur'];
  const tut=e=>e.stopImmediatePropagation();
  for(const ad of erken) addEventListener(ad,tut,true);
  // Belge üzerinde ilk sırada: “Son kayda dön” kendi tıklamasını yaparken engel kalkmış olmalı.
  document.addEventListener('DOMContentLoaded',()=>{
    for(const ad of erken) removeEventListener(ad,tut,true);
    dispatchEvent(new Event('resize'));
  },{once:true});
}
const Kurtar = (() => {
  let durdu=false;
  if(SADE) return {};

  const anahtar='clocked-son-kayda-don';
  // Tarayıcı eklentisinin, reddedilen iznin ya da boyut gözlemcisinin gürültüsü oyunu durdurmaz.
  function onemsiz(e) {
    const n=e?.reason;
    if(n && ['AbortError','NotAllowedError'].includes(n.name)) return true;
    return /ResizeObserver/.test(e?.message||'') || /^(chrome|moz|safari-web|webkit-masked-url)[\w-]*:/.test(e?.filename||'');
  }
  function dur(e) {
    if(durdu || onemsiz(e)) return;
    durdu=true;
    let devam=false;
    try {
      durak=true;
      devam=!!kayitOku() && !G?.neden && !G?.aySonu && !G?.kule?.son;
      Ses.yagmur(0);
    } catch { /* Açılış sırasında oyun henüz kurulmamış olabilir. */ }
    const d=document.createElement('dialog');
    d.id='saatTakildi';
    d.className='kayitPenceresi';
    d.setAttribute('aria-labelledby','hataBaslik');
    d.innerHTML='<h2 id="hataBaslik">Saat takıldı</h2><p></p><div><button type="button" class="dugme" autofocus></button></div>';
    d.querySelector('p').textContent=devam?
      'Son sağlam kaydın duruyor. O andan sonraki işlemler geri alınacak.':
      'Dönülecek açık hesap yok. Ana ekranı yeniden açabilirsin.';
    const dugme=d.querySelector('button');
    dugme.id='saatiKur';
    dugme.textContent=devam?'Son kayda dön':'Ana ekrana dön';
    dugme.onclick=()=>{
      try {if(devam) sessionStorage.setItem(anahtar,'1');} catch { /* Başlıktan devam edilebilir. */ }
      location.reload();
    };
    d.oncancel=e=>e.preventDefault();
    d.addEventListener('keydown',e=>e.stopPropagation());
    document.body.append(d);
    d.showModal();
    dugme.focus();
  }
  function don() {
    try {
      if(!sessionStorage.getItem(anahtar)) return;
      sessionStorage.removeItem(anahtar);
    } catch {return;}
    const k=kayitOku();
    if(k && !durdu) $(k.bilet?'kuleDon':'devam').click();
  }
  addEventListener('error',dur);
  addEventListener('unhandledrejection',dur);
  return {don,dur,get durdu(){return durdu;}};
})();
