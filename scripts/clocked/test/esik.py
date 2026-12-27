"""Ömür eşikleri ve ilk günün Defter hesabı. python3 test/esik.py [görüntü_dizini]

Tek sekmede ilk sabahtan ölüme. Saat ve gün test tarafından atanmaz.
Kredi ve taksit Dakkafon'dan, diğer seçimler oyun düğmelerinden gelir.
"""
import argparse
import asyncio
import base64
from pathlib import Path

from playwright.async_api import async_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer


KOK = Path(__file__).resolve().parents[1]
URL = (KOK / 'oyun/index.html').as_uri()
TOHUM = (KOK / 'test/denge.py').read_text().split('TOHUM = """')[1].split('"""')[0]
BOYLAR = [(320,568,2), (390,844,3), (844,390,3), (720,800,1), (1280,800,1)]

HAZIRLA = """async ()=>{
  elle=true;
  Ses.basla=()=>{};
  __tohum(1);
  POL={sira:[]};
  window.bak=(ok,s)=>{
    if(!ok) throw Error(s+' · '+saatYaz(G.dk)+' · '+G.t+' sa');
  };
  window.uyari=$('canUyarisi');
  window.hesabiAc=()=>{
    document.querySelector('[data-uygulama="hesap"]').click();
    bak(durak && Dakka.sayfa==='hesap','Hesap açılmadı');
  };
  window.islem=id=>{
    const b=document.querySelector('[data-islem="'+id+'"]');
    bak(b && !b.disabled,'İşlem kapalı '+id);
    b.click();
  };
  window.esigeGel=async seviye=>{
    const saat=seviye===1?ONERI_UYARI.esik:ONERI_UYARI.son;
    const once=G.t, an=G.yasanan;
    await ad(Math.floor((once-saat)*3600)-1);
    bak(G.t>saat && (G.uyari?.seviye||0)===seviye-1,'Erken uyarı');
    while(G.t>saat) await ad();
    bak(Math.abs((once-G.t)*60-(G.yasanan-an))<1e-5,'Saat akışı yanlış');
    const ilk=G.uyari?.seviye===seviye;
    await ad(6); ciz();
    bak(G.uyari?.seviye===seviye && G.uyari.t<=saat && !uyari.hidden,'Eşik görülmedi');
    bak(uyari.classList.contains('sonSaat')===(seviye===2),'Uyarı rengi');
    bak(uyari.textContent.includes(seviye===1?'Altı':'Sıfırda'),'Uyarı metni');
    return ilk;
  };
  await document.fonts.ready;
  $('basla').click();
  await ad(3); await cevap(); await ad(40); ciz();
  bak(!SADE && G.gun===1 && serbest() && G.akar && uyari.hidden,'İlk sabah');
}"""

OLC = """async seviye=>{
  document.body.classList.toggle('dokunmatik',innerWidth<900);
  await new Promise(r=>tarayiciKaresi(()=>tarayiciKaresi(r)));
  boyutla(); kamera(1); ciz();
  for(const a of document.getAnimations()) if(a.effect.getComputedTiming().iterations!==Infinity) a.finish();
  const sorun=[];
  const gor=e=>e && e.getClientRects().length && getComputedStyle(e).visibility!=='hidden';
  const bak=e=>{
    const r=e.getBoundingClientRect();
    if(!gor(e) || r.left<-.5 || r.top<-.5 || r.right>innerWidth+.5 ||
       r.bottom>innerHeight+.5 || e.scrollWidth>e.clientWidth+1) sorun.push('Taşma '+e.id);
    return r;
  };
  if(seviye==='hesap'){
    for(const id of ['defterPencere','defterSayfa','defterAd','defterKapat','telAlt']) bak($(id));
    for(const e of $('defterHesap').querySelectorAll('.dSatir,.dSaat,.telIslem')) {
      if(e.scrollWidth>e.clientWidth+1) sorun.push('Hesap satırı '+e.textContent);
    }
  } else if(!seviye) {
    if(gor(uyari)) sorun.push('Gizli olması gereken uyarı görünüyor');
  } else {
    const r=bak(uyari);
    for(const e of document.querySelectorAll('#bK,#bE,#bQ,#durB,#telefonAc,#hedef,#cizgi,#saatYazi,#kolKisa,#gunYazi,#istem,#biliyorum,#panel,#pYuz,#bKredi,#bTaksit,#bKira,#bDurum')) {
      if(!gor(e)) continue;
      const t=e.getBoundingClientRect();
      if(Math.min(r.right,t.right)-Math.max(r.left,t.left)>1 &&
         Math.min(r.bottom,t.bottom)-Math.max(r.top,t.top)>1) sorun.push('Çakışma '+e.id);
    }
  }
  return sorun;
}"""


