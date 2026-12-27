"""İlk perdenin köşe durumları. Çalıştırma: python3 test/hafta.py
Senaryolar seçilen günün kaydından başlar, kararlar gerçek panellerden verilir.
"""
from pathlib import Path

from playwright.sync_api import sync_playwright

KOK = Path(__file__).resolve().parent.parent
URL = (KOK / 'oyun/index.html').as_uri()
DENE = r"""async () => {
  elle = true;
  Ses.basla = () => {};
  const sonuc = [];
  function bak(ok, ne) {
    if (!ok) throw Error(G.gun + '. gün, ' + saatYaz(G.dk) + ' | ' + ne);
  }
  async function ac(gun, ek = {}) {
    const k = {...yeniOyun('Leyla'), gun, dk:1100, t:80, gost:80, tohum:481,
               fiyat:(1 + DENGE.INF_P) ** gun, yardimBitti:true, ...ek};
    await oyunuAc(k);
    bak(!SADE && serbest() && G.akar, 'Gün açılamadı.');
  }
  async function kare() {
    adim(1/60);
    await null; await null; await null;
  }
  // Çok seçenekli panelde yalnız istenen düğmeye bas. Diyalog sonlarını geç.
  async function oyna(fn, secim, tohum) {
    let bitti = false, hata, secildi = false;
    const paneller = [];
    isYap(fn).then(() => { bitti = true; }, e => { hata = e; });
    for (let j = 0; j < 60 * 35 && !bitti && !hata && !G.bitti; ++j) {
      await kare();
      if (!Panel.coz) continue;
      Panel.n = 1e6;
      Panel.ciz();
      const liste = Panel.sc;
      paneller.push({ad:Panel.kim.ad, metin:Panel.metin});
      let i = -1;
      if (secim !== undefined && !secildi) {
        i = liste.findIndex(s => s.id === secim);
        if (i >= 0) secildi = true;
      }
      if (i < 0 && liste.length === 1) i = 0;
      if (i < 0 && secildi) i = liste.findIndex(s => s.id === 'x');
      bak(i >= 0 && !liste[i].kapali, 'Beklenmeyen panel: ' + Panel.metin);
      if (tohum != null && liste[i].id === secim) G.tohum = tohum;
      Panel.sec(i);
      bak(!Panel.coz, 'Seçim kabul edilmedi: ' + liste[i].t);
    }
    if (hata) throw hata;
    bak(bitti && !G.bitti, 'Akış bitmedi: ' + Panel.metin);
    bak(secim === undefined || secildi, 'Seçenek çıkmadı: ' + secim);
    return paneller;
  }
  const toplam = () => Object.values(G.ist.har).reduce((a,b) => a+b, 0);
  const yakinMi = (a,b) => Math.abs(a-b) < .001;
  const tahsil = () => odemeler('ev');
  let baba = DENGE.FATHER_DEBT;
  for (let h = 0; h < 4; ++h) {
    await ac(h * 7 + 5, {baba});
    await oyna(tahsil, 'o');
    baba -= DENGE.INSTALL;
    bak(G.taksit && G.baba === baba && yakinMi(toplam(), DENGE.INSTALL), 'Cuma tahsilatı.');
    await oyna(tahsil);
    bak(G.baba === baba && yakinMi(toplam(), DENGE.INSTALL), 'Aynı cuma iki ödeme.');
    await ac(h * 7 + 7, {baba});
    const tutar = enf(DENGE.RENT);
    await oyna(tahsil, 'o');
    bak(G.kiraTamam && !G.evsiz && yakinMi(toplam(), tutar), 'Pazar kirası.');
    await oyna(tahsil);
    bak(yakinMi(toplam(), tutar), 'Aynı pazar iki ödeme.');
  }
  bak(baba === 0, 'Baba borcu kapanmadı.');
  sonuc.push('Dört cuma taksit ve dört pazar kira birer kez alındı.');

  await ac(7);
  await oyna(tahsil, 'x');
  bak(G.kiraSeri === 1 && !G.evsiz, 'İlk gecikmede tahliye.');
  const ilk = {kiraSeri:G.kiraSeri, kiraKacan:G.kiraKacan};
  await ac(14, ilk);
  await oyna(tahsil, 'o');
  bak(G.kiraSeri === 0 && !G.evsiz, 'Ödenen kira seriyi kesmedi.');
  await ac(14, ilk);
  await oyna(tahsil, 'x');
  bak(G.kiraSeri === 2 && G.evsiz, 'İkinci gecikmede ev açık.');
  const tahliye = {evsiz:G.evsiz, kiraSeri:G.kiraSeri, kiraKacan:G.kiraKacan};
  sonuc.push('Araya ödeme girince seri kesildi. Peş peşe iki gecikmede ev kapandı.');

  // Sokakta hem soyulma hem de olaysız gece. Tohumu seçim anında ver,
  // böylece Elif'in kendi iş kararının çekilişi sonucu etkilemesin.
  bak(P1.soyulma === .35, 'Sokakta soyulma olasılığı değişti.');
  for (const [yer, bedel, tohum] of [['sokak',6,1], ['sokak',0,1234], ['kahvede',2], ['depoda',1]]) {
    await ac(17, {...tahliye, dk:1320, yorgun:true, elifSaat:32});
    await oyna(ev, yer, tohum);
    const gider = toplam();
    bak(G.gun === 18 && G.evsiz && G.yorgun, 'Tahliye sabahı: ' + yer);
    bak(yakinMi(gider,bedel), yer + ' gideri ' + gider);
    sonuc.push(yer + ' · ' + fmt(gider) + ' gider');
  }

  await ac(8, {dk:430});
  G.elifSaat = .005;
  for (let i=0; i<60; ++i) await kare();
  const borc = G.borclar.filter(b => b.sahibi === 'elif');
  bak(G.elifSaat > 0 && !G.bitti && borc.length === 1 && borc[0].m === DENGE.LOAN_BACK &&
      borc[0].gun === G.gun + DENGE.LOAN_DAYS, 'Elif kredisi.');
  kaydet();
  const yedek = kayitOku();
  bak(yedek && yedek.borclar.some(b => b.sahibi === 'elif'), 'Elif kredisi kayboldu.');
  await ac(8, {dk:450, elifSaat:12});
  const once = G.elifSaat, t = G.t, yas = G.yasanan;
  await oyna(ev,'aktar');
  const gecen = (G.yasanan - yas) / 60;
  bak(yakinMi(G.elifSaat - once + gecen, 2) && yakinMi(t - G.t - gecen, 2), 'Saat aktarımı.');
  sonuc.push('Elif kendi adına kredi çekti. Evde iki saatlik aktarım iki kolda da doğru.');

  await ac(8);
  for (const [gun,kim] of [[9,'kadir'],[16,'muhtar'],[23,'vadeci']]) {
    G.gun = gun;
    gunuAc();
    const sozler = await oyna(hatira);
    bak(sozler.some(s => s.ad === KIM[kim].ad) && G.izler?.[gun], 'Eksik ipucu: ' + kim);
    bak(!(await oyna(hatira)).length, 'İpucu aynı gün tekrarlandı.');
    kaydet();
    bak(JSON.stringify(kayitOku()?.izler) === JSON.stringify(G.izler), 'İpucu kayıtta yok.');
  }
  bak([9,16,23].every(gun => G.izler[gun]), 'Eski ipucu silindi.');
  sonuc.push('9, 16 ve 23. günlerde üç tanık ve üç ipucu kayda geçti.');

  await ac(12, {itibar:DENGE.REP_CAP});
  kaydet();
  bak(!!kayitOku(), 'Ölüm öncesi kayıt yok.');
  G.t = 0;
  await kare();
  bak(G.bitti && G.neden && G.t === 0 && !localStorage.getItem(KEY), 'Sıfırda ölüm veya kayıt silme yok.');
  for (let j = 0; j < 60 * 25 && (mod !== 'son' || $('sonAlt').hidden); ++j) await kare();
  bak(mod === 'son' && !$('sonAlt').hidden && $('kagit').textContent.includes('HESAP KAPANIŞ DEKONTU'),
      'Ölüm dekontu tamamlanmadı.');
  bak(!kayitOku() && !$('haftaya')?.getClientRects().length, 'Ölümden sonra devam açık.');
  sonuc.push('En yüksek itibarda bile sıfırda kayıt silindi ve kapanış dekontu basıldı.');
  return sonuc;
}"""


def main():
    hatalar = []
    with sync_playwright() as p:
        tarayici = p.chromium.launch()
        try:
            pg = tarayici.new_page()
            pg.on('pageerror', lambda e: hatalar.append(str(e)))
            pg.goto(URL)
            print(*pg.evaluate(DENE), sep='\n')
        finally:
            tarayici.close()
    if hatalar:
        raise RuntimeError(hatalar)
    print('GEÇTİ')


if __name__ == '__main__':
    main()
