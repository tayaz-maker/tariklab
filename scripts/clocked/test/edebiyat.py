"""python3 test/edebiyat.py — üç ayrı hayat, on komşu, otuz karar, iki şehir."""
import asyncio
from pathlib import Path
from runpy import run_path

from playwright.async_api import async_playwright

YOL = run_path(str(Path(__file__).with_name('yollar.py')))

OYNA = r"""async yol=>{
  const bak=Yol.izle, s=await Yol.baslat(1);
  const adlar=['gurkan','kihano','katip','palto','kazan','sadik','rasit','perde','sehrazat','bihruz'];
  const replik=adlar.flatMap(k=>KOMSUSOZ[k]);
  bak(adlar.every(k=>KOMSUSOZ[k].length>=15) &&
    replik.every(m=>typeof m==='string' && m.trim()) &&
    new Set(replik).size===replik.length,'Eksik veya tekrarlanan replik');
  const zaman=async dk=>{
    if(Dakka.acik) Dakka.kapat();
    if(G.dk<dk) await bekleDk(dk,G.gun);
    bak(!G.bitti && serbest(),'Saat '+dk);
  };
  const dugme=k=>$('telIcerik').querySelector('[data-islem="'+k+'"]');
  const kart=id=>{
    if(Dakka.acik) Dakka.kapat();
    Dakka.ac('edebiyat');
    $('telIcerik').querySelector('[data-git=kadro]')?.click();
    const b=$('telIcerik').querySelector('[data-git=kisi_'+id+']');
    bak(b && !b.disabled,'Kart yok '+id);
    const t=G.t;
    b.click();
    bak(t===G.t && durak,'Gezinti ücretli');
  };
  let toplam=0;
  const islem=(id,dk)=>{
    const b=dugme(id), an=G.yasanan, t=G.t;
    bak(b && !b.disabled,'İşlem yok '+id+' · '+(b?.textContent||$('telIcerik').textContent.slice(-180)));
    const sure=Number(b.dataset.dk), kat=G.ebediye?ONERI_TEL.santral:1;
    bak(sure===dk*kat && b.textContent.includes(sure+' dk'),'Gösterilen süre '+id);
    b.click();
    toplam+=sure;
    bak(Math.abs(G.yasanan-an-sure)<1e-6,'Geçen dakika '+id);
    const masraf=t-G.t-sure/60;
    bak(Number.isFinite(masraf) && masraf<=1+1e-6,'Fazladan kesinti '+id);
    if(!id.startsWith('sec_')) bak(Math.abs(masraf)<1e-6,'Tanışma ücreti '+id);
    const sonra=G.t;
    b.click();
    bak(G.t===sonra && !G.bitti,'Çifte tahsilat '+id);
    return masraf;
  };
  const tanis=id=>{
    bak(Edebi.aktif(id),'Faal olması gerekiyor '+id);
    kart(id);
    islem('tanis_'+id,2);
    bak(!!G.edebiyat[id],'Tanışma eksik '+id);
    Dakka.kapat();
  };
  const ayrinti={};
  const saat={gurkan:[-1,-.5,0],kihano:[-1,0,0],katip:[-.5,0,1],palto:[-1,-.5,2],
    kazan:[-.5,0,2],sadik:[-.5,1,0],rasit:[-.5,-1,0],perde:[-.5,1,0],
    sehrazat:[-.5,0,0],bihruz:[-1,0,1]};
  const sec=id=>{
    kart(id);
    const masraf=islem('sec_'+id+'_'+yol,[3,2,1][yol]);
    const k=G.edebiyat[id];
    bak(k.karar===yol && Array.isArray(k.ani) && k.ani.length,'Karar eksik '+id);
    bak(Math.abs(masraf+saat[id][yol])<1e-6,'Yanlış saat bedeli '+id);
    bak(k.guven===[40,20,0][yol] && k.son===KOMSUSOZ[id][[13,3,14][yol]],'Güven ve hatıra '+id);
    ayrinti[id]=[k.guven,masraf];
    bak(kayitOku()?.edebiyat?.[id]?.karar===yol,'Kayıt eksik '+id);
    Dakka.kapat();
  };
  const karsilas=id=>{tanis(id);sec(id);};
  while(!G.bitti && G.gun<8) await Yol.takvim(s);
  await ad(40);
  bak(!G.bitti && G.gun===8 && !G.ebediye,'İkinci hafta');
  bak(!Edebi.aktif('sadik') && !Edebi.aktif('bihruz'),'Saat ve şehir kısıtı');
  tanis('gurkan');
  await zaman(481);
  tanis('kihano');tanis('katip');
  kart('palto');
  bak(!dugme('tanis_palto') || dugme('tanis_palto').disabled,'Dördüncü iş açıldı');
  for(const id of ['gurkan','kihano','katip']) sec(id);
  karsilas('palto');karsilas('kazan');
  if(yol!==0) {
    // İtibarı az olan kuryenin de köprü parasını biriktirebilmesi için
    // tam mesai yapıp Sadık'a akşam uğra. Arabası 21.00'e kadar açık.
    await kapiIs('bakkal',[(i,a)=>a('y')?'y':undefined],G.gun);
    await kapiIs('depo',[(i,a)=>a('mesai')?'mesai':undefined],G.gun);
    await ad(45);
    bak(G.calisti && G.dk<1260,'Sekizinci gün vardiyası');
  }
  await zaman(601);karsilas('sadik');
  await zaman(1021);karsilas('rasit');
  await zaman(1261);karsilas('perde');karsilas('sehrazat');
  await Yol.takvim(s);
  await ad(45);
  bak(!G.bitti && G.gun===9,'Ertesi gün');
  kart('gurkan');
  const g=G.edebiyat.gurkan, guven=g.guven;
  islem('selam_gurkan',2);
  bak(g.guven===Math.min(100,guven+20),'Güven değişimi');
  kart('gurkan');
  bak(!dugme('selam_gurkan') || dugme('selam_gurkan').disabled,'Aynı gün iki selam');
  Dakka.kapat();
  while(!G.bitti && G.gun<15) await Yol.takvim(s);
  bak(!G.bitti && G.gun===15 && adlar.slice(0,-1).every(id=>G.edebiyat[id].karar===yol),
    'Hafta değişince anılar silindi');
  if(yol===2) {
    bak(!Edebi.kalan('gurkan') && !Edebi.kalan('sehrazat'),'Ömrü biten kişi yaşadı');
    kart('gurkan');
    bak(!dugme('selam_gurkan') && !$('telIcerik').querySelector('[data-islem]'),'Ölen hâlâ konuşuyor');
    Dakka.kapat();
  }
  await Yol.kopruye('evet',true);
  await zaman(541);
  bak(!Edebi.aktif('gurkan'),'Kıyılar arası sızıntı');
  karsilas('bihruz');
  bak(adlar.every(id=>G.edebiyat[id].karar===yol),'Eksik kişi');
  return {ayrinti,toplam,gun:G.gun,veri:G.edebiyat};
}"""


