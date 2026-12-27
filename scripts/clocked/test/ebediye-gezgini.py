"""Ebediye'de üç giriş yolu ve kalıcı ölüm. Kullanım: python3 test/ebediye-gezgini.py

Yalnızca köprüye gelişi hazırlar. Normalde 155 saat, ölüm denemesinde 120 sa
12 dk ile başlar. Kalan yol gerçek 1/60 saniyelik adımlar, tuşlar ve panel
seçimleriyle oynanır. Her sabah sayfa oyunun kendi kaydıyla yeniden açılır.
"""
import asyncio
from pathlib import Path
import runpy

from playwright.async_api import async_playwright
import yas  # noqa: F401  yaş kapısını düğmesinden geçer

ORTAK = runpy.run_path(str(Path(__file__).with_name('perde1-dikkatli.py')))
BOT = str(ORTAK['KOK'] / 'test/denge_bot.js')

OYNA = r"""async ([gunNo, rota]) => {
  elle = true;
  Ses.basla = () => {};
  __tohum(37 + gunNo);
  const satinAl = rota === 'izin';
  const isler = ['banka','kafe','muzayede','matbaa','ruhsat','turnike','matbaa'];
  const kararlar = {
    izin:  ['prova', 'kaydet', 'say', 'baski'],
    sahte: ['kopya', 'sil', 'dinle', 'karbon'],
    nobet: ['prova', 'sil', 'say', 'karbon']
  }[rota];
  function dogrula(kosul, mesaj) {
    if (!kosul) throw Error((gunNo || 'Köprü') + ' | ' + mesaj + ' | ' +
      (G?.neden?.[0] || Panel.metin || '') + ' | ' + sahne + ' | ' + mod);
  }
  dogrula(!SADE, 'Uzun oyun kapalı.');
  // Doğal akışı ayır. Geçen dakikaları ekleyince yalnız alışveriş ve ücretler kalır.
  const bakiye = () => G.t + G.yasanan / 60;
  const esit = (a,b) => Math.abs(a-b) < 1e-6;
  const konusmalar = [];
  let giris;
  function yoluDogrula() {
    const varMi = id => Panel.sc.find(s => s.id === id);
    const acik = id => !!varMi(id) && !varMi(id).kapali;
    dogrula(acik('izin') === (kararlar[1] === 'kaydet'), 'Ruhsat şartı yanlış.');
    dogrula(acik('sahte') === (kararlar[0] === 'kopya'), 'Kopya şartı yanlış.');
    dogrula(acik('nobet'), 'Nöbet yolu kapalı.');
    for (const id of ['izin', 'sahte']) {
      const s = varMi(id);
      if (s?.kapali) {
        Panel.sec(Panel.sc.indexOf(s));
        dogrula(Panel.coz, 'Kapalı rota seçilebildi.');
      }
    }
    const ucret = rota === 'nobet' ? 0 : ONERI_SINIR[rota];
    if (rota !== 'nobet') dogrula(ucret > 0 && esit(varMi(rota).h,ucret), 'Giriş bedeli yanlış.');
    giris = {ucret, bakiye:bakiye(), dk:G.dk, yasanan:G.yasanan};
  }
  async function yanitla(...secimler) {
    for (let i=0; i<1500 && !serbest() && !G.bitti; i++) {
      if (Panel.coz) {
        dogrula(G.mesgul, 'Konuşma sırasında sokakta hareket serbest.');
        Panel.n = 1e6;
        ciz();
        const id = Panel.sc.length === 1 ? Panel.sc[0].id : secimler.shift();
        if (id === rota) yoluDogrula();
        const s = Panel.sc.find(s => s.id === id);
        dogrula(s && !s.kapali && !(s.h >= G.t), 'Seçilemiyor: ' + id);
        if (['yatir','ic','al'].includes(id))
          dogrula(s.m.textContent.includes('hafta'), 'Hafta cinsinden fiyat yok.');
        konusmalar.push([Panel.kim.ad, Panel.metin, s.t].join(' '));
        Panel.sec(Panel.sc.indexOf(s));
      }
      await ad();
    }
    dogrula(!secimler.length && (serbest() || G.bitti), 'Seçim veya sahne bitmedi.');
    dogrula(!G.neden, 'Saat bitti.');
  }
  async function ziyaret(yer, ...secimler) {
    const k = EB_YER[yer];
    for (let i=0; i<1800 && yakin?.ad !== k.ad; ++i) {
      dogrula(serbest(), 'Yürürken durdu.');
      const dx = k.x-oy.x, dy = k.y-oy.y;
      tus.l = dx < -2; tus.r = dx > 2;
      tus.u = dy < -2; tus.d = dy > 2;
      await ad();
    }
    dur();
    dogrula(yakin?.ad === k.ad, 'Kapıya varamadı: ' + k.ad);
    ciz();
    bas('e');
    dogrula(G.mesgul, 'Kapı açılmadı: ' + k.ad);
    await yanitla(...secimler);
  }

  if (!gunNo) {
    $('basla').click();
    await yanitla();
    G.gun=11; G.randevu={gun:11,yol:'Yedek liste'};
    G.t = rota === 'olum' ? 120 + 12/60 : 155;
    G.fiyat = 1; // Endekssiz referans: 120 saat. Zamlı gişe ayrıca tarife.py içinde.
    oy.x = KAPI.kopru.x;
    oy.y = KAPI.kopru.y;
    const ilk = bakiye();
    await ad(2);
    bas('e');
    await yanitla('gec');
    dogrula(G.ebediye?.gun === 1 && G.ist.har['Mühlet Köprüsü'] === 120 &&
      esit(ilk-bakiye(),120), 'Geçiş bedeli veya ilk gün hatalı.');
    dogrula(konusmalar.some(x => x.includes('Duru') && x.includes('Koşma')), 'Duru yok.');
    return 'Köprü −120 sa';
  }

  const sabah = JSON.parse(localStorage.getItem(KEY));
  dogrula(sabah?.ebediye?.gun === gunNo && !$('devam').hidden, 'Sabah kaydı yok.');
  $('devam').click();
  await null; await null;
  dogrula(serbest() && G.akar && G.elifSaat > 0, 'Devam edilemedi.');
  for (const k of ['dk','t','yasanan','ebediye','elifSaat','elifPlan','ist'])
    dogrula(JSON.stringify(G[k]) === JSON.stringify(sabah[k]), 'Kayıt değişti: ' + k);
  ciz();
  const e = G.ebediye, ilk = bakiye();
  const is = isler[gunNo-1];
  dogrula(!e.is && hedef().yer === EB_YER[is], 'Günün işi yanlış.');
  if (gunNo === 1) {
    tus.kos = tus.r = true;
    await ad(120);
    dogrula(e.dikkat > 0 && e.dikkat < 100, 'Koşu dikkat çekmiyor.');
    const dikkat = e.dikkat;
    tus.kos = false;
    await ad(30);
    dogrula(e.dikkat < dikkat, 'Yürüyüş dikkati azaltmadı.');
    tus.kos = true;
    for (let i=0; i<240 && !Panel.coz; ++i) await ad();
    dur();
    dogrula(e.dikkat === 100 && G.mesgul && Panel.kim === KIM.zabita, 'Zabıta gelmedi.');
    if (rota === 'olum') {
      // Köprüden kalan süre tutanağa yetmez. Saati elle sıfırlamadan öl.
      const sus = Panel.sc.findIndex(s => s.id === 'sus');
      dogrula(sus >= 0 && G.t > 0 && G.t < ONERI_EBEDIYE.beklet / 60, 'Ölüm denemesi.');
      Panel.sec(sus);
      await ad(2);
      dogrula(G.bitti && G.neden && !G.akar && G.t === 0 &&
        !localStorage.getItem(KEY) && !kayitOku(), 'Ölümden sonra kayıt veya saat kaldı.');
      for (let i=0; i<2400 && (mod !== 'son' || $('sonAlt').hidden); ++i) await ad();
      const metin = $('kagit').innerText;
      dogrula(mod === 'son' && !$('sonAlt').hidden && $('haftaya').hidden &&
        metin.includes('HESAP KAPANIŞ DEKONTU') && metin.includes('Ebediye Şubesi') &&
        metin.includes('Ebediye 1. gün') && !kayitOku(), 'Ebediye ölüm dekontu.');
      return 'Ebediye 1. gün | tutanak | ölüm dekontu | kayıt silindi';
    }
    const an = G.dk;
    await yanitla(satinAl ? 'sokak' : 'sus');
    dogrula(e.durdurma === 1 && !e.dikkat && !!e.adres === satinAl &&
      (satinAl ? G.dk-an < 1 : G.dk-an >= 15), 'Tutanak sonucu yanlış.');
    await ziyaret('banka', satinAl ? 'denetle' : 'ayir', 'yatir', 'x');
    dogrula(e.liste === (satinAl ? 'denetle' : 'ayir') && e.kasa === 12 &&
      esit(bakiye()-ilk,30-12), 'İlk ücret veya mevduat yanlış.');
  } else if (gunNo === 2) {
    dogrula(e.getiri === 1.5 && e.kasa === 13.5, 'Gecelik faiz yanlış.');
    await ziyaret('banka','cek','x');
    dogrula(!e.kasa && esit(bakiye()-ilk,13.5), 'Mevduat çekilemedi.');
    await ziyaret('kafe', satinAl ? 'sor' : 'yaz', 'ic');
    dogrula(e.fis === satinAl && e.fincan && e.kahve && G.ist.har['Kafe Sonsuz'] === 9 &&
      esit(bakiye()-ilk,13.5+30-9), 'Fiş, kahve veya ücret yanlış.');
  } else if (gunNo === 3) {
    dogrula(e.fincan && !e.kahve && !e.kasa && e.getiri === 1.5, 'Gecelik devir yanlış.');
    await ziyaret('muzayede', satinAl ? 'al' : 'iz');
    const bedel = satinAl ? 18 : 0;
    dogrula(e.saat === satinAl && (G.ist.har['Babanın saati'] || 0) === bedel &&
      esit(bakiye()-ilk,30-bedel), 'Katalog ücreti veya satış sonucu yanlış.');
  } else {
    dogrula(e.saat === satinAl && e.fincan && !e.kahve && !e.kasa && e.getiri === 1.5,
      'Müzayede veya banka sonucu kayboldu.');
    const ucret = G.ist.kaz;
    await ziyaret(is, kararlar[gunNo-4]);
    dogrula(esit(bakiye()-ilk,30) && esit(G.ist.kaz-ucret,30), 'Günlük ücret yanlış.');
  }
  dogrula(e.is && hedef().yer === EB_YER.teras, 'İş tamamlanmadı.');
  if (gunNo < 7) {
    await ziyaret('teras','uyu');
    dogrula(serbest() && e.gun === gunNo+1 && !e.is, 'Çatıda yeni gün açılmadı.');
    dogrula(JSON.parse(localStorage.getItem(KEY))?.ebediye?.gun === gunNo+1,
      'Çatıdan sonra ertesi gün kaydedilmedi.');
    return gunNo + '. gün | ' + is + ' | çatı | kolda ' + fmt(G.t);
  }

  await ziyaret('teras','uyu',rota);
  dogrula(giris && e.yol === rota && esit(giris.bakiye - bakiye(), giris.ucret),
    'Rota veya gerçek giriş ücreti hatalı.');
  if (rota === 'nobet') {
    dogrula(esit(G.gost,G.t),'Nöbet sonunda kol ve dekont farklı.');
    const bekleme = 24*60 + 7*60 + 15 - giris.dk;
    const gecen = G.yasanan - giris.yasanan;
    dogrula(gecen >= bekleme - 1e-6 && gecen < bekleme + 1 && saatYaz(G.dk) === '07:15',
      'Nöbet ertesi gün 07.15’e kadar sürmedi.');
  }
  for (let i=0; i<2400 && (mod !== 'son' || $('sonAlt').hidden); ++i) await ad();
  dogrula(G.bitti && !G.akar && !G.neden && !G.dokum && mod === 'son' &&
    !$('sonAlt').hidden && $('haftaya').hidden && !localStorage.getItem(KEY), 'Kapanış hatalı.');
  dogrula(konusmalar.some(x => x.includes('Tarife Kurulu')), 'Kule sahnesi yok.');
  const kagit = $('kagit');
  for (const s of ['EBEDİYE · YEDİ GÜN','Ebediye Şubesi','Devamı 3. perdede'])
    dogrula(kagit.innerText.includes(s), 'Dekontta eksik: ' + s);
  const satir = Object.fromEntries([...kagit.querySelectorAll('.satir')].map(x =>
    [x.querySelector('span').textContent, x.querySelector('b').textContent]));
  const sonuc = satinAl ? 'sende' : 'kulede';
  for (const [k,v] of Object.entries({'Hesapta kalan':'0 dk', 'İşleyen faiz':'1 sa 30 dk',
      'Kimlik kontrolü':'1', 'Babanın saati':sonuc, "Elif'in saati":fmt(G.elifSaat)}))
    dogrula(satir[k] === v, 'Dekont satırı yanlış: ' + k);
  return '7. gün | ' + rota + ' | kule | dekont | saat ' + sonuc;
}"""


