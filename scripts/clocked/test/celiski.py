"""python3 test/celiski.py — konuşan, borç, barınma, haber ve olaylar.

İlk bölümde normal hayat akışı, ikinci bölümde son taksiti kalan bir
oyuncunun kaydı, üçüncü bölümde olay gezgininin bütün kararları kullanılır.
"""
import asyncio
from pathlib import Path
from runpy import run_path

from playwright.async_api import async_playwright

YOL = run_path(str(Path(__file__).with_name('yollar.py')))
OLAY = run_path(str(Path(__file__).with_name('olay-gezgini.py')))

MAHALLE = r"""async ()=>{
  const bak=Yol.izle, s=await Yol.baslat(1);
  Dakka.ac('defter');
  const satir=[...$('defterHesap').querySelectorAll('.dSatir')].find(
    k=>k.querySelector('span')?.textContent==='Bugün kazanman gereken');
  bak(satir && satir.querySelector('b')?.textContent===fmt(sabahCizgisi()-G.t),'İlk sabah defteri');
  Dakka.kapat();
  const kimler=['nuri','kadir','hatice','recep','muhtar','kahveci','amir'];
  const sozler=Object.fromEntries(kimler.map(k=>[k,[]]));
  const bas=G.yasanan;
  Baglar.gozle('yakinda','nuri','Sokağın tabelası eğilmiş.',12);
  Baglar.gozle('uzakta','nuri','Servis saati değişti.',72);
  bak(Baglar.duydu('nuri','yakinda') && !Baglar.duydu('muhtar','yakinda'),'Görgü tanığı');
  for(let gun=1;gun<=5;gun++) {
    bak(!G.bitti && G.gun===gun,'Gün '+gun);
    await bekleDk(422,gun);
    const hatice=noktalar.find(n=>n.ad==='Hatice Teyze' && n.var());
    bak(hatice,'Hatice gelmedi');
    const kayit={};
    for(const fn of [bakkal,saatci,hatice.fn,kahve,muhtar,depo]) {
      let masa=false;
      POL.sira=[(ids,acik)=>{
        const kim=kimler.find(k=>Panel.kim===KIM[k]);
        if(kim && !kayit[kim]) kayit[kim]=Panel.metin;
        if(kim==='kahveci' && !masa && acik('b')) {masa=true;return 'b';}
        if(kim==='recep' && acik(0)) return 0;
        return acik('x')?'x':acik('sonra')?'sonra':undefined;
      }];
      const is=isYap(fn);
      await ad(3);await cevap();await is;await ad(25);
      bak(serbest(),'Kapanmayan panel '+fn.name);
    }
    for(const id of kimler) {
      const soz=kayit[id];
      bak(soz && soz.trim(),'Açılış sözü yok '+id);
      bak(!sozler[id].includes(soz),'Beş gün içinde tekrar '+id+' · '+soz);
      sozler[id].push(soz);
    }
    const ogrendi=(kim,id)=>Baglar.bilgi(kim).find(k=>k.id===id);
    if(gun===1) bak(!ogrendi('muhtar','yakinda'),'Tanık olmadığı haberi bildi');
    if(gun===2) {
      const h=ogrendi('muhtar','yakinda');
      bak(h?.kaynak==='nuri' && Math.abs(h.an-bas-720)<1e-6,'Yarım gün');
    }
    if(gun===3) {
      const h=ogrendi('kadir','yakinda');
      bak(h?.kaynak==='muhtar' && Math.abs(h.an-bas-1440)<1e-6,'İkinci durak');
    }
    if(G.yasanan-bas<4320) bak(!ogrendi('muhtar','uzakta'),'Üç günlük haber erken');
    if(gun===5) bak(Math.abs(ogrendi('muhtar','uzakta')?.an-bas-4320)<1e-6,'Üç günlük haber');
    // Sabah bahsi açıp geri dön. Haftalık üç maçı tüketme.
    await Yol.takvim({...s,duel:0});
  }
  bak(Mantik.uygun('hatice','Eve git.'),'Tahliyeden önce ev kapalı');
  while(!G.bitti && G.gun<15) await Yol.takvim(s);
  bak(!G.bitti && G.evsiz,'Gerçek kira tahliyesi olmadı');
  bak(!Mantik.uygun('hatice','Eve git.'),'Tahliye edilen eve yollandı');
  await bekleDk(1510,G.gun);
  const hedefYazi=hedef().s;
  bak(hedefYazi && !/eve\s+gi/iu.test(hedefYazi),'Tahliye sonrası hedef '+hedefYazi);
  bak(Mantik.canli('nuri'),'Canlı kişiyi ölü saydı');
  Baglar.sustu('nuri');
  bak(!Mantik.canli('nuri') && !Mantik.uygun('nuri','Merhaba.') && !Baglar.bilgi('nuri').length,
    'Ölen kişi konuşuyor');
  return Object.values(sozler).flat().length;
}"""

