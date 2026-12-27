"""Olay gezgini. Her açık seçenek kimliğini kendi olayında bir kez oynar.
Çalıştırma: python3 test/olay-gezgini.py
Ölçülen, kararın anlık saat etkisidir. Oyuncunun beklerken yaşadığı süre çıkarılır.
"""
import asyncio
from pathlib import Path

from playwright.async_api import async_playwright

KOK = Path(__file__).resolve().parent.parent
# Diğer robotlarla aynı tohumlu Math.random. Oyunun olay seçicisini değiştirmez.
TOHUM = (KOK / 'test/denge.py').read_text().split('TOHUM = """')[1].split('"""')[0]

GEZ = r"""async () => {
  elle = true;
  Ses.basla = () => {};
  __tohum(37);
  if (SADE || !Array.isArray(OLAYLAR)) throw Error('Olaylar açık olmalı.');
  const kimlikler = new Set(OLAYLAR.map(o => o.id));
  if (kimlikler.size !== OLAYLAR.length) throw Error('Olay kimliği yineleniyor.');

  // Her seçenek aynı sabah kaydının ayrı kopyasından başlar.
  await oyunuAc(yeniOyun('Gezgin'));
  kaydet();
  async function kur(olay, dk, aranma) {
    const k = kayitOku();
    if (!k) throw Error('Başlangıç kaydı okunamadı.');
    Object.assign(k, { gun:2, dk, aranma, itibar:5, t:60, gost:60, yardimBitti:true });
    await oyunuAc(k);
    G.ajanda = { ...G.ajanda, gun:2, bitti:{},
      buyuk:olay.buyuk ? olay.id : null, kucuk:olay.buyuk ? null : olay.id };
    if (!serbest() || !G.akar) throw Error('Oyun başlamadı.');
  }

  const acik = s => !s.kapali && !(s.h && s.h >= G.t);
  async function dene(olay, id) {
    const t = G.t, yasanan = G.yasanan;
    let secildi = false, tamam = false, hata;
    isYap(olay.akis).then(() => { tamam = true; }, e => { hata = e; });
    for (let kare = 0; kare < 60 * 45 && !tamam && !hata && !G.bitti; kare++) {
      adim(1/60);
      if (Panel.coz && !G.bitti) {
        Panel.n = 1e6;
        Panel.ciz();
        let i = Panel.sc.findIndex(s => s.id === id);
        if (!secildi && i >= 0) secildi = true;
        else if (Panel.sc.length === 1) i = 0; // de2 ile giriş veya sonuç
        else throw Error('Beklenmeyen panel: ' + Panel.metin);
        if (!acik(Panel.sc[i])) throw Error('Seçenek panelde kapalı.');
        Panel.sec(i);
        if (Panel.coz) throw Error('Seçim işlenmedi.');
      }
      await null; await null; await null;
    }
    if (hata) throw hata;
    if (!secildi) throw Error('İstenen seçenek gösterilmedi.');
    if (!tamam || G.bitti || sahne || !serbest() || !G.ajanda.bitti[olay.id])
      throw Error('Akış kapanmadı: ' + JSON.stringify([tamam,G.bitti,sahne,serbest(),G.ajanda.bitti]));
    const etki = G.t - t + (G.yasanan - yasanan) / 60;
    if (!Number.isFinite(etki) || etki < -8 - 1e-7 || etki > 10 + 1e-7)
      throw Error('Tek seçim sınırı aşıldı: ' + etki);
    return etki;
  }

  const rapor = [];
  for (const olay of OLAYLAR) {
    const secimler = new Map(), hatalar = [], sonuclar = [];
    for (const dk of [510,1170]) for (const aranma of [0,2]) {
      await kur(olay, dk, aranma);
      const liste = olay.secenekler().filter(acik);
      if (liste.length < 2) hatalar.push(dk + '/' + aranma + ' için iki seçenek yok.');
      for (const s of liste) {
        if (s.id == null) throw Error(olay.id + ': kimliksiz seçenek.');
        if (!secimler.has(s.id)) secimler.set(s.id, {dk,aranma});
      }
    }
    for (const [id,{dk,aranma}] of secimler) {
      try {
        await kur(olay, dk, aranma);
        const etki = await dene(olay,id);
        sonuclar.push({id,etki});
      } catch (e) { hatalar.push(id + ': ' + e.message); }
    }
    const ort = sonuclar.reduce((a,s) => a + s.etki, 0) / Math.max(1,sonuclar.length);
    if (Math.abs(ort) > 3 + 1e-7) hatalar.push('Ortalama ±3 saat dışında.');
    rapor.push({ad:olay.id, buyuk:olay.buyuk, beklenen:secimler.size, sonuclar, ort, hatalar});
  }
  return rapor;
}"""


async def main():
    hatalar = []
    async with async_playwright() as pw:
        br = await pw.chromium.launch()
        try:
            pg = await br.new_page()
            pg.on('pageerror', lambda e: hatalar.append(str(e)))
            await pg.add_init_script(TOHUM)
            await pg.goto((KOK / 'oyun/index.html').as_uri())
            rapor = await asyncio.wait_for(pg.evaluate(GEZ), timeout=120)
        finally:
            await br.close()

    buyuk = sum(bool(r['buyuk']) for r in rapor)
    kucuk = len(rapor) - buyuk
    if min(buyuk, kucuk) < 8:
        hatalar.append('En az sekiz büyük ve sekiz küçük olay olmalı.')
    etkiler = []
    for r in rapor:
        secimler = r['sonuclar']
        etkiler.extend(s['etki'] for s in secimler)
        dizi = ', '.join(f"{s['id']} {s['etki']:+.2f}" for s in secimler)
        print(f"{r['ad']} {len(secimler)}/{r['beklenen']} | {dizi} | ort. {r['ort']:+.2f} sa")
        hatalar.extend(r['ad'] + ' / ' + e for e in r['hatalar'])
    print(f"{buyuk} büyük, {kucuk} küçük olay | {len(etkiler)}/{sum(r['beklenen'] for r in rapor)} seçenek")
    if buyuk < 21 or kucuk < 30:
        hatalar.append('İkinci turda 21 büyük ve 30 küçük olay gerekli.')
    if etkiler and (min(etkiler)<-4-1e-7 or max(etkiler)>6+1e-7):
        hatalar.append('Yeni seçim sınırı −4 ile +6 saat arasında.')
    if etkiler:
        print(f"Anlık etki {min(etkiler):+.2f} … {max(etkiler):+.2f} sa")
    if hatalar:
        for hata in hatalar:
            print('HATA', hata)
        raise SystemExit(1)
    print('GEÇTİ')


if __name__ == '__main__':
    asyncio.run(main())
