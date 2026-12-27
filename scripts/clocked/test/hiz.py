"""python3 test/hiz.py

Masaüstü Chromium'da telefon boyutu ve piksel yoğunluğuyla çalışır.
6 ms hedefi adim + ciz maliyeti içindir. Ekranın yenilenmesini beklerken
geçen süreyi katmaz. Tarayıcının kare aralıklarını ayrıca bildirir.
"""
from math import ceil
from pathlib import Path
from statistics import mean
from urllib.parse import unquote, urlsplit

from playwright.sync_api import sync_playwright

KOK = Path(__file__).resolve().parent.parent
OYUN = KOK / 'oyun'
URL = 'http://clocked.test/'
TOHUM = (KOK / 'test/denge.py').read_text().split('TOHUM = """')[1].split('"""')[0]
BOYUTLAR = [(390, 844, 3), (844, 390, 2)]
SAHNELER = ['Gündüz', 'Gece yağmur', 'Ebediye', 'Mesai']
ISINMA, KARE, HEDEF = 60, 300, 6

OLC = """async ([ad, isinma, kare]) => {
  elle = true;
  await document.fonts.ready;
  __tohum(17);
  const ebediye = ad === 'Ebediye', mesai = ad === 'Mesai';
  const g = {...yeniOyun('Kurye'), gun:2, tohum:391, dk:ad === 'Gece yağmur' ? 1320 : 720};
  if (ebediye) {
    g.gun = 30;
    g.ebediye = {gun:1, dikkat:0, durdurma:0, kasa:0, getiri:0, is:false};
  }
  await oyunuAc(g);
  if (mesai) {
    G.ajanda.vardiya = 'yagmur';
    void isBasla('mesai');
  }
  // Kamera sokakta ve caddede yürüyeni, mesaide koşan kuryeyi izler.
  dokun.x = mesai ? -1 : .88;
  document.body.classList.add('dokunmatik');
  const x = oy.x, dk = G.dk;
  const aralik = [], maliyet = [];
  // Çizim komutlarının birikmesini engelle. Her 30 karede bir, son kare
  // dahil, ekrandan örnek al. Süreye eşzamanlı okumanın maliyeti de girer.
  // Okumayı ayrı tuvalde yaparak ana tuvalin çizim ayarlarını koru.
  const tuval = document.createElement('canvas');
  tuval.width = tuval.height = 1;
  const ornek = tuval.getContext('2d', {willReadFrequently:true});
  let son;
  for (let i = 1-isinma; i <= kare; ++i) {
    const an = await new Promise(requestAnimationFrame);
    const bas = performance.now();
    adim(1/60);
    ciz();
    if (i % 30 === 0 || i === kare) {
      ornek.drawImage(hi, 0, 0, 1, 1);
      if (!ornek.getImageData(0,0,1,1).data[3]) throw Error('Boş kare');
    }
    const sure = performance.now()-bas;
    if (i > 0) {
      maliyet.push(sure);
      aralik.push(an-son);
    }
    son = an;
  }
  if (!serbest() || durak || G.dk <= dk || Math.abs(oy.x-x) < 200 ||
      !!G.ebediye !== ebediye || (mesai && G.is?.vardiya !== 'yagmur') ||
      (ad === 'Gündüz' && yagmurVar()) || (ad === 'Gece yağmur' && !yagmurVar()))
    throw Error(ad+' için beklenen oyun durumu oluşmadı.');
  return {maliyet, aralik, boyut:[innerWidth,innerHeight,dpr]};
}"""


def p95(sureler):
    return sorted(sureler)[ceil(len(sureler)*.95)-1]


def dosya(istek):
    # file:// ile resim çizilen tuvalin pikselleri okunamıyor.
    # Tüm istekleri tarayıcı içinde yerel dosyadan yanıtla. Sunucu açılmaz.
    url = istek.request.url
    yol = (OYUN / unquote(urlsplit(url).path).lstrip('/')).resolve()
    if url.startswith(URL) and yol.is_relative_to(OYUN) and yol.is_file():
        istek.fulfill(path=yol)
    else:
        istek.abort()


def main():
    hatalar = []
    with sync_playwright() as p:
        br = p.chromium.launch()
        print(f'Masaüstü Chromium {br.version} · telefon görünümü · fiziksel cihaz ölçülmedi.')
        print(f'Her sahnede {ISINMA} ısınma + {KARE} ölçüm karesi. Ortalama hedefi ≤ {HEDEF} ms.')
        for w, h, dpr in BOYUTLAR:
            sayfa = br.new_page(viewport={'width': w, 'height': h},
                                device_scale_factor=dpr, is_mobile=True, has_touch=True)
            sayfa.on('pageerror', lambda hata: hatalar.append(str(hata)))
            sayfa.add_init_script(TOHUM)
            sayfa.route('**/*', dosya)
            print(f'\n{w}×{h} DPR {dpr}    adım+çiz (ms)     kare aralığı (ms)')
            print('                 ort.    p95         ort.    p95')
            for ad in SAHNELER:
                sayfa.goto(URL+'index.html')
                sonuc = sayfa.evaluate(OLC, [ad, ISINMA, KARE])
                t, a = sonuc['maliyet'], sonuc['aralik']
                if sonuc['boyut'] != [w,h,dpr] or len(t) != KARE:
                    raise RuntimeError(f'{ad} boyut veya kare sayısı hatalı')
                if mean(t) > HEDEF:
                    hatalar.append(f'{w}×{h} {ad} {mean(t):.3f} ms ile hedefi aştı.')
                print(f'{ad:14} {mean(t):6.2f} {p95(t):6.2f}       {mean(a):6.2f} {p95(a):6.2f}', flush=True)
            sayfa.close()
        br.close()
    if hatalar:
        raise SystemExit('\n'.join(hatalar))


if __name__ == '__main__':
    main()
