"""Nezaret, kayıt ve tanık sahneleri. Kullanım: python3 test/nezaret.py

Önceki akşamı hazırlar. Ardından oyunun kapılarını, zamanlama çubuklarını,
panellerini ve kendi yazdığı kayıtları kullanır. Görüşmelerdeki iki düğme de
Chromium'da tıklanır. Yatay telefonun tam ekran gün perdesi de sınanır.
"""
import asyncio
from pathlib import Path
import runpy

from playwright.async_api import async_playwright

ORTAK = runpy.run_path(str(Path(__file__).with_name('perde1-dikkatli.py')))
BOT = str(ORTAK['KOK'] / 'test/denge_bot.js')

HAZIRLA = r"""() => {
  elle = true;
  Ses.basla = () => {};
  __tohum(37);
  window.dogrula = (kosul, mesaj) => {
    if (!kosul) throw Error(mesaj + ' | ' + [G?.gun, G?.dk, G?.hiz, sahne, Panel.metin].join(' / '));
  };
  window.ilerle = async (kosul, mesaj) => {
    for (let i=0; i<2500 && !kosul() && !G.bitti; i++) await ad();
    dogrula(!G.bitti && kosul(), mesaj);
  };
  dogrula(!SADE, 'Uzun oyun kapalı.');
}"""

AKSAM = r"""async ([gunNo, hapis]) => {
  await oyunuAc({...yeniOyun('Gezgin'), gun:gunNo-1, dk:1321, t:90, gost:90,
                 yedi:true, yardimBitti:true, aranma:hapis ? 4 : 0});
  if (hapis) {
    oy.x = KAPI.depo9.x;
    oy.y = KAPI.depo9.y;
  }
  await ad(2);
  bas('e');
  await ilerle(() => !!Panel.coz, 'Kapı açılmadı.');
  const i = Panel.sc.findIndex(s => s.id === (hapis ? 'g' : 'u'));
  dogrula(i >= 0 && !Panel.sc[i].kapali, 'Vurgun veya uyku seçilemedi.');
  Panel.sec(i);
  if (hapis) {
    dogrula(G.depoIcinde, 'Depo 9 açılmadı.');
    // Üç zamanlama çubuğunda da süreyi kaçır. Yakalanmayı oyun belirler.
    for (const yer of ['ic_depo9','ic_nezaret']) {
      await ilerle(() => !!Panel.coz, 'Vakit Zabıtası bekleniyordu.');
      dogrula(Panel.kim === KIM.zabita && icGorunum() === yer, 'Yakalanmadı.');
      Panel.sec(0);
    }
  }
  await ilerle(() => !!Panel.coz, 'Tanık gelmedi.');
  dogrula(G.gun === gunNo && G.sabahHapis === hapis, 'Sabah bilgisi yanlış.');
  if (hapis) dogrula(G.ist.har.Ceza === DENGE.HEIST_FINE, 'Ceza yanlış.');
}"""

TANIK = r"""async gunNo => {
  const [kim, yer] = {9:['kadir','ic_saatci'], 16:['muhtar','ic_muhtar'],
                      23:['vadeci','ic_depo9']}[gunNo];
  dogrula(Panel.acik && Panel.coz && Panel.kim === KIM[kim] &&
          icGorunum() === yer && G.mesgul, 'Yanlış tanık veya sahne.');
  const dk = G.dk, t = G.t;
  await ad(60);
  dogrula(G.hiz === 1 && Math.abs(G.dk-dk-1)<1e-6 && Math.abs(t-G.t-1/60)<1e-6,
          'Tanıkla konuşurken saat normal hızda akmıyor.');
  ciz();
  dogrula(!$('perde').classList.contains('ac') && !$('panel').hidden, 'Gün perdesi açık.');
  return Panel.kim.ad;
}"""

SABAH = r"""async ([gunNo, hapis]) => {
  await ilerle(() => !G.akar, 'Sabah kaydı oluşmadı.');
  const k = kayitOku();
  dogrula(k?.gun === gunNo && k.hiz === 1 && k.sabahHapis === hapis &&
    k.depoIcinde === false && k.izler[gunNo] && k.izler[gunNo] === G.izler[gunNo],
    'Sabah kaydında hız, tanık, depo veya nezaret yanlış.');
  dogrula(k.dk >= 360 && k.dk < 420, 'Sabah saati beklenmiyordu.');
  if (!hapis) {
    await ilerle(serbest, 'Evden çıkamadı.');
    dogrula(G.hiz === 1 && G.akar, 'Sabah saat hızı yanlış.');
  }
  return k.dk;
}"""