async def gez(br, rota):
    hatalar = []
    gun_sayisi = 1 if rota == 'olum' else 7
    pg = await ORTAK['yeni_sayfa'](br, hatalar)
    try:
        await pg.goto(ORTAK['URL'])
        print('Rota · ' + rota, flush=True)
        for gun in range(gun_sayisi + 1):
            if gun:
                await pg.reload()
            await pg.add_script_tag(path=BOT)
            sonuc = await asyncio.wait_for(pg.evaluate(OYNA, [gun, rota]), 60)
            print(sonuc, flush=True)
        await pg.reload()
        if not await pg.evaluate("() => !localStorage.getItem(KEY) && $('devam').hidden"):
            raise RuntimeError('Kapanan oyunun kaydı geri geldi.')
    finally:
        await pg.context.close()
    if hatalar:
        raise RuntimeError('\n'.join(hatalar))
    print(f'{gun_sayisi}/{gun_sayisi} sabah kaydı | 0 tarayıcı hatası', flush=True)


async def main():
    async with async_playwright() as pw:
        br = await pw.chromium.launch()
        try:
            for rota in ('izin', 'sahte', 'nobet', 'olum'):
                await gez(br, rota)
        finally:
            await br.close()


if __name__ == '__main__':
    asyncio.run(main())
