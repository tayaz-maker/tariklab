"""Kurye işlerinin ve günlük olay seçiminin tarayıcı testi.
Çalıştırma: python3 test/vardiya.py
Ajanda testi sabah kayıtlarını inceler. Otuz günün ekonomisini oynamaz.
"""
import asyncio
from pathlib import Path

from playwright.async_api import async_playwright

KOK = Path(__file__).resolve().parent.parent
TOHUM = (KOK / 'test/denge.py').read_text().split('TOHUM = """')[1].split('"""')[0]
# Oyun açılmadan bağla. Böylece cizim.js'nin önbelleğe aldığı R de sayılır.
SAYAC = """
(() => {
  const uret = Math.random;
  window.rastgeleSayisi = 0;
  Math.random = () => { ++window.rastgeleSayisi; return uret(); };
})();
"""

DENE = r"""async () => {
  elle = true;
  Ses.basla = () => {};
  const kontrol = (ok, ne) => { if (!ok) throw Error(ne); };
  const ilerle = n => { for (let i = 0; i < n; ++i) adim(1 / 60); };
  kontrol(!SADE, 'Vardiya testi yeni içerikle çalışmalı.');
  async function ac(tur, is = 'mesai') {
    __tohum(11);
    await oyunuAc(yeniOyun('Kurye'));
    G.ajanda.vardiya = tur;
    void isBasla(is);
    ilerle(6);
    ciz();
    const s = G.is;
    kontrol(s && s.elde.length === 3, 'İlk yük alınmadı.');
    if (is === 'mesai') {
      kontrol((s.vardiya ?? null) === tur, 'Vardiya atanmadı.');
      kontrol(s.n === EK.SHIFT_PAKET && s.sn === EK.SHIFT_SEC && s.dk === EK.SHIFT_MIN,
              'Süre veya paket sayısı değişti.');
      kontrol(!tur || (Vardiya.hedef(s) && hedef().s.includes(Vardiya.hedef(s))),
              'Vardiya hedefte görünmüyor.');
    } else kontrol(!s.vardiya && !Vardiya.hedef(s), 'Vardiya başka işe sızdı.');
    motorlar = [];
    return s;
  }

  await ac(null);
  await ac('acele', 'yevmiye');
  await ac('agir', 'ek');

  const cam = await ac('kirilgan'), son = cam.elde[2];
  Object.assign(oy, {x:730, y:152});
  motorlar.push({x:727, y:oy.y, v:160, d:1, k:true});
  ilerle(3);
  kontrol(oy.sersem > 0 && !cam.bitti && cam.elde.length === 2 && cam.kalan.at(-1) === son,
          'Çarpışmada bir koli kırılmadı veya teslim sayıldı.');

  const erken = await ac('acele'), sayac = erken.sayac;
  ilerle(36);
  kontrol(erken.sayac < sayac && erken.elde.includes(erken.acil), 'Geri sayım yok.');
  duraklat(true);
  const bekleyen = erken.sayac;
  ilerle(60);
  kontrol(erken.sayac === bekleyen, 'Duraklatma sırasında sayaç işliyor.');
  duraklat();
  Object.assign(oy, KAPI[erken.acil], {nefes:1, yoruldu:true});
  ilerle(1);
  kontrol(erken.bitti === 1 && !erken.acil && !oy.yoruldu && oy.nefes > ONERI_VARDIYA.NEFES_PRIMI,
          'Erken teslimde nefes primi yok.');

  const gec = await ac('acele'), acil = gec.acil;
  ilerle(60 * ONERI_VARDIYA.ACELE_SN);
  kontrol(!gec.acil && gec.elde.includes(acil), 'Geç kalan paket silindi veya prim sürdü.');
  Object.assign(oy, KAPI[acil], {nefes:1});
  ilerle(1);
  kontrol(gec.bitti === 1 && oy.nefes < 2, 'Geç pakete prim ödendi.');

  const agir = await ac('agir'), dolu = Vardiya.nefes(agir);
  tus.kos = tus.l = true;
  ilerle(1);
  kontrol(dolu > 1 && oy.nefes < 100 - 22/60, 'Yük koşuyu etkilemedi.');
  tus.kos = tus.l = false;
  Object.assign(oy, KAPI[agir.elde[0]]);
  ilerle(1);
  kontrol(Vardiya.nefes(agir) < dolu, 'Teslimden sonra yük hafiflemedi.');

  const adres = await ac('adres'), k = adres.yanlis;
  kontrol(adres.dogru !== k && adres.elde.includes(k) && k.startsWith('no'), 'Yanlış numara yok.');
  Object.assign(oy, KAPI[k]);
  ilerle(1);
  kontrol(!adres.yanlis && adres.elde.includes(adres.dogru) && !adres.bitti, 'Komşu adresi düzeltmedi.');
  kontrol(new Set([...adres.elde,...adres.kalan]).size === adres.n, 'Teslim listesi bozuldu.');
  Object.assign(oy, KAPI[adres.dogru]);
  ilerle(1);
  kontrol(adres.bitti === 1 && !adres.elde.includes(adres.dogru), 'Doğru adrese teslim edilemedi.');

  const yagmur = await ac('yagmur'), su = dunya.su.find(k => k.x > 150 && k.x < 880);
  G.gun = 2; // Normalde yağmur olmayan bir sabah.
  Object.assign(oy, {x:su.x, y:su.y});
  tus.r = true;
  ilerle(3);
  kontrol(yagmurVar() && !yagmur.iz.kayma, 'Yürürken kaydı veya yağmur yok.');
  tus.kos = true;
  ilerle(3);
  const x = oy.x;
  tus.r = tus.kos = false;
  ilerle(3);
  kontrol(oy.x > x && yagmur.iz.kayma > 0 && yuruyebilir(oy.x, oy.y), 'Koşudan sonra kayma yok.');

  // Sokaktaki insanlar kendi rastgele sayılarını kullanabilir. Yalnızca
  // olay çekilişinin oyun rastgelesinden bağımsız olduğunu sınarız.
  await oyunuAc(yeniOyun('Çekiliş'));
  const ilk = rastgeleSayisi;
  for (let gun = 1; gun <= 30; ++gun) {
    G.gun = gun;
    if ((gun - 1) % 7 === 0) G.buHafta = [];
    gunlukSec(true);
    gunlukSec(false);
  }
  kontrol(rastgeleSayisi === ilk, 'Olay seçimi Math.random çağırdı.');

  const ozet = () => JSON.stringify([G.ajanda, G.tohum, G.buHafta, G.vardiyalar]);
  async function ay(sokakTohumu) {
    __tohum(sokakTohumu);
    await oyunuAc({...yeniOyun('Ajanda'), tohum:391});
    const hafta = new Set(), turler = new Set(), gunler = [];
    for (let gun = 1; gun <= 30; ++gun) {
      G.gun = gun;
      const hg = (gun - 1) % 7 + 1;
      if (hg === 1) hafta.clear();
      ajandaKur();
      const a = G.ajanda, bas = gun + '. gün ';
      kontrol(a.gun === gun, bas + 'ajanda yenilenmedi.');
      kontrol(!!a.buyuk === (gun !== 1 && hg !== 5 && hg !== 7), bas + 'büyük olay kuralı bozuldu.');
      kontrol(!!a.kucuk === (gun !== 1), bas + 'küçük olay kuralı bozuldu.');
      for (const tur of ['buyuk','kucuk']) {
        const id = a[tur];
        if (!id) continue;
        kontrol(olayBul(id)?.buyuk === (tur === 'buyuk'), bas + 'olay türü hatalı.');
        kontrol(!hafta.has(id), bas + 'aynı hafta tekrarlanan olay ' + id);
        hafta.add(id);
      }
      if (gun === 1) kontrol(!a.vardiya, 'İlk gün özel vardiya çıktı.');
      else {
        if (turler.size === 5) turler.clear();
        kontrol(Vardiya.ad[a.vardiya] && !turler.has(a.vardiya), bas + 'vardiya sırası bozuk.');
        turler.add(a.vardiya);
      }
      const once = ozet();
      kaydet();
      const kayit = JSON.parse(localStorage.getItem(KEY));
      kontrol(kayit?.gun === gun, bas + 'kaydedilmedi.');
      await oyunuAc(kayit);
      kontrol(ozet() === once, bas + 'yükleme ajandayı veya sonraki çekilişi değiştirdi.');
      gunler.push(once);
    }
    return JSON.stringify(gunler);
  }
  kontrol(await ay(3) === await ay(77), 'Sokak tohumu aynı ajandanın sonucunu değiştirdi.');
}"""


async def main():
    hatalar = []
    async with async_playwright() as p:
        br = await p.chromium.launch()
        try:
            pg = await br.new_page()
            pg.on('pageerror', lambda e: hatalar.append(str(e)))
            await pg.add_init_script(TOHUM + ';' + SAYAC)
            await pg.goto((KOK / 'oyun/index.html').as_uri())
            await asyncio.wait_for(pg.evaluate(DENE), timeout=45)
        finally:
            await br.close()
    if hatalar:
        raise SystemExit('HATA ' + '\n'.join(hatalar))
    print('GEÇTİ 5 vardiya, ilk gün, yevmiye ve ek iş')
    print('GEÇTİ 2 × 30 gün ajanda, haftalık tekrar ve kayıt')
    print('GEÇTİ gunlukSec için 0 Math.random çağrısı')


if __name__ == '__main__':
    asyncio.run(main())
