"""Atlas'ı gerçek yürüyüş ve alışverişle sına. python3 test/atlas.py

Dokunma ve klavyeyi birlikte kullanır. Karakterin konumunu, keşifleri veya
ilişkileri elle değiştirmez. Oyun her seferinde 1/60 saniye ilerler.
"""
import asyncio
from pathlib import Path
from runpy import run_path

from playwright.async_api import async_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer


TEL = run_path(str(Path(__file__).with_name('telefon.py')))
PENCERE = TEL['PENCERE']
bak, basla, beklet, kapat = (TEL[k] for k in ['bak', 'basla', 'beklet', 'kapat'])
KAPILAR = 'bakkal muhtar depo9 saatci kahve depo ev kopru mektup hatice'.split()
EBEDIYE = 'banka matbaa kafe ruhsat muzayede turnike teras'.split()

# Konum ve zaman her karede ölçülür. Duvarlar, kavşaklar ve Ebediye
# tarifesi oyunda olduğu gibi yürüyüşe katılmalı.
YURU = """async id=>{
  const e=G.ebediye, hedef=e?EB_YER[id]:
    id==='hatice'?noktalar.find(k=>k.ad==='Hatice Teyze'):KAPI[id];
  const once=durum(), baslangic=Math.hypot(oy.x-hedef.x,oy.y-hedef.y);
  bak(G.yol===id && !durak && serbest(),'Rota başlamadı '+id);
  let n=0, mesafe=0, dk=0, gecit=false;
  while(G.yol && n<2700) {
    const {x,y}=oy;
    await ad();
    const adimBoyu=Math.hypot(x-oy.x,y-oy.y);
    bak(adimBoyu<=64/60+1e-6 && yuruyebilir(oy.x,oy.y),'Duvar veya sıçrama '+id);
    bak(!G.bitti && !Panel.acik && !oy.kos,'Yürüyüş kesildi veya koştu '+id);
    if(!e && oy.y>MAP.b1 && oy.y<MAP.t2) gecit=true;
    mesafe+=adimBoyu;
    dk+=(e && oy.f?ONERI_SINIR.yurume:1)/60;
    ++n;
  }
  await ad(2); dk+=2/60;
  ciz();
  const kalan=Math.hypot(oy.x-hedef.x,oy.y-hedef.y);
  bak(!G.yol && G.atlas[id] && kalan<(e?ONERI_EBEDIYE.yakin:26) &&
      yakin?.x===hedef.x && yakin?.y===hedef.y,'Kapıya ulaşılamadı '+id+' · '+kalan);
  bak(n>0 && mesafe+kalan>=baslangic-1e-6,'Yol kısaltıldı '+id);
  bak(Math.abs(G.dk-once.dk-dk)<1e-6 && Math.abs(G.yasanan-once.yasanan-dk)<1e-6 &&
      Math.abs((once.t-G.t)*60-dk)<1e-6,'Yolun saati yanlış '+id+' · '+(G.dk-once.dk)+' / '+dk);
  return {n,dk,gecit};
}"""


def dugme(pg, id):
    return pg.locator(f'#telIcerik [data-git="{id}"]')


async def atlas(pg, tus=True):
    ses = await pg.evaluate('Ses.acik')
    if tus:
        await pg.keyboard.press('KeyM')
    else:
        await TEL['uygula'](pg, 'atlas')
    await pg.locator(PENCERE+'[data-sayfa="atlas"]').wait_for(state='visible')
    bak(await pg.evaluate('Ses.acik') == ses, 'Atlas ses ayarını değiştirdi.')
    await beklet(pg)


async def bolge(pg, ad):
    await dugme(pg, 'bolge_'+ad).tap()
    await beklet(pg)
    bak(await pg.locator('#telIcerik canvas').count(), 'Piksel harita yok · '+ad)


async def ayrinti(pg, id):
    await atlas(pg)
    await bolge(pg, 'kopru' if id == 'kopru' else 'ebediye' if id in EBEDIYE else 'akrep')
    await dugme(pg, 'yer_'+id).tap()
    await beklet(pg)
    return await pg.inner_text('#telIcerik')


