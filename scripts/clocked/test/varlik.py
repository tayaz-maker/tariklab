"""Teslim paketi bütçesi, piksel ölçüleri ve görselsiz açılış."""
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

kok = Path(__file__).resolve().parents[1]
oyun = kok/'oyun'
dosyalar = list((oyun/'assets').glob('*.webp'))
boyut = sum(p.stat().st_size for p in dosyalar)
assert boyut <= 6_000_000
for p in dosyalar:
    portre = p.name.startswith('p_')
    with Image.open(p) as im:
        assert im.format == 'WEBP'
        assert im.size == ((448,448) if portre else (1120,630)), p.name
        im.load()
    assert p.stat().st_size <= (30000 if portre else 160000), p.name
print(len(dosyalar),'WebP,',boyut,'bayt')
with sync_playwright() as pw:
    b = pw.chromium.launch()
    for eksik in (False,True):
        pg = b.new_page()
        hatalar = []
        pg.on('pageerror', lambda e: hatalar.append(str(e)))
        def yerel(r):
            if not r.request.url.startswith(('file:', 'data:', 'blob:')):
                hatalar.append('Dış istek '+r.request.url)
                r.abort()
            elif eksik and '.webp' in r.request.url: r.abort()
            else: r.continue_()
        pg.route('**/*', yerel)
        pg.goto((oyun/'index.html').as_uri())
        # V3, kapağın ardından kalan görselleri üçer üçer indirir.
        pg.wait_for_function("Yukle.serbest && !Yukle.sira.length && !Yukle.inen")
        siralar=pg.evaluate("""()=>[Yukle.once,Object.keys(IMG),
            performance.getEntriesByType('resource').filter(r=>r.name.endsWith('.webp'))
              .map(r=>r.name.split('/').pop().slice(0,-5))]""")
        assert len(siralar[0]) == len(set(siralar[0])) == len(dosyalar)
        assert set(siralar[1]) == set(siralar[0])
        if not eksik and siralar[2]: assert siralar[0] == siralar[2], siralar[2]
        pg.evaluate("elle=true;Ses.basla=()=>{};void oyunuAc()")
        sonuc=pg.evaluate("""async()=>{
          for(let i=0;i<65;i++){adim(1/60);await null;}
          ciz();
          return [Panel.acik, !!document.querySelector('#pYuz canvas'),
            Object.entries(IMG).filter(([ad,im])=>!im.hazir).map(([ad])=>ad)];
        }""")
        assert sonuc[:2] == [True,eksik], sonuc
        if not eksik: assert not sonuc[2], sonuc[2]
        if hatalar: raise RuntimeError(hatalar)
        print('Görselsiz' if eksik else 'Görselli', 'açılış geçti, dış istek yok.')
        pg.close()
    b.close()
