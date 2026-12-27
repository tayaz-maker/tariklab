'use strict';

// Yavaş çubuk, iki zamanlama oyununda da aynı oranda süre kazandırır.
// Titreşim kısa bir dokunuş kadar, milisaniye cinsinden.
const ONERI_AYAR = {hiz:.7, titresim:18};

const Ayar = (() => {
  const ilk={u:'KeyW',d:'KeyS',l:'KeyA',r:'KeyD',kos:'ShiftLeft',e:'KeyE',q:'KeyQ'};
  const deger={boy:1,sol:false,sarsma:false,parlama:false,titresim:false,kos:false,
    yavas:false,sert:true,tam:false,harita:true,serit:true,tempo:'normal',tuslar:{...ilk}};
  const anahtar='clocked-ayarlar';
  if(SADE) return {deger};
  const adlar={ArrowUp:'Yukarı',ArrowDown:'Aşağı',ArrowLeft:'Sol',ArrowRight:'Sağ',
    ShiftLeft:'Sol Shift',ShiftRight:'Sağ Shift',Space:'Boşluk',Enter:'Enter'};
  const sabit={...TUS};
  for(const kod of Object.values(ilk)) delete sabit[kod];
  const uygun=kod=>typeof kod==='string' && /^(Key[A-Z]|Shift(Left|Right))$/.test(kod) && !['KeyM','KeyP'].includes(kod);
  function ad(kod) {return adlar[kod] || kod.replace(/^Key/,'');}
  function etiket(k) {
    if(document.body.classList.contains('dokunmatik')) return k==='q'?'CEP':'E';
    return ad(deger.tuslar[k]).toLocaleUpperCase('tr');
  }
  function uygula() {
    const b=document.body;
    b.dataset.boy=deger.boy;
    b.classList.toggle('solEl',deger.sol);
    b.classList.toggle('sarsmaYok',deger.sarsma);
    b.classList.toggle('parlamaYok',deger.parlama);
    azHareket=hareketTercihi.matches || deger.parlama;
    for(const k in tus) tus[k]=false;
    for(const kod in TUS) delete TUS[kod];
    Object.assign(TUS,sabit);
    const t=deger.tuslar;
    for(const k in t) TUS[t[k]]=k;
    const tuslar=['u','l','d','r'].map(k=>ad(t[k])).join('');
    document.querySelector('.tuslar.klavye').textContent='Yürü '+tuslar+' ya da oklar · '+
      (deger.kos?'Yürü ':'Koş ')+ad(t.kos)+' · Konuş '+ad(t.e)+' · Cep yokla '+ad(t.q)+' · Telefon P · Kol saati K · Harita M · Duraklat Esc';
    document.querySelector('.tuslar.parmak').textContent='Yürümek için parmağını boş alanda sürükle. '+
      (deger.kos?'YÜRÜ':'KOŞ')+' ve E düğmeleri '+(deger.sol?'sol':'sağ')+' altta çıkar.';
    $('bK').textContent=deger.kos?'YÜRÜ':'KOŞ';
  }
  function sakla() {
    uygula();
    try { localStorage.setItem(anahtar,JSON.stringify(deger)); }
    catch { bildir('Ayarlar yalnız bu oturumda kaldı.'); }
  }
  function yaz(k,v) {
    if(k==='boy') { if(![1,2,3].includes(+v)) return; deger.boy=+v; }
    else if(k==='tempo') { if(!Object.hasOwn(Tempo.adlar,v)) return; deger.tempo=v; }
    else if(typeof deger[k]==='boolean') deger[k]=!!v;
    else return;
    sakla();
    if(k==='titresim') titret();
  }
  function ata(k,kod) {
    if(!Object.hasOwn(ilk,k) || !uygun(kod)) return 'M ve P dışında bir harf ya da Shift seç.';
    const eski=deger.tuslar[k], kullanan=Object.keys(ilk).find(a=>deger.tuslar[a]===kod);
    // Yer değiştir. Hiçbir eylem tuşsuz kalmasın.
    if(kullanan) deger.tuslar[kullanan]=eski;
    deger.tuslar[k]=kod;
    sakla();
    return '';
  }
  function sifirla() {deger.tuslar={...ilk};sakla();}
  function titret() {
    if(!deger.titresim || !navigator.vibrate) return;
    try { navigator.vibrate(ONERI_AYAR.titresim); } catch { /* Cihaz izin vermedi. */ }
  }
  function zaman(dt) {
    if(!deger.yavas) return dt;
    G.yavasKullandi=true;
    return dt*ONERI_AYAR.hiz;
  }
  const kok=document.documentElement;
  const gir=kok.requestFullscreen || kok.webkitRequestFullscreen;
  const cik=document.exitFullscreen || document.webkitExitFullscreen;
  const tamOlur=!!(gir && cik && (document.fullscreenEnabled ?? document.webkitFullscreenEnabled));
  const tamMi=()=>!!(document.fullscreenElement || document.webkitFullscreenElement);
  async function tamEkran() {
    if(!tamOlur) return 'Burada tam ekran kapalı.';
    const ac=!tamMi();
    try {
      await (ac?gir.call(kok):cik.call(document));
      yaz('tam',ac);
      return '';
    } catch {return 'Tarayıcı tam ekrana izin vermedi.';}
  }
  try {
    const veri=JSON.parse(localStorage.getItem(anahtar));
    if(veri && typeof veri==='object') {
      for(const k in deger) if(typeof deger[k]==='boolean'&&typeof veri[k]==='boolean') deger[k]=veri[k];
      if([1,2,3].includes(veri.boy)) deger.boy=veri.boy;
      if(['sakin','normal','hizli'].includes(veri.tempo)) deger.tempo=veri.tempo;
      const tuslar=Object.keys(ilk).map(k=>veri.tuslar?.[k]);
      if(tuslar.every(uygun) && new Set(tuslar).size===tuslar.length)
        for(const k in ilk) deger.tuslar[k]=veri.tuslar[k];
    }
  } catch { /* Her tercih yerel, varsayılanlarla oyna. */ }
  uygula();
  // Tarayıcı açılışta bir kullanıcı hareketi bekler.
  for(const id of ['basla','devam','kuleDon','yeni','kayitDegistir'])
    $(id)?.addEventListener('click',()=>{
      if(deger.tam && tamOlur && !tamMi()) tamEkran();
    },true);
  for(const olay of ['fullscreenchange','webkitfullscreenchange'])
    document.addEventListener(olay,()=>yaz('tam',tamMi()));
  hareketTercihi.addEventListener?.('change',uygula);
  document.addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch' && e.target.closest('button')) titret();
  },true);
  return {deger,yaz,ata,ad,sifirla,tamOlur,tamEkran,tamMi,titret,zaman,etiket};
})();
