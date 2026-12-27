"""Ek uygulamaları beş gerçek görünümde tarar. Görsel ve yerleşim testi için durum örnekleri."""
from pathlib import Path
from playwright.async_api import async_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer
import asyncio,sys,runpy
D=Path(__file__).resolve().parent
AY=runpy.run_path(str(D/'ay.py'))
BOY=[(320,568),(390,844),(844,390),(750,295),(320,523),(720,800),(1280,800)]
KOK=Path(sys.argv[1] if len(sys.argv)>1 else 'ek-ekran').resolve()
KOK.mkdir(exist_ok=True)
ISLER={
    'O':[(9,'gece'),(10,'gece'),(14,'gece'),(15,'gece',"Ayar.yaz('sert',false);Dakka.degis('gece')"),(17,'haber'),(27,'haber')],
    'N':[(8,'gun'),(9,'evakit'),(10,'evakit'),(12,'hesap'),(13,'kupon'),(14,'gun'),
         (18,'gun'),(19,'isler'),(24,'mesaj'),(24,'haber'),(-2,'evakit'),(-2,'gun'),(-2,'kupon')],
}
SEC=sys.argv[2] if len(sys.argv)>2 else ''.join(ISLER)
async def main():
    bozuk=[]; sorun=[]
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await b.new_page(has_touch=True,device_scale_factor=1)
        pg.on('pageerror',lambda e:sorun.append(str(e)))
        await pg.add_init_script(AY['TOHUM']+';window.requestAnimationFrame=()=>0')
        await pg.goto(AY['URL'])
        await pg.add_script_tag(content=AY['KOD'])
        await pg.evaluate("""async()=>{
          __tohum(15); elle=true; Ses.basla=()=>{};
          document.body.classList.add('dokunmatik');
          window.ornek=async(gun,app)=>{
            Dakka.kapat();
            const e=gun<0;
            const g={...yeniOyun('Sema'),gun:e?22:gun,t:69,gost:69,dk:(app==='gece'||gun===27?1325:387),elifSaat:19,yardimBitti:true};
            if(e) g.ebediye={gun:-gun,is:false,kasa:0,durdurma:0,dikkat:0};
            await oyunuAc(g);await ad(65);Mahalle.sabah();boyutla();ciz();
            Dakka.ac(app);await document.fonts.ready;
          };
        }""")
        n=0
        for w,h in BOY:
            await pg.set_viewport_size({'width':w,'height':h})
            for grup in SEC:
                for j,(gun,app,*diger) in enumerate(ISLER[grup]):
                    await pg.evaluate('([g,a])=>ornek(g,a)',[gun,app])
                    if diger: await pg.evaluate(diger[0])
                    for alt in range(2):
                        t=await pg.evaluate("""alt=>{
                          const p=$('defterPencere');
                          const a=$('telIcerik').hidden?$('defterSayfa'):$('telIcerik');
                          if(alt) a.scrollTop=a.scrollHeight;
                          const r=p.getBoundingClientRect();
                          return [p.open&&r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&
                            a.scrollWidth<=a.clientWidth+1 && a.clientHeight>25,
                            a.scrollHeight-a.clientHeight, a.scrollWidth-a.clientWidth, a.clientHeight];
                        }""",alt)
                        if not t[0]: bozuk.append([w,gun,app,t])
                        ad=f'{grup}{j:02d}_{w}_{alt}'
                        await pg.screenshot(path=KOK/(ad+'.png'),animations='disabled')
                        n+=1
                        if t[1]<2:break
            print(w,n,'ekran',bozuk[-1:] or 'uygun',flush=True)
        await b.close()
    print(n,'ekran',len(bozuk),'taşma',len(sorun),'hata',flush=True)
    assert not bozuk and not sorun,(bozuk[:12],sorun[:3])
if __name__=='__main__': asyncio.run(main())
