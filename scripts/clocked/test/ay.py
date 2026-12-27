"""Gerçek tarayıcıyla aylık koşu. Örn. python3 test/ay.py ay.jsonl 200
--kanit: her robotu aynı tohumla iki ayrı temiz sayfada karşılaştır.
--tur: RAPOR'daki turu aynı ayarlarla tekrarla. Varsayılan teslim edilen oyundur.
--s-tur: Son ekten sonraki eşleştirilmiş deney.
--ayrinti: günlük en yüksek gerçek saat ve fiyat katsayısını da kaydet.
"""
import argparse
import os
import asyncio
import json
import time
from pathlib import Path
from playwright.async_api import async_playwright

TEST = Path(__file__).resolve().parent
URL = (TEST.parent / 'oyun/index.html').as_uri()
TOHUM = (TEST / 'denge.py').read_text().split('TOHUM = """')[1].split('"""')[0]
KOD = '\n'.join((TEST / ad).read_text() for ad in ['denge_bot.js', 'ay_bot.js'])
ORTA = dict(hata=1.3, duelAcc=.7, cb=[.25,.6])
USTA = dict(hata=.3, duelAcc=.9, cb=[.7,.3])
ROBOT = {
    'dikkatli-acemi': dict(hata=2.2, duelAcc=.5, cb=[.1,.5]),
    'dikkatli-orta': ORTA, 'dikkatli-usta': USTA, 'orta-ek': dict(ORTA,ek='hep'),
    'orta-bilek': dict(ORTA,duel=12), 'karma-usta': dict(USTA,duel=12,ek='hep'),
    'yardimsever-orta': dict(ORTA,komsu=True,sandik=True),
    'yankesici-orta': dict(ORTA,cep=2), 'vurguncu-orta': dict(ORTA,vurgun=2),
    'vurguncu-usta': dict(USTA,vurgun=1), 'kumarbaz': dict(ORTA,kumar=2,kredi='acil'),
    'kacak': dict(ORTA,taksit='kacin',kira='kacin'),
    'tembel': dict(ORTA,mod='tembel'), 'rastgele': dict(ORTA,mod='rastgele'),
    'yankesici-akilli': dict(ORTA,akilli=True),
    'saat-gunu':dict(ORTA,uye=True),
    # Aynı üye, iki akıllı hâliyle: son payı bayramdan sonra yatıran ve ilk gün öne geçen.
    'saat-gunu-gec':dict(ORTA,uye='gec'), 'saat-gunu-on':dict(ORTA,uye='on'),
    'yapilandirmaci':dict(ORTA,bol=True),
    'hatir':dict(ORTA,hatir=True),
    'koprucu': dict(USTA,duel=12,ek='hep',koprucu=True),
    # Fable turu: yolun makul hâlleri. Eskiler bilgi için duruyor.
    'acemi-ek': dict(hata=2.2, duelAcc=.5, cb=[.1,.5], ek='hep'),
    'yardimsever-olculu': dict(ORTA,komsu=True,sandik=True,olculu=True),
    # Mahir Efendi'nin her kâğıdını imzalayanlar. Susan bedeli başkasına bırakır.
    'imzaci-usta': dict(USTA,duel=12,ek='hep',imza='sus'),
    'imzaci-orta': dict(ORTA,ek='hep',imza='sus'),
    'imzaci-iade': dict(ORTA,ek='hep',imza='geri'),
    # Beceriksiz ama yalnız sıkışınca akşam işine giden. Gerçek aceminin en yakın hâli.
    'acemi-ara': dict(hata=2.2, duelAcc=.5, cb=[.1,.5], ek=True),
    # Aynı acemi, bayram duyurusunu (19. gün) okuyup o günden sonra her akşam çalışıyor.
    'acemi-bayram': dict(hata=2.2, duelAcc=.5, cb=[.1,.5], ek=True, ekGun=19),
    'borclu': dict(ORTA,kredi='acil'),  # kumarbazın kumarsız hâli
}

# Bu sıra deney günlüğüdür. Teslim ölçümünde bu tablodan değer okunmaz.
TURLAR = [
    {'recepHafta':7, 'kopruEnflasyon':0, 'bordro':0, 'haciz':[.25,.5], 'bekci':.12, 'ekSans':.4, 'ganimet':.81, 'ganimetTaban':.4},
    {'recepHafta':3},
    {'kopruEnflasyon':.9},
    {'bordro':2},
    {'bekci':.025},
    {'bordro':1},
    {'ekSans':.5},
    {'haciz':[.4,.5]},
    {'haciz':[.28,.5]},
    {'ekSans':.46},
    {'haciz':[.25,.5]},
    {'kopruEnflasyon':.93},
    {'ganimet':.46},
    {'ekSans':.48}
]


# A–K sonundaki kabul edilen ayarlardan başlayarak, her turda tek değişken.
S_TURLAR = [
    {'ekSans':.46, 'kopruEnflasyon':.93, 'ganimet':.46, 'bekci':.025, 'ganimetTaban':.4},
    {'ekSans':.58},
    {'kopruEnflasyon':.85},
    {'ganimet':.78},
    {'ganimetTaban':.69},
    {'ganimet':.86}
]