AC = r"""async hapis => {
  const k = kayitOku();
  dogrula(k?.sabahHapis === hapis && k.depoIcinde === false && !$('devam').hidden,
          'Devam kaydı eksik veya Depo 9 açık kaldı.');
  $('devam').click();
  await null; await null;
  dogrula(G.gun === 9 && G.dk === k.dk && G.t === k.t && G.akar && !G.depoIcinde,
          'Yüklerken kayıt değişti.');
  ciz();
  if (hapis) {
    dogrula(G.mesgul && !serbest() && icGorunum() === 'ic_nezaret' && G.durum === 'nezaret',
            'Sabah kaydı cezayı atladı.');
  } else {
    dogrula(serbest() && G.hiz === 1 && G.dk >= 720 && G.izler[9], 'Ceza tekrar başladı.');
  }
}"""

OGLE = r"""async () => {
  const sabah = kayitOku();
  dogrula(sabah.sabahHapis, 'Sabah nezaret kaydı bekleniyordu.');
  await ilerle(serbest, 'Nezaret bitmedi.');
  const ogle = kayitOku();
  dogrula(G.gun === 9 && G.hiz === 1 && G.akar && !G.sabahHapis && !G.depoIcinde &&
          G.dk >= 720 && G.dk < 731 && !icGorunum(), 'Öğlen serbest kalmadı.');
  dogrula(ogle.gun === 9 && ogle.dk >= 720 && ogle.dk <= G.dk && ogle.hiz === 1 &&
          ogle.depoIcinde === false && ogle.sabahHapis === false &&
          ogle.izler[9] === sabah.izler[9], 'Çıkış kaydı hatalı.');
  dogrula(Math.abs((sabah.t-ogle.t)*60-(ogle.dk-sabah.dk)) < 1e-6,
          'Nezarette geçen süre koldan yanlış düştü.');
  return {dk:ogle.dk, t:ogle.t, elifSaat:ogle.elifSaat, saat:saatYaz(ogle.dk)};
}"""


async def yukle(pg, hapis):
    await pg.reload()
    await pg.add_script_tag(path=BOT)
    await pg.evaluate(HAZIRLA)
    await pg.evaluate(AC, hapis)


async def dene(br, gun, hapis=False, geri=False):
    hatalar = []
    pg = await ORTAK['yeni_sayfa'](br, hatalar)
    try:
        await pg.goto(ORTAK['URL'])
        await pg.add_script_tag(path=BOT)
        await pg.evaluate(HAZIRLA)
        await pg.evaluate(AKSAM, [gun, hapis])
        for genislik, boy in [(640, 360), (390, 844)]:
            await pg.set_viewport_size({'width': genislik, 'height': boy})
            ad = await pg.evaluate(TANIK, gun)
            await pg.locator('#pSec button').click(timeout=3500)
        await pg.evaluate(SABAH, [gun, hapis])
        if hapis:
            if geri:
                await yukle(pg, True)
            ogle = await pg.evaluate(OGLE)
            await yukle(pg, False)
        if hatalar:
            raise RuntimeError('\n'.join(hatalar))
        print(f'{gun}. gün | {ad} | yatay ve dikey | 1× | ' +
              (('kayıttan' if geri else 'kesintisiz') + ' çıkış ' + ogle['saat']
               if hapis else 'evde uyku'), flush=True)
        if hapis:
            return ogle
    finally:
        await pg.context.close()


async def main():
    async with async_playwright() as pw:
        br = await pw.chromium.launch()
        try:
            for gun in (9, 16, 23):
                await dene(br, gun)
            kesintisiz = await dene(br, 9, hapis=True)
            tekrar = await dene(br, 9, hapis=True, geri=True)
            if kesintisiz != tekrar:
                raise RuntimeError(f'Çıkış kayıtları farklı: {kesintisiz} / {tekrar}')
            print('3/3 tanık | 2/2 nezaret | çıkış saatleri ve iki kol aynı | 0 tarayıcı hatası')
        finally:
            await br.close()


if __name__ == '__main__':
    asyncio.run(main())