TAKSIT = r"""async ()=>{
  const bak=Yol.izle;
  await Yol.baslat(1);
  const k=kayitOku();
  Object.assign(k,{kacis:2,baba:DENGE.INSTALL,taksit:false,t:60,gost:60});
  await oyunuAc(k);await ad(110);
  const tus=id=>$('defterPencere').querySelector('[data-islem="'+id+'"]');
  bak(Mantik.uygun('vadeci','Borcunu öde.'),'Açık baba borcu görülmedi');
  Dakka.ac('mesaj');
  bak(tus('yanit_teblig'),'Borç varken tebliğ yok');
  tus('yanit_teblig').click();
  Dakka.degis('rehber');
  bak(tus('vadeci'),'Tebliğ sonrası Vadeci yok');
  Dakka.degis('hesap');
  tus('taksit').click();
  bak(!G.baba && !G.borclar.length && !G.kiraBorc && !G.veresiye,'Taksit ödenmedi');
  bak(!Mantik.uygun('vadeci','Borcunu öde.'),'Kapalı borç hatırlatıldı');
  Dakka.degis('rehber');
  bak(!tus('vadeci'),'Borcu kapananın hattında Vadeci var');
  Dakka.degis('mesaj');
  bak(!tus('yanit_teblig'),'Ödeme sonrası tahsilat mesajı');
  Dakka.kapat();
  await ad(125);
  bak(!G.vadeciSokak,'Vadeci tahsilata geldi');
}"""

# Gezginin oyun akışına müdahale etmeden seçim anını ve ekrana giden metni karşılaştır.
GOZLEM = r"""()=>{
  const ac=Panel.ac, sec=Panel.sec;
  window.sonuclar=[];
  window.farklar=[];
  let once;
  Panel.sec=function(i) {
    if(this.sc.length>1) once={t:G.t,an:G.yasanan,it:G.itibar,r:G.aranma,ad:this.sc[i]?.t};
    return sec.call(this,i);
  };
  Panel.ac=function(kim,metin,secenekler,...diger) {
    const a=G?.ajanda, id=a?.buyuk||a?.kucuk;
    const is=ac.call(this,kim,metin,secenekler,...diger);
    if(id && a?.bitti?.[id] && secenekler.length===1 && secenekler[0].t==='Yola dön') {
      window.sonuclar.push([id,a.bitti[id],this.metin]);
      const h=G.t-once.t+(G.yasanan-once.an)/60, i=G.itibar-once.it, r=G.aranma-once.r;
      const hesap=this.metin.split('Hesap · ').at(-1);
      const imza=n=>(n>0?'+':'−')+Math.abs(n).toLocaleString('tr');
      const satir=[once.ad];
      if(Math.abs(h)>1e-6) satir.push((h>0?'+':'')+fmt(h));
      if(i) satir.push('itibar '+imza(i));
      if(r) satir.push('aranma '+imza(r));
      if(satir.length===1) satir.push('değişmedi');
      if(!satir.every(y=>hesap.includes(y))) window.farklar.push([id,satir,this.metin]);
    }
    return is;
  };
}"""


async def ana():
    async with async_playwright() as pw:
        br = await pw.chromium.launch()
        sorun = []
        try:
            pg = await br.new_page()
            pg.on('pageerror', lambda e: sorun.append(str(e)))
            await pg.add_init_script(YOL['AY']['TOHUM']+';window.requestAnimationFrame=()=>0')
            await YOL['hazirla'](pg)
            n = await pg.evaluate(MAHALLE)
            assert n == 35
            print('GEÇTİ · 7 kişi, 35 açılış, ilk sabah, 12/24/72 saat, tahliye ve ölüm', flush=True)
            await YOL['hazirla'](pg)
            await pg.evaluate(TAKSIT)
            print('GEÇTİ · Son taksit ve Vadeci', flush=True)
            await YOL['hazirla'](pg)
            await pg.evaluate(GOZLEM)
            rapor = await pg.evaluate(OLAY['GEZ'])
            sonuc = await pg.evaluate('window.sonuclar')
            sorunlu = [(o['ad'],o['hatalar']) for o in rapor if o['hatalar']]
            assert not sorunlu, sorunlu
            beklenen = {(o['ad'],s['id']) for o in rapor for s in o['sonuclar']}
            gelen = {(o,i) for o,i,_ in sonuc}
            assert beklenen and beklenen == gelen and len(gelen) == len(sonuc), (beklenen-gelen,gelen-beklenen)
            eksik = [(o,i,m) for o,i,m in sonuc if 'Hesap' not in m]
            assert not eksik, eksik
            farklar = await pg.evaluate('window.farklar')
            assert not farklar, farklar
            assert not sorun, sorun
            print('GEÇTİ ·', len(rapor), 'olay,', len(sonuc), 'sonuç panelinde hesap', flush=True)
        except Exception as exc:
            print(exc, sorun, flush=True)
            raise
        finally:
            await br.close()


if __name__ == '__main__':
    asyncio.run(ana())
