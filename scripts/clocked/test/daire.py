"""Sıra, yapılandırma ve hatır. Ayrı sabah kayıtlarıyla sınır koşulları."""
import asyncio, runpy
from pathlib import Path
from playwright.async_api import async_playwright

D = Path(__file__).resolve().parent
ay = runpy.run_path(str(D/'ay.py'))

DENE = r"""async ()=>{
  elle=true; Ses.basla=()=>{}; __tohum(46);
  const bak=(ok,s)=>{if(!ok) throw Error(s+' · '+G.gun+' · '+saatYaz(G.dk));};
  async function ac(gun,ek={}) {
    Dakka.kapat();
    const k={...yeniOyun('Sıra'),gun,dk:360,t:240,gost:240,yardimBitti:true, ...ek};
    await oyunuAc(k);await ad(60);
    bak(serbest(),'Sokak açılmadı');
  }
  function bas(id,sayfa='evakit') {
    Dakka.ac(sayfa);Dakka.degis(sayfa);
    const b=document.querySelector('[data-islem="'+id+'"]');
    bak(b && !b.disabled,'Düğme '+id);
    b.click();Dakka.kapat();
  }
  for(const [gun,randevu] of [[9,{gun:9}],[10,null]]) {
    await ac(gun,{randevu});
    const t=G.t;
    const son=isYap(kopru);
    for(let i=0;i<400&&!Panel.coz;i++) await ad();
    const s=Panel.sc.find(s=>s.id==='gec');
    bak(s?.kapali && s.b.disabled,'Randevu kilidi');
    s.b.click();bak(Panel.coz,'Engel atlandı');
    Panel.sec(Panel.sc.findIndex(s=>s.id==='x'));await ad(120);await son;
    bak(!G.ebediye && t-G.t<1,'Ücret kesildi');
  }
  await ac(10);bas('sira');
  bak(!Daire.uygun()&&G.dk>=434,'Yedek liste');
  await ac(11,{daire:kayitOku().daire});bas('sira');
  bak(Daire.uygun() && kayitOku().randevu.gun===11,'Sıra kaydı');
  await ac(10);bas('iyilik');bas('torpil');
  bak(Daire.uygun() && G.daire.geri.gun===12,'Torpil');
  await ac(12,{daire:kayitOku().daire});bas('karsilik');
  bak(!G.daire.geri && G.daire.odedi===1,'Karşılık');
  const durum=new Set();
  for(let i=0;i<32 && durum.size<2;i++){
    await ac(12);const t=G.t;bas('komisyon');durum.add(Daire.uygun());
    bak(t-G.t>=ONERI_DAIRE.komisyon,'Komisyon');
  }
  bak(durum.size===2,'Aracı iki yol');
  await ac(12);const baba=G.baba;
  bas('bol','hesap');const k=kayitOku();
  bak(k.taksit && k.daire.senet.gun===14 && k.daire.senet.m===13 && k.baba===baba-11,'İkinci parça');
  await ac(14,{daire:k.daire,taksit:true,baba:k.baba});
  const t=G.t, p=Daire.tahsil();await ad(5);Panel.sec(0);await ad(5);await p;
  await Daire.tahsil();
  bak(G.baba===baba-24 && !G.daire.senet && t-G.t>=13 && t-G.t<14,'Çifte tahsilat');
  return 'GEÇTİ · 9/10. gün kilidi, yedek liste, hatır, komisyon ve sahte sıra, iki parçalı taksit';
}"""

async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch()
        pg=await br.new_page()
        sorun=[]
        pg.on('pageerror',lambda e:sorun.append(str(e)))
        try:
            await pg.add_init_script(ay['TOHUM']+';window.requestAnimationFrame=()=>0')
            await pg.goto(ay['URL'])
            await pg.add_script_tag(content=ay['KOD'])
            print(await asyncio.wait_for(pg.evaluate(DENE),75))
            assert not sorun,sorun
        finally:
            await br.close()

if __name__=='__main__':
    asyncio.run(main())
