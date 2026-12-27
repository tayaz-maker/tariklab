"""Ekran kenarında kalan mahallelinin sözü kesilmesin."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

URL=(Path(__file__).resolve().parents[1]/'oyun/index.html').as_uri()
BOYLAR=[(320,568,2),(390,844,3),(844,390,2),(720,800,1),(1280,800,1)]
BAK="""async ([x,y])=>{
  elle=true;
  Ses.basla=()=>{};
  await document.fonts.ready;
  boyutla();
  if(!G) {
    await oyunuAc({...yeniOyun('Ekin'),gun:9,dk:1100,tohum:16,t:50,gost:50,ders:5});
    for(let i=0;i<100;i++){adim(1/60);await null;}
    ciz();
  }
  $('bildirim').textContent='';
  document.body.classList.add('dokunmatik');
  for(const b of balon) b.e.remove();
  balon.length=0;
  const k=S/dpr;
  de({x:Math.round(cam.x)+x/k,y:Math.round(cam.y)+32+y/k},'Bir dakika! Gerçekten bir dakika!',3);
  ciz();
  const e=balon[0].e,r=e.getBoundingClientRect(),d=$('durB').getBoundingClientRect();
  if(getComputedStyle(e).opacity==='0'||!r.width||r.left<0||r.right>innerWidth||r.top<0||
      r.bottom>innerHeight||r.right>d.left&&r.left<d.right&&r.top<d.bottom&&r.bottom>d.top)
    throw Error(JSON.stringify([r,d]));
}"""
with sync_playwright() as p:
    br=p.chromium.launch()
    try:
        sorun=[]
        for w,h,d in BOYLAR:
            pg=br.new_page(viewport=dict(width=w,height=h),device_scale_factor=d,has_touch=True)
            pg.on('pageerror',lambda e:sorun.append(str(e)))
            pg.goto(URL)
            pg.evaluate("elle=true")
            for ad,x in [('sol',22),('sag',w-22)]:
                pg.evaluate(BAK,[x,180 if w<500 else h*.55])
                if len(sys.argv)>1:
                    yol=Path(sys.argv[1]);yol.mkdir(exist_ok=True,parents=True)
                    pg.screenshot(path=str(yol/f'{w}x{h}-{ad}.jpg'),scale='css')
            pg.context.close()
        assert not sorun,sorun
        print('GEÇTİ · 5 boyda sağ ve sol kenar, 10/10 balon ekranda')
    finally:
        br.close()
