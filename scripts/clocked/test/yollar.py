"""İlk tuştan kapanışa kadar gerçek seçimlerle 24 damga ve tüm sonlar."""
from pathlib import Path
import asyncio,runpy
from playwright.async_api import async_playwright

D=Path(__file__).resolve().parent
AY=runpy.run_path(str(D/'ay.py'))
KOD=AY['KOD']+'\n'+(D/'rota.js').read_text()

async def hazirla(pg):
    await pg.goto(AY['URL'])
    await pg.add_script_tag(content=KOD)
    await pg.evaluate("document.body.style.display='none'")

async def ana():
    async with async_playwright() as p:
        br=await p.chromium.launch()
        pg=await br.new_page()
        sorun=[]
        pg.on('pageerror',lambda e:sorun.append(str(e)))
        await pg.add_init_script(AY['TOHUM']+';window.requestAnimationFrame=()=>0')
        yatak=set()
        try:
            for yol in ['izin','sahte','nobet']:
                await hazirla(pg)
                cikti=await pg.evaluate("""async yol=>{
                  await Yol.baslat(1);
                  const barinma=await Yol.kopruye(yol==='izin'?'hayir':'evet');
                  const gun=G.gun;
                  await Yol.ebediye(yol);
                  const son=await Yol.kule(yol);
                  Yol.izle(Mektup.sonlar().length===6 && G.kule.mektuplar &&
                    Mektup.izler().every(([k,y])=>$('kagit').textContent.includes(y)),'Kulede hikâye sonu yok');
                  return {gun,barinma,son,damga:Miras.oku().damga.length};
                }""",yol)
                print(yol,cikti,flush=True)
                yatak.update(cikti['barinma'])
            assert yatak=={'sokak','depoda','kahvede'},yatak
            for yol in ['ay','risk','vurgun','olum']:
                await hazirla(pg)
                r=await pg.evaluate("""async yol=>{
                  const s=await Yol.baslat(1);
                  if(yol==='ay') {
                    POL.temel=temel({});
                    while(!G.bitti) await Yol.takvim({duel:12,ek:'hep',sandik:true});
                  } else if(yol==='risk') {
                    await Yol.takvim({...s,cep:1,kumar:1,sabahKredi:[1]});
                  } else if(yol==='vurgun') {
                    await Yol.takvim({...s,vurgun:1});
                  }
                  if(!G.bitti) {
                    for(let i=0;i<12 && !G.bitti;i++) await Yol.takvim({yemek:false,cep:2,kumar:4});
                  }
                  await Yol.dokum();
                  return [G.gun,G.aySonu||G.neden[0],Miras.oku().damga.length];
                }""",yol)
                print(yol,r,flush=True)
            eksik=await pg.evaluate("Miras.damgalar.map(s=>s[0]).filter(k=>!Miras.oku().damga.includes(k))")
            assert not eksik and not sorun,(eksik,sorun)
            assert await pg.evaluate('Miras.oku().damga.length===24')
        finally:
            await br.close()
    print('GEÇTİ · 24/24 damga, 3/3 giriş ve son, 3/3 barınma, 6/6 hikâye Kulede ve dekontta')
if __name__=='__main__':
    asyncio.run(ana())
