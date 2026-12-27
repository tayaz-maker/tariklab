"""python3 test/gece.py — Gece kapısında iki hesap, üç adisyon ve 05.00 sınırı."""
import asyncio
from pathlib import Path
from runpy import run_path

from playwright.async_api import async_playwright

YOL = run_path(str(Path(__file__).with_name('yollar.py')))

OYNA = r"""async yol=>{
  const s=await Yol.baslat(1), bak=Yol.izle, a=ONERI_GECE;
  const dugme=id=>$('telIcerik').querySelector('[data-islem=gece_'+id+']');
  const kontrol=()=>{
    bak(!/elif|çocuk/i.test($('telIcerik').textContent),'Gece metni');
    bak(!document.querySelector('#telIcerik img'),'Görsel içerik');
  };
  const sec=(id,h=0,itibar=0,aranma=0)=>{
    const b=dugme(id),t=G.t,it=G.itibar,an=G.yasanan,r=G.aranma;
    bak(b && !b.disabled,'Seçim yok '+id);
    bak(Number(b.dataset.dk)===a.dk[id] && b.textContent.includes(a.dk[id]+' dk'),'Süre '+id);
    if(h) bak(b.textContent.includes(fmt(h)),'Gizli ücret '+id);
    b.click();
    bak(Math.abs(G.t-t-h+a.dk[id]/60)<1e-6 && Math.abs(G.yasanan-an-a.dk[id])<1e-6,'Ücret '+id);
    bak(G.itibar===clamp(it+itibar,0,DENGE.REP_CAP) && G.aranma===r+aranma,'Sonuç '+id);
    bak(!dugme(id) && G.geceDefteri[id],'Yinelenebilen seçim '+id);
    const k=G.t;
    b.click();
    bak(k===G.t,'Eski adisyon tekrar tahsil edildi');
    kontrol();
    bak(JSON.stringify(kayitOku()?.geceDefteri)===JSON.stringify(G.geceDefteri),'Eksik kayıt '+id);
  };
  while(!G.bitti && G.gun<a.ilk) await Yol.takvim(s);
  bak(!G.bitti && G.gun===a.ilk && !Gece.acik(),'Kapı erken açıldı');
  await bekleDk(a.acilis-1,G.gun);
  bak(!Gece.acik(),'Açılışa bir dakika kaldı');
  await bekleDk(a.acilis,G.gun);
  bak(Gece.acik(),'Kapı kapalı');
  Dakka.ac('gece');
  bak(Dakka.sayfa==='gece','Dakkafon bağlantısı');
  kontrol();
  sec('masa',-a.masa);
  if(yol==='sinir') {
    Dakka.kapat();
    await bekleDk(a.kapanis-2,G.gun);
    bak(Gece.acik() && G.dk<a.kapanis,'Gece yarısında kapandı');
    Dakka.ac('gece');
    bak(dugme('fis')?.disabled && dugme('kira')?.disabled,'Kapanıştan sonra da işlem yaptı');
    sec('hesap',-a.ek);
    Dakka.kapat();
    await bekleDk(a.kapanis,G.gun);
    bak(!Gece.acik(),'Kapı kapanmadı');
  } else {
    const duz=yol==='fis';
    sec(duz?'fis':'cek',duz?-a.duzeltme:0,duz?0:a.kotu);
    sec('kira',-a.kira);
    sec(duz?'iade':'araci',duz?0:a.komisyon,duz?a.iyi:a.kotu);
    sec(duz?'morg':'satis',duz?0:a.kalinti,duz?a.iyi:a.kotu,duz?0:a.aranma);
    sec(duz?'uyar':'hatim',duz?0:-a.vaat,duz?a.iyi:0);
    bak(!$('telIcerik').querySelector('[data-islem^=gece_]'),'İkinci satış');
    const satir=[];
    Gece.fis(satir);
    bak(satir.length===5 && new Set(['dagit','baskan','kac'].map(Gece.soz)).size===3,'Kapanış');
    Dakka.kapat();
  }
  return G.geceDefteri;
}"""


async def ana():
    async with async_playwright() as pw:
        br = await pw.chromium.launch()
        hata = []
        try:
            pg = await br.new_page(viewport={'width': 320, 'height': 568})
            pg.on('pageerror', lambda e: hata.append(str(e)))
            await pg.add_init_script(YOL['AY']['TOHUM']+';window.requestAnimationFrame=()=>0')
            for yol in ('fis', 'araci', 'sinir'):
                await YOL['hazirla'](pg)
                once = await pg.evaluate(OYNA, yol)
                await pg.reload()
                await pg.wait_for_function('Sekme.izin()')
                sonra = await pg.evaluate("""async ()=>{
                  elle=true; Ses.basla=()=>{};
                  $('devam').click();
                  await null;
                  return G.geceDefteri;
                }""")
                assert once == sonra, 'Yeniden açınca hesap değişti'
                assert not hata, hata
                print('GEÇTİ ·', yol, flush=True)
        except Exception as exc:
            print(exc, hata, flush=True)
            raise
        finally:
            await br.close()


if __name__ == '__main__':
    asyncio.run(ana())
