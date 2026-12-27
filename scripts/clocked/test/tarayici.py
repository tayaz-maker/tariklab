"""python3 test/tarayici.py [chromium firefox webkit] [--tohum 1]
Yerel dosya, her motor için ayrı geçici profil. Yollar ve seçimler rota.js'den.
"""
import argparse
import asyncio
from pathlib import Path
import runpy
import time

from playwright.async_api import async_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer

D = Path(__file__).resolve().parent
YOLLAR = runpy.run_path(str(D / 'yollar.py'))
KOD = YOLLAR['KOD'] + '\n' + (D / 'tarayici.js').read_text()
URL, TOHUM = YOLLAR['AY']['URL'], YOLLAR['AY']['TOHUM']
MOTOR = ('chromium','firefox','webkit')


async def oyna(pw, motor, tohum, yol):
    an = time.monotonic()
    hata = []
    asama = 'başlatma'
    def yaz(*s):
        print(motor, f'{time.monotonic()-an:.1f} sn', *s, flush=True)
    async def ac():
        pg = await ctx.new_page()
        pg.on('pageerror', lambda e: hata.append(str(e)))
        pg.on('crash', lambda _: hata.append('Sekme çöktü'))
        pg.set_default_timeout(25000)
        await pg.goto(URL, wait_until='domcontentloaded', timeout=60000)
        await pg.wait_for_function('typeof Sekme!=="undefined" && Sekme.izin() && IMG.kapak.hazir')
        await pg.add_script_tag(content=KOD)
        await pg.evaluate('n=>Tarayici.kur(n)',tohum)
        return pg
    async def adim(ad, *bilgi):
        nonlocal asama
        asama=ad
        sonuc = await asyncio.wait_for(pg.evaluate(f'a=>Tarayici.{ad}(...a)',list(bilgi)),180)
        if hata:
            raise RuntimeError(hata)
        return sonuc

    br = None
    try:
        # Başsız Firefox'ta ses aygıtı yoktur. Sessiz arka uç verilmezse WebAudio hiç başlamaz; oyunla ilgisi yok.
        ek = {'firefox_user_prefs': {'media.autoplay.default': 0, 'media.autoplay.blocking_policy': 0,
              'media.autoplay.block-webaudio': False, 'media.cubeb.backend': 'null',
              'media.block-autoplay-until-in-foreground': False, 'media.autoplay.enabled.user-gestures-needed': False}} if motor == 'firefox' else {}
        br = await getattr(pw,motor).launch(timeout=150000, **ek)
        yaz(br.version,'file://', 'tohum',tohum)
        ctx = await br.new_context(has_touch=True, viewport={'width':390,'height':844},
                                   reduced_motion='reduce')
        await ctx.add_init_script(TOHUM)
        pg = await ac()
        asama='açılış'
        await pg.locator('#isim').fill('Ömür')
        await pg.locator('#basla').tap()
        await adim('acilis')
        # Önce ortamı yokla: oyundan bağımsız, boş bir ses bağlamı bu makinede çalışıyor mu?
        ortam = await pg.evaluate("""async () => { const c = new (window.AudioContext || window.webkitAudioContext)();
          await Promise.race([c.resume(), new Promise(r => setTimeout(r, 1500))]); await new Promise(r => setTimeout(r, 300));
          const s = c.state; c.close(); return s; }""")
        if ortam == 'running':
            hz, tepe = await adim('ses')
            yaz('açılış, WebAudio',hz,'Hz, tepe',tepe)
        else:
            yaz('SES ATLANDI · bu makinede ses aygıtı yok, boş bağlam da', ortam, '· oyunun sesi bu motorda sınanmadı')
        asama='dokunma'
        await pg.locator('#pSec button').tap()
        await adim('sokak')
        await pg.locator('#hi').tap()
        await pg.locator('#bE').tap()
        dokunma=await adim('evde')
        await pg.locator('#pSec button').filter(has_text='Dışarı çık').tap()
        paket=await adim('ilkGun')
        yaz(dokunma,'dokunma, tam gün,',paket,'paket')
        asama='Dakkafon ve Atlas'
        saat=await pg.evaluate('[G.dk,G.t,G.yasanan]')
        await pg.locator('#telefonAc').tap()
        await pg.locator('#telMenu [data-uygulama="hesap"]').tap()
        await pg.locator('#defterPencere[open][data-sayfa="hesap"]').wait_for()
        await pg.keyboard.press('KeyM')
        await pg.locator('#defterPencere[open][data-sayfa="atlas"]').wait_for()
        await pg.locator('#defterKapat').tap()
        if await pg.evaluate('durak || Dakka.acik') or saat!=await pg.evaluate('[G.dk,G.t,G.yasanan]'):
            raise RuntimeError('Dakkafon zaman veya duraklama hatası')
        yaz('dokunarak Hesap, M ile Atlas, süre korundu')
        # Otomatik sabah kaydı doğrulandı. Menüden bırak ve sekmeyi gerçekten kapat.
        asama='kapanış'
        await pg.locator('#durB').tap()
        await pg.locator('#birak').tap()
        once=await adim('kayit')
        await pg.close()
        asama='yeniden açma'
        pg=await ac()
        if await adim('kayit') != once:
            raise RuntimeError('Kayıt açılışta değişti')
        await pg.locator('#devam').tap()
        if await adim('devam') != once:
            raise RuntimeError('Devam hesabı değişti')
        yaz('sekmeyi kapatıp devam, 2. gün,',round(once[2],2),'saat')
        gun=await adim('kopru')
        yaz('köprü',gun,'. gün')
        sure=await adim('ebediye',yol)
        yaz('Ebediye',sure,'gün, yol',yol)
        son, sahne=await adim('kule',yol)
        yaz('Kule',son,',',sahne,'sahne, son dekont GEÇTİ')
        return True
    except Exception as e:
        yaz('HATA',asama,repr(e)[:750],hata[:3])
        return False
    finally:
        if br:
            await br.close()


async def kos(sec):
    bas=time.monotonic()
    async with async_playwright() as pw:
        sonuclar=await asyncio.gather(*(oyna(pw,m,sec.tohum,sec.yol) for m in sec.motor))
    print(f'{sum(sonuclar)}/{len(sonuclar)} motor · {time.monotonic()-bas:.1f} sn')
    if not all(sonuclar):
        raise SystemExit(1)


if __name__ == '__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('motor',nargs='*',default=MOTOR)
    cli.add_argument('--tohum',type=int,default=1)
    cli.add_argument('--yol',choices=['izin','sahte','nobet'],default='izin')
    sec=cli.parse_args()
    if set(sec.motor)-set(MOTOR):
        cli.error('Motorlar: chromium, firefox, webkit')
    asyncio.run(kos(sec))
