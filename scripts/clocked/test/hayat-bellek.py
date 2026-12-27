"""Eski hayat ve yükleme nesneleri toplanabiliyor mu? python3 test/hayat-bellek.py

Ayrı Chromium oturumu. 30 kez gerçek başlangıç, iş, kayıt ve yükleme.
Sabit adım. Bu kısa denetim, gerçek zamanlı iki saatlik sınamadan ayrı.
"""
import asyncio
from pathlib import Path
from runpy import run_path
from playwright.async_api import async_playwright

YOL=run_path(str(Path(__file__).with_name('yollar.py')))

DONGU="""async n=>{
  if(n>1) $('birak').click();
  const s=await Yol.baslat(1);
  window.eskiHayatlar??=[];
  eskiHayatlar.push(new WeakRef(G));
  await Yol.takvim(s);
  await ad(40);
  Yol.izle(G.gun===2 && G.ist.paket>0 && Dakka.izin(),'İş günü');
  Dakka.ac('hesap');
  Yol.izle(Dakka.acik,'Hesap');
  Dakka.kapat();
  const bakiye=G.t;
  $('durB').click();
  $('birak').click();
  Yol.izle(mod==='baslik' && !$('devam').hidden,'Menü');
  $('devam').click();
  Yol.izle(G.gun===2 && G.t===bakiye && G!==eskiHayatlar.at(-1).deref(),'Yükleme');
  eskiHayatlar.push(new WeakRef(G));
  await ad(40);
  $('durB').click();
  Yol.izle(durak && !Kurtar.durdu,'Duraklama');
}"""

async def dene():
    async with async_playwright() as pw:
        br=await pw.chromium.launch()
        try:
            pg=await br.new_page()
            hatalar=[]
            pg.on('pageerror',lambda e:hatalar.append(str(e)))
            await pg.add_init_script(YOL['AY']['TOHUM']+';window.requestAnimationFrame=()=>0')
            await YOL['hazirla'](pg)
            cdp=await pg.context.new_cdp_session(pg)
            await cdp.send('Performance.enable')
            for n in range(1,31):
                await pg.evaluate(DONGU,n)
                if n%5:
                    continue
                # Bildirimler 4,6 saniyelik gerçek sayaçla silinir. Hızlı adımlar bu
                # süreyi tüketmez. Geçici yazılar bittikten sonra aynı noktayı ölç.
                await pg.wait_for_function("!$('bildirim').childElementCount && !$('kolyazi').childElementCount",polling=100)
                for _ in range(2):
                    await cdp.send('HeapProfiler.collectGarbage')
                eski=await pg.evaluate("""()=>{
                  if(eskiHayatlar.at(-1).deref()!==G) throw Error('Etkin oyun kayboldu');
                  return eskiHayatlar.slice(0,-1).flatMap((r,i)=>r.deref()?[i]:[]);
                }""")
                olcu=await cdp.send('Performance.getMetrics')
                metrik={v['name']:int(v['value']) for v in olcu['metrics']
                        if v['name'] in ('Documents','Nodes','JSEventListeners','JSHeapUsedSize')}
                print(n,'hayat, eski canlı nesneler',eski,metrik,flush=True)
                assert not eski and not hatalar,(eski,hatalar)
            print('GEÇTİ · 30 hayat, 30 yükleme, 59 eski oyun nesnesi toplandı.')
        finally:
            await br.close()

if __name__=='__main__':
    asyncio.run(dene())
