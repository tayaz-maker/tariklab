"""Perde 1, dikkatli oyuncu. Kullanım: python3 test/perde1-dikkatli.py [tohum ...]
Otuz günü kesintisiz oynar. Ardından her sabah kaydını ayrı bir sayfada açar.
Oyun durumuna yazmaz. Yürüyüş, kapılar ve paneller denge robotuyla ortaktır.
"""
import argparse
import asyncio
import json
from pathlib import Path

from playwright.async_api import async_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer

KOK = Path(__file__).resolve().parent.parent
URL = (KOK / 'oyun/index.html').as_uri()
TOHUM = (KOK / 'test/denge.py').read_text().split('TOHUM = """')[1].split('"""')[0]

OYNA = r"""async tohum => {
  if (SADE) throw Error('Uzun oyun kapalı.');
  elle = true;
  Ses.basla = () => {};
  __tohum(tohum);
  HATA = .3;
  const strateji = {duel:12, ek:'hep', kredi:'acil'};
  POL = {duel:.9, cb:[.7,.3], mod:null, temel:[
    (ids, acik) => acik('kir') ? 'kir' : undefined,
    ...temel(strateji)
  ]};
  POL.sira = POL.temel;
  $('basla').click();
  await ad(3);
  await cevap();

  const kayitlar = [], haftalar = [];
  function hata(metin) {
    throw Error(G.gun + '. gün ' + saatYaz(G.dk) + ' | ' + metin +
      ' | ' + fmt(G.t) + ' | ' + (G.neden?.[0] || Panel.metin || ''));
  }
  async function dokum() {
    for (let i=0; i<2400 && (mod !== 'son' || $('sonAlt').hidden); ++i) await ad();
    if (mod !== 'son' || $('sonAlt').hidden || !G.bitti || G.neden)
      hata('Döküm tamamlanmadı veya saat bitti.');
  }

  for (let d=1; d<=30; ++d) {
    if (G.gun !== d || !serbest() || !G.akar) hata('Sabah açılamadı, beklenen gün ' + d);
    const kayit = localStorage.getItem(KEY), k = JSON.parse(kayit);
    if (!k || k.gun !== d || !(k.t > 0)) hata('Sabah kaydı hatalı.');
    if (d > 1 && !k.ajanda) hata('Olay kaydı eksik.');
    if (d >= 8 && !(k.elifSaat > 0)) hata('Elif’in saati çalışmıyor.');
    kayitlar.push(kayit);
    await gun(strateji);
    dur();
    if (G.neden || G.vurgunGun || G.ebediye) hata('Rota dışına çıktı.');
    if (d % 7 === 0) {
      await dokum();
      const devam = $('haftaya');
      if (G.gun !== d || !devam || !devam.getClientRects().length || devam.disabled)
        hata('Hafta geçiş düğmesi kullanılamıyor.');
      haftalar.push({gun:d, saat:fmt(G.t), baba:fmt(G.baba)});
      devam.click();
      await ad(3);
      await cevap();
    }
  }
  await dokum();
  if (G.aySonu !== true || G.gun !== 30 || G.neden || mod !== 'son')
    hata('Ay sonu kapanışı gelmedi.');
  return {kayitlar, haftalar, anahtar:KEY, kalan:fmt(G.t), paket:G.ist.paket, adim:adimSay};
}"""

GERI = r"""async () => {
  elle = true;
  Ses.basla = () => {};
  const devam = $('devam');
  if (!devam.getClientRects().length || devam.disabled) throw Error('Devam et düğmesi yok.');
  devam.click();
  // Oyun zamanını ilerletmeden okunan kaydı karşılaştır.
  await null; await null; await null;
  if (mod !== 'oyun' || !G || G.bitti || !G.akar || !serbest()) throw Error('Kayıt açılamadı.');
  ciz();
  return JSON.stringify({gun:G.gun,t:G.t,ajanda:G.ajanda,elifSaat:G.elifSaat});
}"""


async def yeni_sayfa(br, hatalar):
    pg = await br.new_page(viewport={'width': 640, 'height': 360})
    pg.on('pageerror', lambda e: hatalar.append(str(e)))
    await pg.add_init_script(TOHUM)
    return pg


async def kos(br, tohum):
    print(f'perde1-dikkatli | tohum {tohum}', flush=True)
    hatalar = []
    pg = await yeni_sayfa(br, hatalar)
    try:
        await pg.goto(URL)
        await pg.add_script_tag(path=str(KOK / 'test/denge_bot.js'))
        sonuc = await asyncio.wait_for(pg.evaluate(OYNA, tohum), 180)
    finally:
        await pg.context.close()

    for h in sonuc['haftalar']:
        print(f"{h['gun']}. gün | kolda {h['saat']} | baba borcu {h['baba']}")
    print(f"30. gün | ay sonu | kolda {sonuc['kalan']} | {sonuc['paket']} paket | {sonuc['adim']} adım")
    if len(sonuc['kayitlar']) != 30 or len(sonuc['haftalar']) != 4:
        raise RuntimeError('Eksik kayıt veya hafta dökümü.')

    dogru = 0
    for gun, ham in enumerate(sonuc['kayitlar'], 1):
        pg = await yeni_sayfa(br, hatalar)
        try:
            # Ayrı bağlam, boş depolama. Yalnızca oyunun yazdığı ham kaydı geri yükle.
            await pg.add_init_script('localStorage.setItem(' + json.dumps(sonuc['anahtar']) +
                                     ', ' + json.dumps(ham) + ');')
            await pg.goto(URL)
            once = json.loads(ham)
            sonra = json.loads(await pg.evaluate(GERI))
            fark = [k for k in ('gun', 't', 'ajanda', 'elifSaat') if once.get(k) != sonra.get(k)]
            if fark:
                hatalar.append(f"{gun}. gün | kayıt değişti | {', '.join(fark)}")
            else:
                dogru += 1
        except Exception as e:
            hatalar.append(f'{gun}. gün | {e}')
        finally:
            await pg.context.close()
    print(f'{dogru}/30 sabah kaydı aynı | {len(hatalar)} hata', flush=True)
    if hatalar:
        raise RuntimeError('\n'.join(hatalar))


async def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('tohum', type=int, nargs='*', default=[1])
    args = parser.parse_args()
    async with async_playwright() as pw:
        br = await pw.chromium.launch()
        try:
            for tohum in args.tohum:
                await kos(br, tohum)
        finally:
            await br.close()


if __name__ == '__main__':
    asyncio.run(main())
