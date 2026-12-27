"""python3 test/perde-hiz.py

Ebediye ve Saat Kulesi için masaüstü Chromium'da telefon görünümü.
Her senaryo hazır bir sabah veya kat kaydından açılır. Ebediye'de kapıya
yürünür. Üç son için kadranda seçim yapılıp karar onaylanır. Ölçüm
adim ve ciz süresidir. Ekran yenileme aralığı ayrıca raporlanır.
"""
from pathlib import Path
from runpy import run_path
from statistics import mean

from playwright.sync_api import sync_playwright

TEST = Path(__file__).resolve().parent
HIZ = run_path(str(TEST / 'hiz.py'))
BOYUTLAR = [(320, 568, 2), (390, 844, 3)]
SAHNELER = [
    'cadde', 'ic_matbaa', 'ic_ruhsat', 'ic_turnike', 'ebediye_genel',
    'kule_giris', 'kule_arsiv', 'kule_kurul', 'kule_kadran',
    'son_dagit', 'son_baskan', 'son_kac',
]

KUR = """async oda => {
  elle = true;
  await document.fonts.ready;
  __tohum(44);
  document.body.classList.add('dokunmatik');
  const kat = ['kule_giris','kule_arsiv','kule_kurul','kule_kadran'].indexOf(oda);
  const son = oda.startsWith('son_');
  const gun = {cadde:4, ic_matbaa:4, ic_ruhsat:5, ic_turnike:6}[oda] || 7;
  const e = {gun, dikkat:0, durdurma:0, kasa:0, getiri:0, is:gun===7, kaydet:true};
  const k = {...yeniOyun('Kurye'), gun:25, dk:1230, t:60, gost:60, ebediye:e};
  if (kat >= 0 || son) {
    e.yol = 'izin';
    k.kule = {kat:son ? 3 : kat, belgeler:kat >= 2 || son ? ['makbuz','zil','liste'] : []};
    void oyunuAc(k);
  } else {
    await oyunuAc(k);
    if (oda === 'cadde') {
      dokun.x = .88;
      return;
    }
    const yer = EB_YER[oda === 'ebediye_genel' ? 'teras' : oda.slice(3)];
    for (let i=0; i<1800 && yakin?.ad !== yer.ad; ++i) {
      tus.r = oy.x < yer.x-2; tus.l = oy.x > yer.x+2;
      tus.d = oy.y < yer.y-2; tus.u = oy.y > yer.y+2;
      await ad();
    }
    dur();
    if (yakin?.ad !== yer.ad) throw Error(oda+' kapısına ulaşılamadı.');
    bas('e');
  }
  const secimler = son ? [oda.slice(4),'onay'] : [];
  for (let i=0; i<1200; ++i) {
    await ad();
    if (!Panel.coz) continue;
    if (sahne === oda && !secimler.length) {
      await IMG[oda].decode();
      if (!IMG[oda].hazir) throw Error(oda+' yüklenmedi.');
      return;
    }
    const id = secimler.shift();
    const sec = Panel.sc.find(s => s.id === id && !s.kapali);
    if (!sec) throw Error('Beklenmeyen seçim '+Panel.metin);
    sec.b.click();
  }
  throw Error('Panel açılmadı '+oda);
}"""

OLC = """async ([ad, isinma, kare]) => {
  const t = [], aralik = [], ilkX = oy.x, ilkDk = G.dk;
  const tuval = document.createElement('canvas');
  tuval.width = tuval.height = 1;
  const ornek = tuval.getContext('2d', {willReadFrequently:true});
  let once;
  for (let i=1-isinma; i<=kare; ++i) {
    const an = await new Promise(requestAnimationFrame);
    const bas = performance.now();
    adim(1/60);
    ciz();
    // Ana tuvali değiştirmeden her 30 karede bir piksel oku.
    // Bu eşzamanlı okuma da maliyete girer.
    if (i%30 === 0 || i === kare) {
      ornek.drawImage(hi,0,0,1,1);
      if (!ornek.getImageData(0,0,1,1).data[3]) throw Error('Boş kare');
    }
    const sure = performance.now()-bas;
    if (i>0) {
      t.push(sure);
      aralik.push(an-once);
    }
    once = an;
    if (durak || G.bitti || !G.akar || mod !== 'oyun' || !G.ebediye ||
        (ad === 'cadde' ? !serbest() : icGorunum() !== ad || !Panel.coz))
      throw Error(ad+' ölçüm sırasında kapandı.');
  }
  if (G.dk <= ilkDk || (ad === 'cadde' && oy.x-ilkX < 200))
    throw Error(ad+' ilerlemedi.');
  return {t, aralik, boyut:[innerWidth,innerHeight,dpr]};
}"""


def main():
    hatalar = []
    isinma, kare, hedef = HIZ['ISINMA'], HIZ['KARE'], HIZ['HEDEF']
    p95 = HIZ['p95']
    with sync_playwright() as p:
        br = p.chromium.launch()
        print(f'Chromium {br.version} · masaüstünde telefon görünümü · fiziksel cihaz ölçülmedi.')
        print(f'Sahne başına {isinma} ısınma + {kare} ölçüm karesi. Ortalama hedefi ≤ {hedef} ms.')
        for w, h, dpr in BOYUTLAR:
            pg = br.new_page(viewport={'width': w, 'height': h}, device_scale_factor=dpr,
                             has_touch=True, is_mobile=True)
            pg.route('**/*', HIZ['dosya'])
            pg.add_init_script(HIZ['TOHUM'])
            pg.on('pageerror', lambda e: hatalar.append(str(e)))
            print(f'\n{w}×{h} DPR {dpr}       adım+çiz (ms)     kare aralığı (ms)')
            print('                    ort.    p95         ort.    p95')
            for ad in SAHNELER:
                pg.goto(HIZ['URL']+'index.html')
                pg.add_script_tag(path=str(TEST / 'denge_bot.js'))
                pg.evaluate(KUR, ad)
                sonuc = pg.evaluate(OLC, [ad, isinma, kare])
                t, a = sonuc['t'], sonuc['aralik']
                if sonuc['boyut'] != [w, h, dpr] or len(t) != kare:
                    raise RuntimeError(f'{ad} boyut veya kare sayısı hatalı.')
                print(f'{ad:17} {mean(t):6.2f} {p95(t):6.2f}       {mean(a):6.2f} {p95(a):6.2f}', flush=True)
                if mean(t) > hedef:
                    hatalar.append(f'{w}×{h} {ad} {mean(t):.3f} ms ile hedefi aştı.')
            pg.close()
        br.close()
    if hatalar:
        raise SystemExit('\n'.join(hatalar))
    print(f'GEÇTİ · {len(SAHNELER)*len(BOYUTLAR)} ölçüm')


if __name__ == '__main__':
    main()