async def ana():
    async with async_playwright() as pw:
        br = await pw.chromium.launch()
        sorun = []
        try:
            pg = await br.new_page(viewport={'width': 390, 'height': 844})
            pg.on('pageerror', lambda e: sorun.append(str(e)))
            await pg.add_init_script(YOL['AY']['TOHUM']+';window.requestAnimationFrame=()=>0')
            yollar = []
            for yol in (0,1,2):
                await YOL['hazirla'](pg)
                sonuc = await pg.evaluate(OYNA, yol)
                await pg.reload()
                await pg.wait_for_function('Sekme.izin()')
                sonra = await pg.evaluate("""async ()=>{
                  elle=true; Ses.basla=()=>{};
                  $('devam').click();
                  await null;
                  return G.edebiyat;
                }""")
                assert sonuc['veri'] == sonra, 'Kayıt açılırken anılar değişti'
                assert not sorun, sorun
                yollar.append(sonuc['ayrinti'])
                print('GEÇTİ ·', yol, '· 10 kişi ·', sonuc['toplam'], 'dk · köprü', sonuc['gun'], flush=True)
            for kim in yollar[0]:
                assert len({tuple(k[kim]) for k in yollar}) == 3, kim
            print('GEÇTİ · 30/30 karar, hafta, sıra, güven, kayıt', flush=True)
        except Exception as exc:
            print(exc, sorun, flush=True)
            raise
        finally:
            await br.close()


if __name__ == '__main__':
    asyncio.run(ana())