async def test(pg, dizin, sorun):
    pg.on('pageerror',lambda e:sorun.append(str(e)))
    await pg.add_init_script(TOHUM+';window.tarayiciKaresi=requestAnimationFrame;window.requestAnimationFrame=()=>0;')
    await pg.goto(URL)
    await pg.add_script_tag(path=str(KOK / 'test/denge_bot.js'))
    await pg.evaluate(HAZIRLA)
    cdp=await pg.context.new_cdp_session(pg)

    async def kare(ad,seviye):
        for w,h,dpr in BOYLAR:
            await cdp.send('Emulation.setDeviceMetricsOverride',dict(
                width=w,height=h,deviceScaleFactor=dpr,mobile=False))
            for hata in await pg.evaluate(OLC,seviye):
                s=f'{w}×{h} {ad} · {hata}'
                print(s,flush=True)
                sorun.append(s)
            if dizin:
                r=await cdp.send('Page.captureScreenshot',dict(format='png',captureBeyondViewport=False,
                    clip=dict(x=0,y=0,width=w,height=h,scale=1/dpr)))
                (dizin/f'{w}x{h}-{ad}.png').write_bytes(base64.b64decode(r['data']))

    await pg.keyboard.press('Escape')
    await pg.evaluate("""()=>{
      $('defterAc').click();
      const s=$('defterHesap').textContent;
      bak(Dakka.acik && durak && Dakka.sayfa==='defter','Defter açılmadı');
      for(const soz of ['Sabah çizgisi','Bugün kazanman gereken',
          fmt(sabahCizgisi()-G.t),'Baba borcu',fmt(G.baba),'cuma','pazar'])
        bak(s.includes(soz),'İlk hesapta eksik '+soz);
    }""")
    await kare('defter','hesap')
    await pg.evaluate("()=>{$('defterKapat').click();$('surdur').click()}")
    await pg.keyboard.press('KeyP')
    await pg.evaluate('hesabiAc()')
    await kare('hesap','hesap')
    await pg.evaluate("$('defterKapat').click()")
    print('İlk gün · Defter ve Hesap',flush=True)

    if not await pg.evaluate('esigeGel(1)'):
        sorun.append('Altı saat uyarısı eşiğin geçildiği karede görünmedi')
    await kare('alti',1)
    await pg.evaluate('Ayar.yaz("sol",true)')
    await kare('altiSol',1)
    await pg.evaluate('Ayar.yaz("sol",false)')
    await pg.keyboard.press('KeyP')
    await pg.evaluate("""()=>{
      hesabiAc();
      islem('kredi');
      bak(G.t>ONERI_UYARI.esik && !G.uyari && uyari.hidden,'Kredi uyarıyı kaldırmadı');
      $('defterKapat').click();
    }""")
    await kare('toparlandi',0)
    await pg.keyboard.press('KeyP')
    await pg.evaluate("""()=>{
      hesabiAc(); islem('taksit'); $('defterKapat').click();
      bak(G.taksit && G.uyari?.seviye===1 && !uyari.hidden,'Taksitte uyarı yenilenmedi');
    }""")
    print('Altı saat, krediyle toparlanma ve taksit',flush=True)
    if not await pg.evaluate('esigeGel(2)'):
        sorun.append('Son saat uyarısı eşiğin geçildiği karede görünmedi')
    await kare('kritik',2)
    await pg.keyboard.press('KeyE')
    await pg.evaluate("""async()=>{
      await ad(70); Panel.n=1e6; ciz();
      bak(Panel.coz && Panel.sc.some(s=>s.id==='x'),'Evdeki konuşma');
    }""")
    await kare('konusma',2)
    await pg.evaluate("""async()=>{
      Panel.sc.find(s=>s.id==='x').b.click();
      await ad(55);
      bak(serbest() && G.t>0 && G.uyari?.seviye===2,'Kritik saat sürmeli');
      await ad(Math.ceil(G.t*3600)+2);
      bak(G.bitti && !G.t && G.neden && !kayitOku(),'Sıfırda kalıcı ölüm');
      for(let i=0;i<2400 && (mod!=='son'||$('sonAlt').hidden);i++) await ad();
      bak(mod==='son' && !$('sonAlt').hidden && $('kagit').textContent.includes(G.neden[0]),'Ölüm dekontu');
    }""")
    await kare('dekont',0)
    print('Kritik saat, konuşma, ölüm ve dekont',flush=True)


async def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('dizin',nargs='?',type=Path)
    dizin=p.parse_args().dizin
    if dizin:
        dizin.mkdir(parents=True,exist_ok=True)
    sorun=[]
    async with async_playwright() as pw:
        b=await pw.chromium.launch()
        try:
            await test(await b.new_page(),dizin,sorun)
        finally:
            await b.close()
    if sorun:
        raise AssertionError(sorun)
    print('GEÇTİ · 5 boy, 8 durum · ilk gün, iki eşik ve kalıcı ölüm')


if __name__=='__main__':
    asyncio.run(main())