async def yola_cik(pg, id):
    once = await pg.evaluate('[oy.x,oy.y,G.dk,G.t]')
    await ayrinti(pg, id)
    bak('dk' in await dugme(pg, 'yol_'+id).inner_text(), 'Yolun dakika bilgisi yok.')
    await dugme(pg, 'yol_'+id).tap()
    await pg.locator(PENCERE).wait_for(state='hidden')
    bak(await pg.evaluate('[oy.x,oy.y,G.dk,G.t]') == once, 'Git düğmesi süre veya konum atladı.')


async def yuru(pg, id):
    await yola_cik(pg, id)
    return await pg.evaluate(YURU, id)


async def ses(pg):
    ilk = await pg.evaluate('Ses.acik')
    await pg.keyboard.press('Escape')
    await pg.tap('#ayarlarAc')
    await pg.tap('#ayar-ses')
    bak(await pg.evaluate('Ses.acik') != ilk, 'Ayarlardan ses değişmedi.')
    await pg.tap('#ayar-ses')
    bak(await pg.evaluate('Ses.acik') == ilk, 'Ses eski hâline dönmedi.')
    await pg.tap('#ayarKapat')
    await pg.tap('#surdur')


async def ag(pg):
    await atlas(pg, tus=False)
    await dugme(pg, 'ag').tap()
    await beklet(pg)
    metin = await pg.locator('#telIcerik [data-bag]').all_inner_texts()
    await kapat(pg)
    return metin


async def ziyaret(pg, kim, secim):
    await pg.keyboard.press('KeyE')
    await pg.evaluate("""async ([kim,id])=>{
      await yanit(kim,id);
      await yanit(kim,'x');
      await ulas(serbest);
      await ad(30);
      ciz();
    }""", [kim, secim])


async def akrep(pg):
    await basla(pg)
    await ses(pg)
    await atlas(pg)
    for ad in ('akrep','kopru','ebediye','kule'):
        await bolge(pg, ad)
    await bolge(pg, 'ebediye')
    await dugme(pg, 'yer_banka').tap()
    bak('Keşfedilmedi' in await pg.inner_text('#telIcerik') and
        not await dugme(pg, 'yol_banka').count(), 'Karşı kıyı erken açıldı.')
    await pg.keyboard.press('KeyM')
    await pg.locator(PENCERE).wait_for(state='hidden')
    bak(await pg.evaluate('!durak && !!G.atlas.ev && !G.atlas.bakkal'),
        'İlk sabah haritası veya M ile kapatma yanlış.')
    ilk = await ag(pg)
    bak(any('Kadir' in satir and 'Babandan' in satir for satir in ilk),
        'Baba borcu kişi ağında görünmedi.')
    for isim in ('Nuri', 'Feride', 'Sami', 'Bekir'):
        bak(not any(isim in satir for satir in ilk), 'Kişi ağı henüz tanışılmayan birini açıkladı · '+isim)
    gizli = await ayrinti(pg, 'bakkal')
    bak('Nuri' not in gizli, 'Keşif öncesi bakkalın ayrıntısı açık.')
    await kapat(pg)
    await yola_cik(pg, 'depo')
    await pg.evaluate('ilerle(12)')
    await pg.keyboard.down('ArrowLeft')
    await pg.evaluate('ilerle(5)')
    await pg.keyboard.up('ArrowLeft')
    bak(await pg.evaluate('!G.yol && !G.atlas.depo'), 'Elle hareket rotayı iptal etmedi.')
    toplam = 0
    for id in KAPILAR:
        if id == 'hatice':
            await pg.evaluate('ilerle(Math.max(0,Math.ceil((422-G.dk)*60)))')
        sonuc = await yuru(pg, id)
        toplam += sonuc['n']
        if id == 'depo9':
            bak(sonuc['gecit'], 'Alt sokağa geçitten inilmedi.')
            depo = await ayrinti(pg, id)
            bak('Kapalı' in depo and '22.00' in depo and 'Kimse yok' in depo,
                'Depo 9 sabah açık veya yanlış saat gösteriyor.')
            await kapat(pg)
        if id == 'bakkal':
            acik = await ayrinti(pg, id)
            erzak = await pg.evaluate('fmt(enf(DENGE.FOOD))')
            bak(acik != gizli and all(s in acik for s in ['Açık','24 saat','Nuri','Erzak',erzak]),
                'Bakkalın saati, sahibi, hizmeti veya bugünkü bedeli yanlış · '+acik)
            await kapat(pg)
        if id == 'muhtar':
            await ziyaret(pg, 'muhtar', 'B')
    await yuru(pg, 'bakkal')
    await ziyaret(pg, 'nuri', 'v')
    notu = await pg.evaluate('G.atlas.bakkal.not')
    bak(notu and await pg.evaluate('G.veresiye>0'), 'Bakkal alışverişi kaydedilmedi.')
    bak(notu in await ayrinti(pg, 'bakkal'), 'Yer ayrıntısında son işlem yok.')
    await kapat(pg)
    ag_son = await ag(pg)
    tutar = await pg.evaluate('fmt(G.veresiye)')
    bak(any('Nuri' in satir and 'Veresiye '+tutar in satir for satir in ag_son),
        'Kişi ağında veresiye tutarı eksik · '+str(ag_son))
    bak(await pg.evaluate('kayitOku()?.atlas?.bakkal?.not===G.atlas.bakkal.not'),
        'Son işlem kayda yazılmadı.')
    await pg.reload()
    await pg.add_script_tag(content=TEL['YOLLAR']['KOD'])
    await pg.evaluate('()=>{elle=true; Ses.basla=()=>{};}')
    await pg.tap('#devam')
    await pg.evaluate('async()=>{await ad(90); ciz();}')
    bak(await pg.evaluate('G.atlas?.bakkal?.not') == notu and
        await pg.evaluate('fmt(G.veresiye)') == tutar, 'Yükleyince not veya veresiye değişti.')
    print(f'GEÇTİ · {len(KAPILAR)} kapı, {toplam} kare, keşif, kayıt, kişi ağı, M ve ses', flush=True)


