"""Yetişkin hattı, iki kat sayaç, askı ve dil tercihi."""
import asyncio,runpy
from pathlib import Path
from playwright.async_api import async_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer

D=Path(__file__).resolve().parent
A=runpy.run_path(str(D/'ay.py'))
IS=r"""async()=>{
  __tohum(22);elle=true;Ses.basla=()=>{};
  const bak=(ok,msg)=>{if(!ok)throw Error(msg)};
  const hazir=async(gun,ek={})=>{
    Dakka.kapat();
    await oyunuAc({...yeniOyun('Gece'),gun,t:80,gost:80,dk:1340,yardimBitti:true,...ek});
    await ad(50);ciz();
  };
  const tik=id=>{
    const b=document.querySelector('[data-islem="'+id+'"]');
    bak(b&&!b.disabled,'Eylem '+id);b.click();
  };
  bak(Ayar.deger.sert && $('yasUyari').innerText.includes('18+'),'Uyarı');
  await hazir(14,{aranma:1});
  const n=noktalar.find(n=>n.fn===Arka.goster);
  await isYap(n.fn);
  bak(Dakka.sayfa==='gece' && Dakka.acik,'Kapı');
  const panel=$('telIcerik');
  bak(panel.innerText.includes('Amhane')&&!/elif|çocuk/i.test(panel.textContent),'Yalnız yetişkin');
  const t=G.t,dk=G.dk;
  tik('donuk');Dakka.arama(4);
  bak(Math.abs(G.dk-dk-4)<1e-6 && Math.abs(t-G.t-8/60)<1e-6,'Çifte akış');
  bak($('telSaat').textContent===fmt(t),'Duran gösterge');
  Dakka.arama(4);
  bak(Math.abs(t-G.t-16/60)<1e-6&&G.arkaDefter.donuk===14,'Sonuç');
  tik('arka_rusvet');tik('arka_nakil');tik('arka_aga');
  bak(kayitOku().arkaDefter.aga==='yer','Ranza kaydı');
  Ayar.yaz('sert',false);Dakka.degis('gece');
  bak(!panel.innerText.includes('Amhane') && !/elif/i.test(panel.innerText),'Temiz dil');
  for(let i=0;i<6;i++){
    await hazir(2+i*5);
    const once=G.t;
    Dakka.ac('haber');tik('guzel_'+i);
    bak(G.t<once && G.arkaDefter.iyilik.includes(i),'Karşılıksız iyilik '+i);
    if(!i){
      const k={ad:'Arif',durum:'muhtac',saat:.01};
      Arka.kurtar(k); Arka.kurtar(k);
      bak(Math.abs(k.saat-1.01)<1e-6 && !G.arkaDefter.askida,'Askı bir kere');
    }
  }
}"""

# Aynı hayat boyunca iki menüyü eve dönmeden önce aç. Bir fırsatı kullanmak
# sonraki gecelerdeki seçenekleri tüketebildiği için burada seçim yapma.
FIRSAT = r"""async()=>{
  const s=await Yol.baslat(1), bak=Yol.izle, kapi=kapiIs;
  const bakilan=[], gece=[], iyilik=[], cesit=new Set();
  const etkin=b=>b && !b.disabled && b.getClientRects().length && b.innerText.trim();
  function menuden(gun) {
    Dakka.ac();
    bak(Dakka.acik && Dakka.sayfa==='ana','Dakkafon açılamadı');
    document.querySelector('#telMenu [data-uygulama=haber]').click();
    bak(Dakka.sayfa==='haber','Haberler açılmadı');
    const panel=$('telIcerik');
    const guzel=[...panel.querySelectorAll('button[data-islem^="guzel_"]')].filter(etkin);
    if(guzel.length) {
      iyilik.push(gun);
      guzel.forEach(b=>cesit.add(b.dataset.islem));
    }
    $('telAna').click();
    document.querySelector('#telMenu [data-uygulama=isler]').click();
    bak(Dakka.sayfa==='isler','İşler açılmadı');
    const gir=panel.querySelector('button[data-git=gece]');
    if(etkin(gir)) {
      gir.click();
      bak(Dakka.sayfa==='gece','Gece kapısı açılmadı');
      const isler=panel.querySelectorAll(
        'button[data-islem^="gece_"], button[data-islem^="arka_"], button[data-islem=donuk]');
      if([...isler].some(etkin)) gece.push(gun);
    }
    $('defterKapat').click();
    bak(!Dakka.acik && !durak,'Dakkafon kapanmadı');
    bakilan.push(gun);
  }
  kapiIs=async (id,...args)=>{
    if(id==='ev' && !G.bitti && !bakilan.includes(G.gun)) {
      const gun=G.gun;
      await bekleDk(1340,gun);
      bak(G.gun===gun && G.dk>=1340 && G.dk<1440,'Akşam ölçümü kaçtı');
      menuden(gun);
    }
    return kapi(id,...args);
  };
  try {
    for(let gun=1;gun<=30;gun++) {
      bak(!G.bitti && G.gun===gun,'Ay kesildi');
      await Yol.takvim(s);
      bak(bakilan.at(-1)===gun,'Akşam bakılmadı');
    }
  } finally {kapiIs=kapi;}
  return {bakilan,gece,iyilik,cesit:cesit.size};
}"""


async def firsatlar(pg):
    await pg.add_script_tag(content=A['KOD']+'\n'+(D/'rota.js').read_text())
    sonuc=await asyncio.wait_for(pg.evaluate(FIRSAT),120)
    gece,iyilik=sonuc['gece'],sonuc['iyilik']
    assert sonuc['bakilan']==list(range(1,31)),sonuc
    assert gece==list(range(10,31)),sonuc
    assert iyilik==[2,7,12,17,22,27] and sonuc['cesit']==6,sonuc
    oran=str(len(gece)/len(iyilik)).replace('.',',')
    print(f'GEÇTİ · 30 akşam · gece {len(gece)} gün {gece} · iyilik {len(iyilik)} gün {iyilik}'
          f' · fırsat oranı {oran} / 1 · ortak gün {len(set(gece)&set(iyilik))}',flush=True)


async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        pg=await b.new_page()
        hatalar=[]
        pg.on('pageerror',lambda e:hatalar.append(str(e)))
        await pg.add_init_script(A['TOHUM']+';window.requestAnimationFrame=()=>0')
        await pg.goto(A['URL'])
        await pg.add_script_tag(content=A['KOD'])
        await asyncio.wait_for(pg.evaluate(IS),60)
        await pg.reload()
        assert await pg.evaluate('!Ayar.deger.sert')
        await firsatlar(pg)
        await pg.goto(A['URL']+'?sade=1')
        assert not await pg.locator('#yasUyari,#ayar-sert').count()
        assert not hatalar,hatalar
        print('GEÇTİ · uyarı, yetişkin kapısı, 8/16 dk, üç kayıt, 6 iyilik, askı ve kalıcı dil')
        await b.close()

if __name__=='__main__': asyncio.run(main())
