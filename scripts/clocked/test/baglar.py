"""python3 test/baglar.py — Atlas'ın kaynakları, krediler, tanık ve haber süresi."""
import asyncio
from pathlib import Path
from runpy import run_path

from playwright.async_api import async_playwright

YOL = run_path(str(Path(__file__).with_name('yollar.py')))
DENEME = r"""async ()=>{
  const bak=Yol.izle;
  const s=await Yol.baslat(1);
  const metin=()=>$('telIcerik').innerText;
  const tik=sec=>{
    const b=$('defterPencere').querySelector(sec);
    bak(b && !b.disabled,sec+' bulunamadı');
    b.click();
  };
  const ag=()=>{
    if(!Dakka.acik) Dakka.ac('atlas');
    else if(Dakka.sayfa!=='atlas') Dakka.degis('atlas');
    tik('[data-git=ag]');
    bak(metin().includes('Kişi ağı'),'Atlas bağlantısı');
  };
  ag();
  bak(!metin().includes('Bakkal Nuri') && !metin().includes('Hatice Teyze'),'Gizli bağ sızdı');
  const t=G.t;
  tik('[data-islem=bag_elif]');
  ag();
  bak(metin().includes('Elif → Bakkal Nuri') && !metin().includes('Hatice Teyze'),'Soru ve cevap');
  bak(!$('telIcerik').querySelector('[data-islem=bag_elif]'),'İkinci kez aynı soru');
  bak(Math.abs((t-G.t)*60-ONERI_BAGLAR.soru)<1e-6,'Soru maliyeti');
  Dakka.kapat();
  await kapiIs('bakkal',[(i,a)=>a('y')?'y':undefined],G.gun);
  await ad(60);
  ag();
  bak(!metin().includes('Hatice Teyze'),'Sormadan öğrendi');
  tik('[data-islem=bag_nuri]');
  ag();
  bak(metin().includes('Bakkal Nuri → Hatice Teyze'),'Tanışınca soramadı');
  Dakka.kapat();
  const an=G.yasanan;
  Baglar.gozle('ilk','nuri','Paket teslim edildi.',0);
  Baglar.gozle('uzun',['nuri','kadir'],'Makbuz kayboldu.',72);
  Baglar.gozle('sus','recep','Çay bitti.');
  Baglar.sustu('recep');
  bak(Baglar.duydu('nuri','ilk') && !Baglar.duydu('muhtar','ilk'),'Tanık ve komşu');
  bak(!Baglar.duydu('recep','sus') && !Baglar.bilgi('recep').length,'Ölen kişi');
  Baglar.gozle('ilk','nuri','Başka bir paket.');
  const not=kim=>Baglar.bilgi(kim).find(b=>b.id==='ilk');
  for(let i=0;i<4;i++) {
    await Yol.takvim(s);
    bak(!G.bitti,'Gün bitmeden öldü');
    if(i===0) bak(Baglar.duydu('muhtar','ilk') && !Baglar.duydu('kadir','ilk'),'İlk durak');
    if(G.yasanan<an+4320) bak(!Baglar.duydu('muhtar','uzun'),'Yavaş haber erken');
  }
  bak(not('muhtar').an===an+720 && not('muhtar').kaynak==='nuri' && not('nuri').metin==='Paket teslim edildi.','Yarım gün ve tekrar');
  bak(Baglar.duydu('muhtar','uzun') && !Baglar.duydu('kahveci','sus'),'Üç günlük haber');
  bak(Math.abs(not('kadir').an-an-1440)<1e-6 && not('kadir').kaynak==='muhtar','Ağızdan ağıza');
  await ad(60);
  Dakka.ac('hesap');
  tik('[data-islem=kredi]');
  ag();
  bak(metin().includes('Kredi '+fmt(G.borclar[0].m)),'Anlık kredi');
  Dakka.degis('hesap');
  tik('[data-islem=kapat]');
  ag();
  bak(!metin().includes('Kredi '),'Ödenen kredi göründü');
  Dakka.kapat();
  return G.baglar;
}"""


async def ana():
    async with async_playwright() as pw:
        br = await pw.chromium.launch()
        try:
            sorun = []
            pg = await br.new_page(viewport={'width': 320, 'height': 568})
            pg.on('pageerror', lambda e: sorun.append(str(e)))
            await pg.add_init_script(YOL['AY']['TOHUM'])
            await pg.goto(YOL['AY']['URL'])
            await pg.add_script_tag(content=YOL['KOD'])
            once = await pg.evaluate(DENEME)
            await pg.reload()
            await pg.wait_for_function('Sekme.izin()')
            sonra = await pg.evaluate("""async ()=>{
              elle=true; Ses.basla=()=>{};
              $('devam').click();
              await null;
              return G.baglar;
            }""")
            assert once == sonra, 'Kişi ağı kayıtta değişti'
            assert not sorun, sorun
            print('GEÇTİ · Atlas, soru, gizli bağ, ödeme, tanık, ölüm, 12/24/72 saat, kayıt', flush=True)
        except Exception as exc:
            print(exc, sorun, flush=True)
            raise
        finally:
            await br.close()


if __name__ == '__main__':
    asyncio.run(ana())