async def karsi_yaka(pg):
    await basla(pg)
    await pg.evaluate("async()=>{await Yol.kopruye('evet',true); ciz();}")
    toplam = 0
    for id in EBEDIYE:
        sonuc = await yuru(pg, id)
        toplam += sonuc['n']
    bak(await pg.evaluate('!G.ebediye.durdurma'), 'Atlas yürürken zabıta durdurdu.')
    await pg.evaluate("async()=>{await Yol.ebediye('izin'); ciz();}")
    await pg.tap('#kuleye')
    await pg.evaluate("async()=>{await ulas(()=>G.kule?.kat===0 && Panel.coz); ciz();}")
    await atlas(pg)
    await bolge(pg, 'kule')
    for i in range(4):
        bak(await dugme(pg, 'yer_kat'+str(i)).is_visible(), f'Atlas katı eksik · {i}')
    await kapat(pg)
    bak(await pg.evaluate('!durak && !!Panel.coz && G.kule.kat===0'), 'Kulede belge kapandı.')
    print(f'GEÇTİ · Ebediye {len(EBEDIYE)} kapı, {toplam} kare, tarife ve Kule', flush=True)


async def sade(pg):
    await basla(pg, sade=True)
    once = await pg.evaluate('Ses.acik')
    await pg.keyboard.press('KeyM')
    bak(await pg.evaluate('Ses.acik') != once and not await pg.is_visible(PENCERE),
        'Sade kipte M davranışı değişti.')


async def main():
    hatalar = []
    async with async_playwright() as pw:
        br = await pw.chromium.launch()
        try:
            pg = await br.new_page(viewport={'width':390,'height':844}, is_mobile=True,
                                   has_touch=True, device_scale_factor=3)
            pg.set_default_timeout(6000)
            pg.on('pageerror', lambda e: hatalar.append(str(e)))
            await pg.add_init_script(TEL['YOLLAR']['AY']['TOHUM'])
            await akrep(pg)
            await karsi_yaka(pg)
            await sade(pg)
            bak(not hatalar, str(hatalar[:3]))
        except Exception as hata:
            print('HATA', hata, hatalar[:3], flush=True)
            raise
        finally:
            await br.close()
    print('GEÇTİ · Atlas, dört bölge, üç perde ve sade kip')


if __name__ == '__main__':
    asyncio.run(main())
