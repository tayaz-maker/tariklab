"""python3 test/conk.py [ekran görüntülerinin kaydedileceği klasör]

Başlangıçtan Kule'ye kadar aynı hayat. Oyuncuya saat, gün veya söz eklemez.
"""
import asyncio
import sys
from pathlib import Path
from runpy import run_path

from playwright.async_api import async_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer


D = Path(__file__).resolve().parent
ID = run_path(str(D / 'idare.py'))
TEL = ID['TEL']
bak, kapat, uygula, islem = (TEL[k] for k in ['bak', 'kapat', 'uygula', 'islem'])
SONRA = '[data-git=conkSonra]'


async def kaynaklar(pg):
    belge = (D / 'conk-kaynak.md').read_text(encoding='utf-8')
    liste = await pg.evaluate('CONK_SOZLERI')
    bak(len(liste) >= 20 and len({k['soz'] for k in liste}) == len(liste), 'Eksik veya yinelenen söz')
    bak(len({k['elif'] for k in liste}) == len(liste), 'Elif’in karşılığı yineleniyor.')
    for sira, k in enumerate(liste, 1):
        baslik = f"### {k['yazar']} · {k['eser']}\n\n{k['yil']} · "
        bak(0 < k['yil'] < 1929 and baslik in belge, f'Künye hatası · {sira}')
        bolum = belge.split(baslik)[1].split('###')[0]
        bak('[Metin](https://' in bolum and '[Yayın kaydı](https://' in bolum and
            f'{sira:02}' in bolum.split('Cönk yaprakları · ')[1], f'Kaynak eksik · {sira}')
    return len(liste)


async def isaretle(pg, sira):
    await ID['sec'](pg, f'conk_{sira}', 1)
    bak(await pg.evaluate("""i=>G.conk.secili===i && G.conk.okunan.includes(i) &&
        JSON.stringify(kayitOku().conk)===JSON.stringify(G.conk)""", sira-1), 'İşaret kaydedilmedi.')
    bak(await pg.locator('.conkYaprak.isaretli').count() == 1, 'İşaret görünmüyor.')


async def topla(pg):
    bak(not await uygula(pg, 'conk') and not await pg.locator('.conkYaprak').count(),
        'İlk gün defter dolu.')
    await kapat(pg)
    await pg.evaluate(ID['GUNE'], 8)
    bak(await pg.evaluate("G.conk.bulunan[0].anahtar==='sabah8' && !Conk.bul('sabah8')"),
        'İlk yaprak kayıp veya aynı sabah tekrarlanabiliyor.')
    await uygula(pg, 'conk')
    await isaretle(pg, 1)
    once = await pg.evaluate('G.conk')
    await ID['yenile'](pg)
    bak(await pg.evaluate('G.conk') == once, 'Yüklemede sözler veya işaret değişti.')
    await uygula(pg, 'rehber')
    await pg.tap('[data-git=edebiyat]')
    await pg.tap('[data-git=kisi_gurkan]')
    await islem(pg, 'tanis_gurkan').tap()
    await islem(pg, 'sec_gurkan_1').tap()
    await kapat(pg)
    gun = await pg.evaluate("""async()=>{
      bak(G.conk.bulunan.at(-1).anahtar==='kisigurkan','Komşu kararı yaprak vermedi');
      const dolu=()=>G.conk.bulunan.length===CONK_SOZLERI.length;
      while(!G.bitti && !dolu() && G.gun<=30) {
        const id=G.ajanda.kucuk;
        if(id && !G.ajanda.bitti[id]) {
          await kapiIs('kucuk',[],G.gun);
          await ad(24);
        }
        if(dolu()) break;
        await Yol.takvim({duel:12,ek:'hep',kira:'kacin'});
        await ad(30);
      }
      ciz();
      const keys=G.conk.bulunan.map(k=>k.anahtar);
      bak(!G.bitti && G.gun<=30 && dolu() && new Set(keys).size===keys.length &&
        keys.some(k=>k.startsWith('olay')),'Bir ayda toplanamadı · '+keys);
      return G.gun;
    }""")
    print(f'GEÇTİ · {gun}. gün Cönk doldu. Sabahlar, komşu kararı, olaylar ve kayıt.', flush=True)


