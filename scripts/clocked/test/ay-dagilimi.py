"""Ekonomi botuyla erken uykuyu ve 30 günlük ölüm dağılımını dene."""
import asyncio,runpy
from collections import Counter
from pathlib import Path
from playwright.async_api import async_playwright
ortam=runpy.run_path(str(Path(__file__).with_name('perde1-dikkatli.py')))
DENE="""async ([tohum, strateji])=>{
  elle=true; Ses.basla=()=>{};__tohum(tohum);
  HATA=strateji.hata;
  POL={duel:.7,cb:[.25,.6],mod:null,temel:[
    // Tahliye sonrası eski robotun 'x' yanıtı her defasında sokağa geri çıkarır.
    (ids, acik) => ids.includes('sokak') ? (acik('kahvede') ? 'kahvede' : 'sokak') : undefined,
    ...temel(strateji)
  ]};
  POL.sira=POL.temel;
  void oyunuAc();await ad(3);await cevap();
  while(!G.neden && !G.aySonu) {
    const gunNo=G.gun;
    // Depo 9 denemeden sonra üç gece kapalıdır. Robot, kilitli kapı
    // önünde her gece 22.00'yi beklemek yerine eve gidip uyur.
    const nobetli = G.vurgunGun != null && gunNo - G.vurgunGun <= EK.HEIST_COOLDOWN;
    await gun(nobetli ? {...strateji, vurgun:false} : strateji);
    if(G.dokum && !G.neden) {
      for(let i=0;i<2200 && (mod!=='son'||$('sonAlt').hidden);i++)await ad();
      $('haftaya').click();await ad(3);await cevap();
    }
    if(G.gun===gunNo&&!G.bitti)throw Error('İlerlemiyor '+gunNo);
  }
  return G.neden ? String(G.gun) : 'Ay sonu';
}"""
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch()
        for st in [dict(hata=1.3),dict(hata=1.3,vurgun=2),dict(hata=.3,duel=12,ek='hep')]:
            say=Counter()
            for n in range(1,11):
                er=[]
                pg=await ortam['yeni_sayfa'](br,er)
                await pg.goto(ortam['URL'])
                await pg.add_script_tag(path=str(ortam['KOK']/'test/denge_bot.js'))
                say[await asyncio.wait_for(pg.evaluate(DENE,[n,st]),90)]+=1
                if er:raise RuntimeError(er)
                await pg.context.close()
            print(st,dict(say),flush=True)
        await br.close()
asyncio.run(main())
