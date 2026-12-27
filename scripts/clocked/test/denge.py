"""CLOCKED denge koşucusu. Kullanım: python3 denge.py <çıktı.jsonl> <tohum sayısı> [robot adları...]
Her robot, her tohumla gerçek oyunu tarayıcıda baştan sona oynar. Aynı tohum aynı haftayı verir."""
import asyncio, json, os, sys, time
import pathlib
KOK = pathlib.Path(__file__).resolve().parent.parent
from playwright.async_api import async_playwright

USTA = dict(hata=0.3, duelAcc=0.9, cb=[0.7, 0.3])
ORTA = dict(hata=1.3, duelAcc=0.7, cb=[0.25, 0.6])
ACEMI = dict(hata=2.2, duelAcc=0.5, cb=[0.1, 0.5])
ROBOT = {
    # dikkatli: dürüst çalışır, yer, gücü yeterse öder
    'dikkatli-orta': dict(ORTA), 'dikkatli-usta': dict(USTA), 'dikkatli-acemi': dict(ACEMI),
    'tembel': dict(ORTA, mod='tembel'), 'rastgele': dict(ORTA, mod='rastgele'),
    # yol başına bir tane
    'yardimsever': dict(ORTA, komsu=True, sandik=True),
    'kumarbaz': dict(ORTA, kumar=2, kredi='acil'),
    'borclu': dict(ORTA, kredi='acil'),
    'ek-isci': dict(ORTA, ek='hep'),
    'bilekci-6': dict(ORTA, duel=6), 'bilekci-12-usta': dict(USTA, duel=12), 'bilekci-12-orta': dict(ORTA, duel=12),
    'yankesici-orta': dict(ORTA, cep=2), 'yankesici-usta': dict(USTA, cep=2),
    'vurguncu-temkinli': dict(ORTA, vurgun=1, vurgunEsik=62), 'vurguncu-orta': dict(ORTA, vurgun=2), 'vurguncu-usta': dict(USTA, vurgun=1),
    # açgözlü: en kârlı düğmelere tekrar tekrar basar
    'acgozlu-hepsi': dict(USTA, cep=2, duel=12, vurgun=1, icecek=True),
    'kacak': dict(ORTA, taksit='kacin', kira='kacin'),
    'son-gun-kredi': dict(ORTA, kredi=[5, 6], sabahKredi=[7], taksit='kacin', kira='kacin'),
    'imece-sagan': dict(ORTA, bagis=[1, 2], sandik=True, komsu=True),
    'vadeciyle-kapisan': dict(USTA, taksit='kapis'),
    'ac-gezen': dict(ORTA, yemek=False),
}
TOHUM = """(()=>{let s=1;window.__tohum=n=>{s=(n*2654435761)>>>0||1};Math.random=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})()"""


async def isci(br, kuyruk, cikti, sayac):
    pg = None
    while kuyruk:
        ad, tohum = kuyruk.pop(0)
        if pg is None:
            pg = await (await br.new_context(viewport={'width': 640, 'height': 360})).new_page()
            await pg.add_init_script(TOHUM)
            await pg.goto((KOK / 'oyun/index.html').as_uri() + ('?sade=1' if os.environ.get('SADE') else ''))
        else:
            await pg.reload()   # her koşu temiz sayfada: önceki koşudan durum sızmaz
        await pg.wait_for_function("typeof oyunuAc==='function'")
        await pg.add_script_tag(path=str(KOK / 'test/denge_bot.js'))
        try:
            r = await asyncio.wait_for(pg.evaluate("([s,t])=>hafta(s,t)", [ROBOT[ad], tohum]), 150)
        except Exception as e:
            r = {'hata': 'ZAMAN AŞIMI/ÇÖKME ' + repr(e)[:160]}
            try: r['durum'] = await asyncio.wait_for(pg.evaluate("G&&[G.gun,G.dk|0,+G.t.toFixed(1),G.mesgul,sahne,(Panel.metin||'').slice(0,50),G.durum,oy.x|0,oy.y|0]"), 5)
            except Exception: pass
            await pg.context.close(); pg = None
        r.update(robot=ad, tohum=tohum); cikti.write(json.dumps(r, ensure_ascii=False) + '\n'); cikti.flush()
        sayac[0] += 1
        if sayac[0] % 20 == 0: print(f'{sayac[0]} koşu, {time.time()-sayac[1]:.0f} sn', flush=True)


async def main():
    yol, n = sys.argv[1], int(sys.argv[2]); adlar = sys.argv[3:] or list(ROBOT)
    kuyruk = [(a, t) for t in range(1, n + 1) for a in adlar]
    async with async_playwright() as p:
        br = await p.chromium.launch()
        with open(yol, 'a') as f:
            s = [0, time.time()]
            await asyncio.gather(*[isci(br, kuyruk, f, s) for _ in range(2)])
        await br.close()

asyncio.run(main())
