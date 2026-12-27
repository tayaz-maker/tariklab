"""Bir karede hata ve karşılanmamış söz. Hata ekranı kaydın üstüne yazmamalı."""
import asyncio
import sys
from pathlib import Path
from runpy import run_path
from playwright.async_api import async_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer

YOL=run_path(str(Path(__file__).with_name('yollar.py')))
BOYLAR=[(320,568),(390,844),(844,390),(720,800),(1280,800)]

async def ana():
    async with async_playwright() as pw:
        br=await pw.chromium.launch()
        try:
            pg=await br.new_page()
            hata=[]
            pg.on('pageerror', lambda e:hata.append(str(e)))
            await pg.add_init_script(YOL['AY']['TOHUM']+';window.requestAnimationFrame=()=>0')
            await pg.goto(YOL['AY']['URL'])
            await pg.add_script_tag(content=YOL['KOD'])
            beklenen=await pg.evaluate("""async ()=>{
              await Yol.baslat(1);
              await Yol.takvim({ek:'hep'});
              await ad(60);ciz();
              const k=kayitOku();
              if(G.t===k.t || !k) throw Error('Fark oluşmadı.');
              return [k.ad,k.gun,k.dk,k.t,k.ist.paket,k.konum.x,k.konum.y];
            }""")
            await pg.evaluate("""()=>{
                elle=false;
                ciz=()=>{throw Error('Deneme · çizim');};
                setTimeout(()=>kare(performance.now()),0);
            }""")
            await pg.wait_for_selector('#saatTakildi[open]')
            assert 'Son kayda dön'==await pg.inner_text('#saatiKur')
            for w,h in BOYLAR:
                await pg.set_viewport_size(dict(width=w,height=h))
                assert await pg.evaluate("""()=>{
                  const r=$('saatiKur').getBoundingClientRect();
                  return r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight;
                }""")
                if len(sys.argv)>1:
                    klasor=Path(sys.argv[1])
                    klasor.mkdir(exist_ok=True,parents=True)
                    await pg.screenshot(path=str(klasor/f'{w}x{h}-hata.png'))
            await pg.keyboard.press('Escape')
            assert await pg.is_visible('#saatTakildi')
            async with pg.expect_navigation():
                await pg.click('#saatiKur')
            await pg.wait_for_function("typeof G==='object' && G && mod==='oyun'",polling=50)
            sonuc=await pg.evaluate('[G.ad,G.gun,G.dk,G.t,G.ist.paket,oy.x,oy.y]')
            assert beklenen==sonuc,(beklenen,sonuc)
            print('GEÇTİ · çizim hatası, 5 boy, son kayıt eşit',sonuc,flush=True)
            await pg.evaluate("""async ()=>{
                const eski=localStorage.getItem(KEY);
                void isYap(async ()=>{ver(1,'Deneme'); throw Error('Deneme · yarım işlem');});
                await new Promise(r=>setTimeout(r,0));
                if(!Kurtar.durdu || localStorage.getItem(KEY)!==eski) throw Error('Kayda yarım işlem yazıldı');
            }""")
            async with pg.expect_navigation():
                await pg.click('#saatiKur')
            await pg.wait_for_function("typeof G==='object' && G && mod==='oyun'",polling=50)
            assert await pg.evaluate('[G.ad,G.gun,G.dk,G.t,G.ist.paket,oy.x,oy.y]')==beklenen
            print('GEÇTİ · yarıda kesilen ödeme kayda geçmedi',flush=True)
            await pg.add_script_tag(content=YOL['KOD'])
            await pg.evaluate("""async ()=>{
              elle=true;
              POL={temel:temel({}),duel:1,cb:[1,0]};POL.sira=POL.temel;
              while(!G.bitti) await ad(300);
              await Yol.dokum();ciz();
              setTimeout(()=>Promise.reject(Error('Deneme · söz')),0);
            }""")
            await pg.wait_for_selector('#saatTakildi[open]')
            assert 'Ana ekrana dön'==await pg.inner_text('#saatiKur')
            async with pg.expect_navigation():
                await pg.click('#saatiKur')
            assert await pg.evaluate("!kayitOku() && $('devam').hidden && mod==='baslik'")
            assert len(hata)==3 and all('Deneme' in h for h in hata),hata
            print('GEÇTİ · yanıtlanmayan söz, ölümden dönüş yok, yalnız üç kasıtlı hata')
        finally:
            await br.close()
if __name__=='__main__':
    asyncio.run(ana())