async def kos(a):
    ayar = {}
    if a.tur is not None:
        for fark in TURLAR[:a.tur + 1]:
            ayar.update(fark)
    if a.ayar:
        ayar.update(json.loads(a.ayar))
    if a.s_tur is not None:
        for fark in S_TURLAR[:a.s_tur + 1]:
            ayar.update(fark)
    ilk,son = map(int,a.tohumlar.split('-')) if a.tohumlar else (1,a.n)
    sira = [(ad,t) for t in range(ilk,son+1) for ad in (a.robot or ROBOT)]
    if a.devam and os.path.exists(a.yol):
        var = {(r['robot'],r['tohum']) for r in map(json.loads,open(a.yol)) if not r.get('hata')}
        sira = [x for x in sira if x not in var]
    if a.kanit:
        sira *= 2
    bas = time.monotonic()
    kayit = {}
    hatalar = []
    async def isci():
        pg = None
        say = 0
        while sira:
            ad,t = sira.pop(0)
            sorun = []
            # Aynı sayfada art arda aylar tarayıcı belleğini şişirir (5 GB'a kadar ölçüldü). Sekiz ayda bir sayfayı yenile.
            say += 1
            if pg and say % 8 == 0:
                await pg.close()
                pg = None
            if not pg:
                pg = await br.new_page(reduced_motion='reduce',viewport={'width':640,'height':360})
                pg.on('pageerror', lambda e: sorun.append(str(e)))
                await pg.add_init_script(TOHUM + ';window.requestAnimationFrame=()=>0')
            try:
                await pg.goto(URL, wait_until='domcontentloaded')
                await pg.add_script_tag(content=KOD)
                # Elle adımda yalnız pikselleri ve CSS animasyonlarını durdur.
                await pg.evaluate("document.body.style.display='none'")
                if ayar:
                    await pg.evaluate("""a=>{
                      for (const [k,v] of Object.entries(a))
                        [P1,ONERI_ELIF,ONERI_TAKVIM,ONERI_KARDES].find(o=>k in o)[k] = v;
                    }""",ayar)
                r = await asyncio.wait_for(pg.evaluate('([s,t])=>ay(s,t)',[ROBOT[ad],t]),150)
                if sorun:
                    r['hata'] = str(sorun)
            except Exception as e:
                r = {'hata':'ZAMAN AŞIMI/ÇÖKME '+repr(e)[:220]}
                await pg.close()
                pg = None
            r.update(robot=ad,tohum=t)
            if r['hata']:
                hatalar.append((ad,t,r['hata']))
                print(hatalar[-1],flush=True)
            if a.kanit: print(ad,t,round(time.monotonic()-bas,1),flush=True)
            if (ad,t) in kayit:
                if kayit[ad,t] != r:
                    hatalar.append((ad,t,'Aynı tohum farklı sonuç'))
            else:
                kayit[ad,t] = r
                if not a.ayrinti:
                    r = {k:v for k,v in r.items() if k not in ('fiyat','zirve')}
                f.write(json.dumps(r,ensure_ascii=False,separators=(',',':'))+'\n')
                f.flush()
                if len(kayit)%len(ROBOT) == 0:
                    print(f'{len(kayit)} koşu, {time.monotonic()-bas:.1f} sn',flush=True)
    async with async_playwright() as p:
        br = await p.chromium.launch()
        with open(a.yol,'a' if a.devam else 'w') as f:
            await asyncio.gather(*(isci() for _ in range(a.isci)))
        await br.close()
    print(len(kayit), 'çift' if a.kanit else 'koşu', len(hatalar), 'hata',round(time.monotonic()-bas,1),'sn')
    if hatalar:
        raise SystemExit(1)

if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('yol')
    cli.add_argument('n',type=int)
    cli.add_argument('robot',nargs='*')
    cli.add_argument('--kanit',action='store_true')
    cli.add_argument('--isci',type=int,default=5)
    cli.add_argument('--devam',action='store_true',help='Dosyada olan koşuları atla, kalanını ekle')
    cli.add_argument('--ayar',help='JSON: ONERI_ değerlerini bu koşu için değiştir')
    cli.add_argument('--tohumlar',help='ilk-son, örn. 41-100')
    deney = cli.add_mutually_exclusive_group()
    deney.add_argument('--tur',type=int,choices=range(len(TURLAR)))
    deney.add_argument('--s-tur',type=int,choices=range(len(S_TURLAR)))
    cli.add_argument('--ayrinti',action='store_true')
    args = cli.parse_args()
    if args.n < 1 or args.isci < 1 or set(args.robot)-ROBOT.keys() or len(set(args.robot))!=len(args.robot):
        cli.error("Robot adı, tohum veya işçi sayısı geçersiz.")
    asyncio.run(kos(args))