async def sayfalar(pg, n, cikti):
    await uygula(pg, 'conk')
    bak(await pg.locator('.conkYaprak.isaretli').count() == 1, 'Yüklemede işaretli sayfa açılmadı.')
    ilk = await pg.evaluate('[durum(),G.conk]')
    for w, h in [(320,568), (844,390), (720,800), (1280,800), (390,844)]:
        await pg.set_viewport_size({'width':w, 'height':h})
        await pg.evaluate('async()=>{boyutla(); ciz(); await document.fonts.ready;}')
        for i in range(n):
            await pg.evaluate("""i=>{
              const k=CONK_SOZLERI[i],p=document.querySelector('.conkYaprak'),alan=$('telIcerik');
              bak(+p.dataset.sira===i+1 && p.querySelector('blockquote').textContent===k.soz &&
                  p.querySelector('strong').textContent===k.yazar &&
                  p.querySelector('cite').textContent===k.eser+' · '+k.yil+' · Türkçe',
                  'Söz veya künye uyuşmuyor · '+(i+1));
              bak(alan.scrollWidth<=alan.clientWidth+1 && p.scrollWidth<=p.clientWidth+1 &&
                  p.getBoundingClientRect().width>0,'Yaprak taşıyor · '+(i+1)+' · '+innerWidth);
              const oku=alan.querySelector('[data-islem]');
              if(oku) bak(oku.getBoundingClientRect().bottom<=alan.getBoundingClientRect().bottom+1,
                  'Düğme ekran dışında · '+(i+1)+' · '+innerWidth);
            }""", i)
            if cikti and i == 7:
                await pg.locator('#defterPencere').screenshot(path=cikti/f'panel{w}.png')
            if cikti and w == 390:
                await pg.locator('.conkYaprak').screenshot(path=cikti/f'{i+1:02}.png')
            await pg.locator(SONRA).evaluate('b=>b.click()')
    bak(await pg.evaluate('[durum(),G.conk]') == ilk, 'Sayfa çevirmek ücret veya işaret koydu.')
    eski = await pg.evaluate("Conk.soz('dagit')")
    await pg.tap(SONRA)
    await isaretle(pg, 2)
    sonlar = await pg.evaluate("['dagit','baskan','kac'].map(Conk.soz)")
    bak(eski != sonlar[0] and len(set(sonlar)) == 3 and all(sonlar),
        'İşaret veya son değiştiğinde Elif’in yanıtı aynı kaldı.')
    await kapat(pg)
    print(f'GEÇTİ · {n} söz ve künye, beş çözünürlük, ücretsiz gezinme, üç ayrı karşılık', flush=True)


async def bitir(pg):
    await pg.evaluate("async()=>{await Yol.kopruye('evet',true); ciz();}")
    await uygula(pg, 'conk')
    await pg.tap(SONRA)
    await isaretle(pg, 3)
    await pg.tap(SONRA)
    await pg.tap('[data-git=conkIsaret]')
    bak(await pg.locator('.conkYaprak').get_attribute('data-sira') == '3', 'İşaretli sayfa kayıp.')
    await kapat(pg)
    await pg.evaluate("async()=>{await Yol.ebediye('izin'); ciz();}")
    await pg.tap('#kuleye')
    await pg.evaluate("""async()=>{
      for(let i=0;i<1200 && !Panel.coz;i++) await ad();
      bak(G.kule?.kat===0 && Panel.coz,'Giriş katına varılamadı');
      ciz();
    }""")
    await uygula(pg, 'conk')
    await pg.tap(SONRA)
    bak(await pg.locator('.conkYaprak').get_attribute('data-sira') == '4'
        and not await pg.evaluate(TEL['ETIKET']), 'Çevrimdışı okuma veya işlem sınırı bozuk.')
    await kapat(pg)
    await pg.evaluate("""async()=>{
      const karsilik=Conk.soz('dagit'),k=CONK_SOZLERI[2],de=de2;
      let duyuldu=0;
      de2=(kim,metin,...s)=>{
        if(kim==='elif' && metin===karsilik) duyuldu++;
        return de(kim,metin,...s);
      };
      try {
        POL.sira=[(i,a)=>['makbuz','liste','zil','kurul','kadran','dagit','onay'].find(a)];
        await ad(4); await cevap(); await Yol.dokum();
      } finally {de2=de;}
      const kagit=$('kagit').textContent;
      bak(G.kule.son==='dagit' && duyuldu===1 && karsilik.includes(k.elif) &&
          kagit.includes(karsilik) && kagit.includes(k.soz) && kagit.includes(k.yazar) &&
          G.conk.okunan.join(',')==='0,1,2','Elif veya dekont seçilen sözü unuttu');
    }""")


async def main(cikti):
    hatalar = []
    if cikti:
        cikti.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as pw:
        br = await pw.chromium.launch()
        try:
            pg = await br.new_page(viewport={'width':390,'height':844}, has_touch=True,
                                   is_mobile=True, device_scale_factor=1)
            pg.set_default_timeout(8000)
            pg.on('pageerror', lambda e: hatalar.append(str(e)))
            await pg.add_init_script(TEL['YOLLAR']['AY']['TOHUM'])
            await TEL['basla'](pg)
            n = await kaynaklar(pg)
            await topla(pg)
            await sayfalar(pg, n, cikti)
            await bitir(pg)
            bak(not hatalar, str(hatalar[:3]))
            print('GEÇTİ · iki kıyıda bir dakika, Kule’de okuma, son konuşma ve dekont', flush=True)
        except Exception as hata:
            print('HATA', hata, hatalar[:3], flush=True)
            raise
        finally:
            await br.close()


if __name__ == '__main__':
    asyncio.run(main(Path(sys.argv[1]) if len(sys.argv)>1 else None))
