"""Yarım belge, kısmi borç, bozuk veri ve tam hafta sonu ölümünün önceliği."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer

URL=(Path(__file__).resolve().parents[1]/'oyun/index.html').as_uri()
DENE="""async ()=>{
  elle=true; Ses.basla=()=>{};
  const ac=async ek=>{
    const k={...yeniOyun('Gül'),gun:12,dk:1410,baba:3,t:45,gost:45,yardimBitti:true,...ek};
    void oyunuAc(k);
    for(let j=0;j<45;j++) await adimAt();
  };
  async function adimAt(){adim(1/60);await null;await null;await null;}
  const bak=(ok,ne)=>{if(!ok)throw Error(ne);};
  const denemeler=[{tanidik:{}},{hikaye:{nuri:Array(5).fill('evet')}},
    {ebediye:{gun:1,haberler:{}}},{bilet:true},{kule:{kat:1,son:'kac'}},{risk:'eski'}];
  for(const bozuk of denemeler){
    const ham=JSON.stringify({...yeniOyun('Gül'),...bozuk});
    localStorage.setItem(KEY,ham);
    baslikAc();
    bak(!kayitOku() && !$('kayitUyari').hidden && localStorage.getItem(KEY)===ham,'Bozuk kayıtta uyarı yok.');
  }
  kayitSil();
  await ac({ebediye:{gun:7,yol:'izin'},kule:{kat:1,belgeler:[]}});
  for(let i=0;i<200 && !$('panel').classList.contains('belge');i++) {
    if(Panel.coz) Panel.sec(0);
    await adimAt();
  }
  bak($('panel').classList.contains('belge'),'Belge açılmadı');
  duraklat(true);
  $('birak').click();
  bak(!$('panel').classList.contains('belge'),'Belge sonraki hayata sızdı.');
  await ac({});
  void isYap(vadeci);
  for(let i=0;i<600 && G.mesgul;i++) {
    if(Panel.coz) Panel.sec(Math.max(0,Panel.sc.findIndex(s=>s.id==='z')));
    await adimAt();
  }
  bak(G.baba===0 && G.ist.har['Baba borcu']===3,'Borçtan fazla tahsilat.');
  await ac({gun:21,dk:1450,evsiz:true,kiraTamam:true,t:4,gost:4});
  void isYap(ev);
  for(let i=0;i<3000 && (mod!=='son'||$('sonAlt').hidden);i++){
    if(Panel.coz){
      const idx=Panel.sc.findIndex(x=>x.id==='sokak');
      bak(idx>=0,'Yatak yok.');
      G.tohum=1;
      Panel.sec(idx);
    }
    await adimAt();
  }
  bak(G.bitti && G.neden && G.t===0 && !G.dokum && mod==='son' &&
    $('haftaya').hidden && !kayitOku() && Miras.oku().hayatlar.length===1,'Ölümün üstüne hafta dökümü basıldı.');
  return G.neden[0];
}"""

with sync_playwright() as p:
    br=p.chromium.launch()
    try:
        pg=br.new_page()
        sorun=[]
        pg.on('pageerror',lambda e:sorun.append(str(e)))
        pg.goto(URL)
        neden=pg.evaluate(DENE)
        assert not sorun,sorun
        print('GEÇTİ · 6 bozuk kayıt, yarım belge, kalan borç ve 21. gün kalıcı ölüm ·',neden)
    finally:
        br.close()
