"""Yarım kalan riskli işlemlerin kaydı. Çalıştırma: python3 test/risk.py

Her senaryo ayrı bir tarayıcı bağlamında başlar. Başlangıçta kapının veya
yayanın yanına yerleşilir. Sonraki tüm adımlar tuş, düğme ve sayfa yenilemedir.
Beklerken geçen ömrü ayrıca sayarak kararın net bedelini karşılaştırır.
"""
import asyncio
from pathlib import Path
from runpy import run_path

from playwright.async_api import async_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer

ORTAK = run_path(str(Path(__file__).with_name('perde1-dikkatli.py')))
BOT = str(ORTAK['KOK'] / 'test/denge_bot.js')

HAZIRLA = """() => {
  elle = true;
  Ses.basla = () => {};
  __tohum(37);
  window.bak = (ok, mesaj) => {
    if (!ok) throw Error(mesaj+' | '+[G?.gun, G?.dk, G?.t, sahne, Panel.metin].join(' / '));
  };
  window.bekleKosul = async kosul => {
    for (let i=0; i<2200 && !kosul() && !G.bitti; ++i) await ad();
    bak(!G.bitti && kosul(), 'Beklenen duruma gelinemedi.');
  };
  window.ham = () => JSON.parse(localStorage.getItem(KEY));
  window.bakiye = k => k.t + k.yasanan/60;
  window.esit = (a,b) => Math.abs(a-b) < 1e-6;
  bak(!SADE, 'Sade kipte risk testi çalışmaz.');
}"""

BASLA = """async ([tur,t]) => {
  const gun = tur === 'vadeci' ? 5 : 2;
  const dk = tur === 'vurgun' ? 1330 : 1100;
  await oyunuAc({...yeniOyun('Kurye'), gun, dk, t, gost:t, tohum:481,
                 aranma:1.25, yedi:true, yardimBitti:true});
  kaydet();
  bak(!ham()?.risk && serbest() && G.akar, 'İlk kayıt.');
  // Sabah kaydına dönülürse bu harcama kaybolur.
  ver(1.25, 'Ufak tefek');
  const yer = tur === 'cep' ? halk.find(k=>k.durum==='yuru') :
    KAPI[{vadeci:'ev', vurgun:'depo9'}[tur] || 'kahve'];
  oy.x = yer.x; oy.y = yer.y;
  await ad(2);
  ciz();
  bak(tur === 'cep' ? !!kurban : yakin?.x === yer.x, 'Hedef bulunamadı.');
  return {gun, bakiye:bakiye(G), baba:G.baba, aranma:G.aranma};
}"""

SEC = """async id => {
  await bekleKosul(() => !!Panel.coz);
  Panel.n = 1e6;
  ciz();
  const i = id === null && Panel.sc.length===1 ? 0 : Panel.sc.findIndex(s=>s.id===id);
  bak(i>=0 && !Panel.sc[i].kapali, 'Seçenek yok veya kapalı '+id);
  return i;
}"""

YARIDA = """async ([tur,once]) => {
  // Seçim tamamlandı, henüz bir oyun adımı bile ilerlemedi.
  const k = ham();
  bak(k?.risk === tur && k.gun === once.gun, 'Risk başlamadan kayıt alınmadı.');
  bak(k.ist.har['Ufak tefek'] === 1.25, 'Önceki harcama kayboldu.');
  if (tur === 'kumar') {
    await ad(22);
    bak(!$('para').hidden, 'Para havada değil.');
  } else if (tur === 'recep' || tur === 'vadeci') {
    await bekleKosul(() => Duel.acik && Duel.t > 2);
    bak(Duel.kim === tur && !Duel.bit && Duel.net < 0, 'Kapışma yarıda değil.');
    bak(Duel.bahis === once.bedel, 'Bahis yanlış.');
  } else {
    await ad(60);
    bak(Cubuk.acik && Cubuk.t > 0 && !Cubuk.son, 'Çubuk çalışmıyor.');
  }
  ciz();
  bak(ham()?.risk === tur && !G.bitti, 'İşlem bitmeden risk silindi.');
  if (tur === 'vurgun')
    bak(esit(bakiye(ham()),once.bakiye-DENGE.HEIST_FINE), 'Vurgun cezası kayıttan düşmedi.');
}"""

