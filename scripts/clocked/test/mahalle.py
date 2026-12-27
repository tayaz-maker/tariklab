"""Ek tarama. Söz desteleri, selam, gece, grev, vefat ve mevcut kayıt."""
from pathlib import Path
from playwright.sync_api import sync_playwright

KOK = Path(__file__).resolve().parent.parent
URL = (KOK / 'oyun/index.html').as_uri()
KUR = """async () => {
  elle=true;
  Ses.basla=()=>{};
  const bak=(x,ne)=>{if(!x) throw Error(ne);};
  const sonuc=[];
  async function ac(n=2) {
    await oyunuAc({...yeniOyun('Leyla'),gun:n,dk:480,t:60,gost:60});
  }
  async function yurut(sn) {
    for(let i=0;i<sn*60;++i){adim(1/60);await null;await null;await null;}
  }
  await ac();
  for (const [k,h] of Object.entries(SOZ_HAVUZLARI)) {
    const tum=new Set(h.map(()=>sozSec(h)));
    bak(tum.size===h.length && !tum.has(sozSec(h)),k);
  }
  sonuc.push('Söz desteleri tek tek tüketildi.');
  const eski={...yeniOyun('Eski'),gun:5};
  localStorage.setItem(KEY,JSON.stringify(eski));
  await oyunuAc(kayitOku());
  bak(G.ajanda.gun===5 && !G.ajanda.buyuk && G.ajanda.kucuk,'Eski kayıt');
  sonuc.push('Eski kayıt açıldı, cuma ajandası geçerli.');
  await ac();
  const k=halk[0],k2=halk.find(a=>a.ad!==k.ad);
  aniyiYaz(k,'verdi');aniyiYaz(k2,'caldi');
  G.gun++;G.ajanda=null;gunuAc();kaydet();
  const a=JSON.stringify(G.ajanda);
  await oyunuAc(kayitOku());
  bak(a===JSON.stringify(G.ajanda),'Ajanda değişti');
  const tanidik=halk.filter(k=>k.ani);
  bak(tanidik.length===2 && tanidik[0].x!==tanidik[1].x,'Tanıdıklar');
  for(const kisi of tanidik) {
    oy.x=kisi.x; oy.y=kisi.y; balon=[];
    komsuSelami(kisi);
    bak(kisi.ani.soyledi && balon.length===1,'Selam eksik');
    sonuc.push(kisi.ad+' · '+balon[0].e.textContent);
  }
  await ac();
  G.ajanda.buyuk='pazar'; kaydet(); await oyunuAc(kayitOku());
  bak(halk.filter(k=>k.pazar).length===4,'Pazar eksik');
  void isYap(olayBul('pazar').akis);
  await yurut(1.1);
  Panel.sec(Panel.sc.findIndex(s=>s.id==='sonra'));
  await yurut(1);
  bak(!G.ajanda.bitti.pazar && serbest(),'Pazara dönülemedi');
  G.dk=O.artik-.1;
  await yurut(.3);
  bak(!halk.some(k=>k.pazar),'Pazar kalkmadı');
  sonuc.push('Akşam pazarı ve kayıttaki müşteriler doğru.');
  await ac();
  G.ajanda.buyuk='sahte';G.dk=1199;
  const once=G.t;
  sonucUygula(sahteSaat,sahteSaat.secenekler()[0]);
  await yurut(2);
  bak(Math.abs(G.t-once-2+2/60)<.001 && !G.ajanda.sahte,'Akşam dört saat sönmedi');
  sonuc.push('Sahte saat akşam söndü. Net +2 sa.');
  await ac();
  G.ajanda.buyuk='grev';G.ajanda.bitti.grev='arka';
  void isYap(depo);await yurut(.25);
  bak(Panel.sc.find(s=>s.id==='mesai').kapali,'Grev mesaisi');
  Panel.sec(1);await yurut(31);
  bak(G.ist.kaz>DENGE.GIG_PAY*.4,'Kapı payı');
  sonuc.push('Grevde arka kapı yevmiyesi ödendi.');
  await ac();
  kaydet();G.t=.001;await yurut(14);
  bak(!kayitOku() && mod==='son' && G.neden && !$('sonAlt').hidden,'Ölüm kalıcı değil');
  sonuc.push('Ölümde kayıt silindi ve dekont basıldı.');
  return sonuc;
}"""
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=b.new_page()
    hata=[]
    pg.on('pageerror',lambda e:hata.append(str(e)))
    pg.goto(URL)
    print(*pg.evaluate(KUR),sep='\n')
    if hata:
        raise RuntimeError(hata)
    b.close()
