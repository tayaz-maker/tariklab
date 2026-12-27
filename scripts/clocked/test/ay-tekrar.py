"""Olay havuzu ve aylık çekiliş. Kullanım: python3 test/ay-tekrar.py

Oyun içindeki sabah seçimini 200 tohumla dener. Ekonomi veya hayatta
kalma ölçümü yapmaz. Paneldeki kararları ayrıca olay-gezgini.py oynar.
"""
import asyncio
from pathlib import Path
from runpy import run_path

from playwright.async_api import async_playwright


ORTAK = run_path(str(Path(__file__).with_name('vardiya.py')))

DENE = r"""() => {
  elle=true;
  const bak=(ok, mesaj)=>{ if (!ok) throw Error(mesaj); };
  bak(!SADE, 'Uzun oyun kapalı.');
  dunyaKur();
  const eski = {
    buyuk:['kesinti','pazar','denetim','dugun','sel','sahte','grev','ziyaret','cenaze'],
    kucuk:['saat','kedi','asansor','paket','memo','bilmece','terazi','duvar','ilac','bagis']
  };
  const turler = ['buyuk','kucuk'];
  const tumu = new Set(OLAYLAR.map(o=>o.id));
  bak(tumu.size===OLAYLAR.length, 'Aynı kimlikle birden çok olay var.');
  for (const tur of turler) {
    const buyuk = tur==='buyuk';
    const olaylar = OLAYLAR.filter(o => o.buyuk===buyuk);
    for (const id of eski[tur]) bak(olayBul(id)?.buyuk===buyuk, 'Eski olay eksik '+id);
    const ek = olaylar.filter(o=>!eski[tur].includes(o.id));
    bak(ek.length===(buyuk ? 12 : 20), 'Yeni olay sayısı yanlış '+tur+' '+ek.length);
    for (const o of ek) {
      bak(KAPI[o.yer] && KIM[o.kim] && o.ad, 'Mekân, kişi veya başlık eksik '+o.id);
      if (buyuk) continue;
      const liste=o.secenekler();
      bak(liste.length===2 && liste[0].id!==liste[1].id && liste[0].t!==liste[1].t &&
          liste[0].yanit!==liste[1].yanit, 'İki ayrı karar ve sonuç gerekli '+o.id);
      const sureler=liste.map(s=>{
        const [saat,itibar,aranma]=ONERI_AY_OLAYI.secim[s.id];
        bak([saat,itibar,aranma].every(Number.isFinite) && Math.abs(saat)<=2 &&
            s.h===Math.max(-saat,0) && s.t && s.yanit, 'Etki veya seçenek hatası '+s.id);
        return saat;
      });
      bak(Math.abs((sureler[0]+sureler[1])/2)<=1, 'Olay ortalaması ±1 saati aştı '+o.id);
    }
  }

  const gorulen=new Set(), once=rastgeleSayisi;
  for (let tohum=0; tohum<200; ++tohum) {
    G={...yeniOyun('Ajanda'),tohum};
    const ay=new Set(), adet={buyuk:0,kucuk:0};
    for (let gun=1; gun<=30; ++gun) {
      G.gun=gun;
      ajandaKur();
      const a=G.ajanda, hafta=(gun-1)%7+1, yer='Tohum '+tohum+', '+gun+'. gün · ';
      bak(a.gun===gun,yer+'Ajanda yenilenmedi.');
      for (const tur of turler) {
        const id=a[tur], buyuk=tur==='buyuk';
        const beklenen=gun!==1 && (!buyuk || (hafta!==5 && hafta!==7));
        bak(!!id===beklenen,yer+tur+' takvime uymuyor.');
        if (!id) continue;
        bak(olayBul(id)?.buyuk===buyuk,yer+'Olay türü yanlış '+id);
        bak(gun>7 || eski[tur].includes(id),yer+'Yeni olay ilk haftaya girdi '+id);
        bak(!ay.has(id),yer+'Ay içinde tekrar '+id);
        ay.add(id);
        gorulen.add(id);
        adet[tur]++;
      }
      const kayit=JSON.stringify(G);
      G=JSON.parse(kayit);
      ajandaKur();
      bak(JSON.stringify(G)===kayit,yer+'Aynı sabah tekrar çekiliş yapıldı.');
    }
    bak(adet.buyuk===21 && adet.kucuk===29 && ay.size===50, 'Eksik ay '+tohum);
  }
  bak(rastgeleSayisi===once, 'Ajanda Math.random çağırdı.');
  bak(gorulen.size===tumu.size, 'Hiç gelmeyen olay '+[...tumu].filter(id=>!gorulen.has(id)));
  return gorulen.size;
}"""


async def main():
    hatalar = []
    async with async_playwright() as pw:
        br = await pw.chromium.launch()
        try:
            pg = await br.new_page()
            pg.on('pageerror', lambda e: hatalar.append(str(e)))
            await pg.add_init_script(ORTAK['TOHUM'] + ';' + ORTAK['SAYAC'])
            await pg.goto((ORTAK['KOK'] / 'oyun/index.html').as_uri())
            adet = await asyncio.wait_for(pg.evaluate(DENE), timeout=45)
        finally:
            await br.close()
    if hatalar:
        raise RuntimeError('\n'.join(hatalar))
    print(f'GEÇTİ · {adet} olay · 9 + 12 büyük, 10 + 20 küçük')
    print('GEÇTİ · 200 tohum × 30 gün · her ay 21 büyük, 29 küçük, 0 tekrar')
    print('GEÇTİ · ilk hafta eski olaylar, aynı sabah aynı ajanda, 0 Math.random çağrısı')


if __name__ == '__main__':
    asyncio.run(main())