KONTROL = """async ([tur,once,ikinci]) => {
  const vurgun = tur === 'vurgun';
  const uyari = () => $('bildirim').textContent.includes('Masadan kalkan kaybeder');
  const kontrol = k => {
    bak(k && !k.neden && !k.bitti && esit(once.bakiye-bakiye(k),once.bedel),
        'Koldan yanlış tutar düştü.');
    bak(k.ist.har['Ufak tefek'] === 1.25 && !k.ist.calinan, 'Önceki işlem veya ganimet hatalı.');
    if (tur === 'kumar') {
      bak(k.ist.kumarEl === 1 && k.ist.kumarNet === -8 && k.ist.har.Kumar === 8,
          'Kumar hesabı yanlış.');
    } else if (tur === 'recep' || tur === 'vadeci') {
      bak(k.ist.kayK === 1 && !k.ist.kazK && k.ist.har['Bilek kapışması'] === once.bedel,
          'Kapışma sonucu yanlış.');
      if (tur === 'vadeci') {
        const kalan = (once.baba-once.bedel)*(1+DENGE.MISS_INTEREST);
        bak(k.taksit && esit(k.baba,kalan), 'Vadeci tahsili veya kalan borç yanlış.');
      } else bak(k.kapisma === 1 && k.recepSayi === 1, 'Recep ile el hakkı geri geldi.');
    } else {
      const artis = vurgun ? DENGE.HEAT_HEIST_CAUGHT : DENGE.HEAT_CAUGHT;
      const dusus = k.gun > once.gun ? DENGE.HEAT_DECAY : 0;
      bak(k.ist.har.Ceza === once.bedel && esit(k.aranma,once.aranma+artis-dusus),
          'Ceza veya aranma yanlış.');
      bak(vurgun ? k.vurgunGun === once.gun : k.cep === 1, 'Deneme hakkı geri geldi.');
    }
  };
  if (vurgun && !ikinci) {
    await bekleKosul(() => !!Panel.coz);
    bak(Panel.kim === KIM.zabita && icGorunum() === 'ic_nezaret' && !serbest(),
        'Vurgun sonrası nezaret atlandı.');
  } else {
    await bekleKosul(serbest);
    bak(!Duel.acik && !Cubuk.acik && $('para').hidden && G.akar, 'Yarım oyun sürdü.');
  }
  ciz();
  bak(uyari() === !ikinci, 'Kayıp bildirimi eksik veya ikinci kez gösterildi.');
  kontrol(G);
  if (!vurgun || ikinci) {
    bak(!ham()?.risk && kayitOku(), 'Risk kaydı temizlenmedi.');
    kontrol(kayitOku());
    bak(G.gun === once.gun+(vurgun ? 1 : 0), 'Yüklemede gün değişti.');
    if (vurgun) bak(G.dk >= 720 && G.dk < 731, 'Öğle kaydı açılmadı.');
  }
}"""

OGLE = """async () => {
  await bekleKosul(serbest);
  const k = kayitOku();
  bak(G.gun === 3 && G.dk >= 720 && G.dk < 731 && G.hiz === 1 && G.akar &&
      !G.sabahHapis && !G.depoIcinde && !icGorunum(), 'Öğlen serbest kalmadı.');
  bak(k?.gun === G.gun && k.dk >= 720 && k.dk <= G.dk && !k.sabahHapis &&
      !k.risk && esit(bakiye(k),bakiye(G)), 'Öğlen kaydı yanlış.');
  return saatYaz(k.dk);
}"""

GECIKME = """async i => {
  const s = Panel.sc[i], ilk = bakiye(G);
  bak(!s.b.disabled && G.t > 12.5, 'Bahis baştan kapalı.');
  // Teklif açıkken saat işler. 45 oyun dakikası sonra bahis karşılanamaz.
  await ad(45*60);
  ciz();
  bak(G.t < 12 && G.t > 0, 'Beklerken kol saati işlemedi.');
  s.b.click();
  await ad(60);
  ciz();
  bak(Panel.coz && s.b.disabled && s.m.textContent && !Duel.acik && !ham()?.risk,
      'Yetersiz bakiyeyle kapışma kabul edildi.');
  bak(esit(bakiye(G),ilk) && !G.kapisma && !G.recepSayi && !G.taksit &&
      G.baba===DENGE.FATHER_DEBT, 'Kapanan bahis bedeli veya el hakkı tüketti.');
}"""


async def sec(pg, kimlik):
    i = await pg.evaluate(SEC, kimlik)
    await pg.locator('#pSec button').nth(i).click(timeout=5000)


async def hazirla(pg, tur, saat):
    await pg.goto(ORTAK['URL'])
    await pg.add_script_tag(path=BOT)
    await pg.evaluate(HAZIRLA)
    once = await pg.evaluate(BASLA, [tur, saat])
    await pg.keyboard.press('q' if tur == 'cep' else 'e')
    return once


async def gecikme(br, tur):
    hatalar = []
    pg = await ORTAK['yeni_sayfa'](br, hatalar)
    try:
        await hazirla(pg, tur, 13.9)
        await sec(pg, 'b' if tur == 'recep' else 'u')
        i = await pg.evaluate(SEC, 12 if tur == 'recep' else 'k')
        await pg.evaluate(GECIKME, i)
        if hatalar:
            raise RuntimeError('\n'.join(hatalar))
        print(f'GEÇTİ · {tur} · panel açıkken 12 sa altına inen bahis engellendi.', flush=True)
    finally:
        await pg.context.close()


async def dene(br, tur, bedel):
    hatalar = []
    pg = await ORTAK['yeni_sayfa'](br, hatalar)
    try:
        once = await hazirla(pg, tur, 90)
        once['bedel'] = bedel
        yollar = {'kumar':['k'], 'recep':['b', bedel], 'vadeci':['u', 'k'],
                  'vurgun':['g'], 'cep':[]}
        for kimlik in yollar[tur]:
            await sec(pg, kimlik)
        await pg.evaluate(YARIDA, [tur, once])
        ek = ''
        for ikinci in (False, True):
            await pg.reload()
            await pg.add_script_tag(path=BOT)
            await pg.evaluate(HAZIRLA)
            await pg.locator('#devam').click(timeout=5000)
            await pg.evaluate(KONTROL, [tur, once, ikinci])
            if tur == 'vurgun' and not ikinci:
                await sec(pg, None)
                ek = ' · nezaretten çıkış ' + await pg.evaluate(OGLE)
        if hatalar:
            raise RuntimeError('\n'.join(hatalar))
        print(f'GEÇTİ · {tur} · iki yenilemede tek kayıp {bedel} sa{ek}', flush=True)
    finally:
        await pg.context.close()


async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch()
        try:
            for tur, bedel in [('kumar', 8), ('recep', 2), ('recep', 6), ('recep', 12),
                               ('vadeci', 12), ('cep', 6), ('vurgun', 14)]:
                await dene(br, tur, bedel)
            for tur in ('recep', 'vadeci'):
                await gecikme(br, tur)
        finally:
            await br.close()


if __name__ == '__main__':
    asyncio.run(main())
