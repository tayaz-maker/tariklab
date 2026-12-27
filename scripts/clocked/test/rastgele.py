"""Ayrı tohumlarla her perdede 500 koşu. python3 test/rastgele.py

İlk iki perdede üç rastgele ziyaret, üçüncüde girişten son karara kadar.
Bir hatayı yinelemek için python3 test/rastgele.py --perde 2 --tohum 41
"""
import argparse
import asyncio
from collections import Counter
from pathlib import Path
from runpy import run_path

from playwright.async_api import async_playwright


D = Path(__file__).resolve().parent
YOLLAR = run_path(str(D / 'yollar.py'))


async def grup(pg, perde, ilk, adet, hatalar):
    toplam = Counter()
    konusan = set()
    for bas in range(ilk, ilk+adet, 20):
        n = min(ilk+adet-bas, 20)
        urun = pg.evaluate('a=>Rastgele.grup(a)', [perde, bas, n])
        try:
            satirlar = await asyncio.wait_for(urun, 150)
        except TimeoutError as e:
            raise RuntimeError(f'Takılma · perde {perde}, tohumlar {bas}–{bas+n-1}') from e
        if hatalar:
            raise RuntimeError(f'Çökme · perde {perde}, tohumlar {bas}–{bas+n-1} · {hatalar}')
        for satir in satirlar:
            konusan.update(satir.pop('konusan'))
            toplam[satir.pop('son')] += 1
            toplam.update(satir)
            toplam['kosu'] += 1
        if toplam['kosu'] % 100 == 0:
            print(f"Perde {perde} · {toplam['kosu']}/{adet} · {toplam['pano']} seçim", flush=True)
    if toplam['kosu'] != adet or toplam['pano'] < adet:
        raise RuntimeError('Eksik koşu veya seçim.')
    if perde == 3 and adet >= 500 and not all(toplam[s] for s in ('dagit','baskan','kac')):
        raise RuntimeError('Üç Kule sonuna da ulaşılamadı.')
    print(f'GEÇTİ · perde {perde} · {dict(toplam)} · {len(konusan)} ayrı konuşmacı veya belge', flush=True)


async def ana():
    sec = argparse.ArgumentParser(description=__doc__)
    sec.add_argument('--perde', type=int, choices=[1,2,3])
    sec.add_argument('--tohum', type=int)
    a = sec.parse_args()
    hatalar = []
    async with async_playwright() as pw:
        br = await pw.chromium.launch()
        try:
            pg = await br.new_page(viewport={'width':640,'height':360})
            pg.on('pageerror', lambda e: hatalar.append(str(e)))
            pg.on('crash', lambda _: hatalar.append('Chromium sayfası çöktü'))
            await pg.add_init_script(YOLLAR['AY']['TOHUM']+';window.requestAnimationFrame=()=>0')
            await YOLLAR['hazirla'](pg)
            await pg.add_script_tag(path=str(D/'rastgele.js'))
            havuz = await asyncio.wait_for(pg.evaluate('() => Rastgele.hazirla()'), 300)
            print(f'Gerçek kayıtlar · {havuz[0]} mahalle günü, {havuz[1]} Ebediye günü, '
                  f'{havuz[2]} Kule girişi', flush=True)
            for perde in ([a.perde] if a.perde else [1,2,3]):
                await grup(pg, perde, a.tohum or 1, 1 if a.tohum is not None else 500, hatalar)
        except Exception as hata:
            print('HATA', hata, flush=True)
            raise
        finally:
            await br.close()
    if hatalar:
        raise RuntimeError('\n'.join(hatalar))
    print('GEÇTİ · çökme 0, takılma 0, eksi veya geçersiz saat 0, çıkışsız panel 0')


if __name__ == '__main__':
    asyncio.run(ana())
