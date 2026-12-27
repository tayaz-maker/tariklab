"""Köprü, Recep ve Vadeci tarifeleri. Çalıştırma: python3 test/tarife.py
Her senaryo belirli bir sabah kaydından başlar. Ödemeler gerçek panellerden
yapılır. Koldaki fark hesaplanırken oyun sırasında geçen süre düşülür.
"""
from pathlib import Path

from playwright.sync_api import sync_playwright


URL = (Path(__file__).resolve().parents[1] / 'oyun/index.html').as_uri()
DENE = r"""async () => {
  elle = true;
  Ses.basla = () => {};
  const sonuc = [];
  const ayni = (a, b) => Math.abs(a - b) < 1e-6;
  const gider = ad => G.ist.har[ad] || 0;
  const sureliBakiye = () => G.t + G.yasanan / 60;
  function bak(ok, metin) {
    if (!ok) throw Error(G.gun + '. gün, ' + saatYaz(G.dk) + ' | ' + metin);
  }
  async function ac(gun, ek = {}) {
    const k = {...yeniOyun('İpek'), gun, dk:430, tohum:481, yardimBitti:true,
               fiyat:(1 + DENGE.INF_P) ** gun, t:2 * DENGE.BRIDGE, ...ek};
    k.gost = k.t;
    await oyunuAc(k);
    bak(!SADE && serbest() && G.akar, 'Normal oyun açılamadı.');
  }
  // Seçim gerektirmeyen sonuç panellerini ilerlet. Her istasyonda karar
  // işlevinin döndürdüğü kimlikteki gerçek düğmeyi kullan.
  async function oyna(fn, karar) {
    let bitti = false, hata;
    isYap(fn).then(() => { bitti = true; }, e => { hata = e; });
    for (let j = 0; j < 60 * (EK.SHIFT_SEC + 20) && !bitti && !hata && !G.bitti; ++j) {
      adim(1/60);
      await null; await null; await null;
      if (!Panel.coz) continue;
      Panel.n = 1e6;
      Panel.ciz();
      const liste = Panel.sc;
      const id = liste.length === 1 ? liste[0].id : karar?.(liste);
      const s = liste.find(x => x.id === id);
      bak(s && !s.kapali, 'Beklenmeyen panel — ' + Panel.metin);
      s.b.click();
      bak(!Panel.coz, 'Karar işlenmedi — ' + s.t);
    }
    if (hata) throw hata;
    bak(bitti && !G.bitti && serbest() && !Panel.acik, 'Akış bitmedi — ' + fn.name);
  }

  // Aynı tarife hem ilan edilir hem de bir kez kesilir. Eşitlik durumunu
  // kapı animasyonunun harcadığı süreden bağımsız olarak panelde kur.
  for (const sahte of [0, O.sonecek]) {
    for (const gec of [false, true]) {
      await ac(18, {yedi:true, calisti:true, randevu:{gun:11,yol:'Yedek liste'}});
      const ucret = DENGE.BRIDGE * G.fiyat ** P1.kopruEnflasyon;
      const toplam = ucret + sahte;
      G.ajanda.sahte = sahte;
      bak(ayni(kopruUcreti(), ucret) && ayni(kopruPayi(), G.t - sahte), 'Gişe hesabı.');
      bak(hedef().yer === KAPI.kopru && hedef().s.includes(fmt(ucret)), 'Gişe ilanı.');
      const once = sureliBakiye();
      let gordu = false;
      await oyna(kopru, liste => {
        const s = liste.find(x => x.id === 'gec');
        bak(Panel.kim === KIM.gorevli && sahne === 'kopru' && s, 'Gişe açılmadı.');
        bak(ayni(s.h, toplam) && s.m.textContent.includes(fmt(toplam)), 'Panel ücreti.');
        gordu = true;
        if (gec) return 'gec';
        for (const saat of [toplam, ucret + sahte / 2]) {
          G.t = saat;
          Panel.ciz();
          s.b.click();
          bak(Panel.coz && s.b.classList.contains('yetmez'), 'Yetersiz bakiye kabul edildi.');
        }
        return 'x';
      });
      bak(gordu, 'Gişe atlandı.');
      if (gec) {
        bak(G.ebediye?.gun === 1 && kayitOku()?.ebediye?.gun === 1, 'Geçiş kaydı yok.');
        bak(ayni(once - sureliBakiye(), toplam), 'Geçiş bakiyesi.');
        bak(ayni(gider('Mühlet Köprüsü'), ucret) && ayni(gider('Sahte saat'), sahte),
            'Gerçek ücret ve sahte pay ayrı işlenmedi.');
      } else {
        bak(!G.ebediye && !gider('Mühlet Köprüsü') && !gider('Sahte saat') &&
            G.ajanda.sahte === sahte, 'Vazgeçince kesinti yapıldı.');
      }
    }
  }
  sonuc.push('Gişe ilanı, enflasyon, tam eşik, sahte saat, geçiş ve kalan bakiye doğru.');

  // Cumartesi son eli gerçekten oyna. Pazar günlük sınır kalkarken haftalık
  // sınır kalmalı. Pazartesi aynı masada yeniden bahis açılabilmeli.
  await ac(6, {recepSayi:P1.recepHafta - 1});
  let el = 0;
  await oyna(kahve, () => {
    if (el++ === 0) return 'b';
    return Panel.kim === KIM.recep ? EK.DUEL_BETS[0] : 'x';
  });
  bak(G.recepSayi === P1.recepHafta && G.ist.kayK + G.ist.kazK === 1, 'Son el sayılmadı.');
  await oyna(yeniGun);
  await oyunuAc(kayitOku());
  bak(G.gun === 7 && !G.kapisma && G.recepSayi === P1.recepHafta, 'Pazar kayıt sayacı.');
  await oyna(kahve, liste => {
    const s = liste.find(x => x.id === 'b');
    bak(s?.kapali && s.b.disabled, 'Haftalık sınır aşılabiliyor.');
    Panel.sec(liste.indexOf(s));
    bak(Panel.coz, 'Kapalı el klavyeden açıldı.');
    return 'x';
  });
  await oyna(yeniGun);
  bak(G.gun === 8 && G.recepSayi === 0, 'Pazartesi haftalık sayaç sıfırlanmadı.');
  let bahis = false;
  await oyna(kahve, liste => {
    if (Panel.kim === KIM.recep) { bahis = true; return 0; }
    const s = liste.find(x => x.id === 'b');
    bak(s && !s.kapali && !s.b.disabled, 'Pazartesi masa kapalı.');
    return bahis ? 'x' : 'b';
  });
  bak(bahis && G.recepSayi === 0, 'Bahisten vazgeçmek el hakkı tüketti.');
  sonuc.push('Recep haftada ' + P1.recepHafta + ' el. Pazar kapalı, pazartesi yeniden açık.');

  const tahsil = () => odemeler('ev');
  await ac(5, {dk:1100, t:DENGE.START});
  await oyna(tahsil, () => 'z');
  bak(G.taksit && !G.kacis && !G.bordro, 'Zorunlu ödeme güçlüğü kaçış sayıldı.');
  let baba = DENGE.FATHER_DEBT, kacis = 0;
  for (let sira = 1; sira <= 3; ++sira) {
    await ac(5 + (sira - 1) * 7, {dk:1100, baba, kacis});
    await oyna(tahsil, () => 'z');
    const kalan = (baba - DENGE.COLLECT_FORCE) * (1 + DENGE.MISS_INTEREST);
    bak(G.taksit && G.kacis === sira && ayni(G.baba, kalan) &&
        ayni(gider('Baba borcu'), DENGE.COLLECT_FORCE), 'Kaçış veya cuma kesintisi.');
    kacis = G.kacis;
    if (sira === 1) {
      bak(!G.bordro && !bordro(), 'İlk kaçışta haciz.');
    } else {
      const oran = P1.haciz[sira - 2];
      bak(oran > 0 && P1.bordro > 0 && G.bordro === P1.bordro &&
          G.haciz === sira - 1, 'Haciz kademesi.');
      // Son kesintiden sonra fazladan bir tam mesai daha oyna. Ücretin
      // tümü kolda kalmalı ve daha önceki kesintiler tekrar etmemeli.
      for (let i = 0; i <= P1.bordro; ++i) {
        await oyna(yeniGun);
        const once = sureliBakiye(), borc = G.baba, kazanc = G.ist.kaz;
        const eski = gider('Baba borcu'), hacizli = i < P1.bordro;
        bak(!!bordro() === hacizli, 'Bordro süresi hatalı.');
        await oyna(depo, liste => {
          if (liste.some(s => s.id === 'kir')) return 'kir';
          const yazi = liste.find(s => s.id === 'mesai')?.m.textContent;
          bak(yazi && yazi.includes('%' + Math.round(100 * oran) + ' haciz') === hacizli,
              'İş seçeneğinde haciz oranı hatalı.');
          return 'mesai';
        });
        const brut = G.ist.kaz - kazanc;
        const kesinti = hacizli ? Math.min(borc, brut * oran) : 0;
        bak(G.calisti && brut > 0 && ayni(sureliBakiye() - once, brut - kesinti), 'Net maaş.');
        bak(ayni(borc - G.baba, kesinti) && ayni(gider('Baba borcu') - eski, kesinti),
            'Haciz, borç bakiyesi ve gider uyuşmadı.');
        bak(G.bordro === Math.max(0, P1.bordro - i - 1), 'Bordro sayacı.');
      }
      sonuc.push(sira + '. gönüllü kaçışta ' + P1.bordro + ' maaştan %' + Math.round(100 * oran) +
                 ' borca gitti. İzleyen maaş kesintisiz.');
    }
    baba = G.baba;
  }
  return sonuc;
}"""


def main():
    hatalar = []
    with sync_playwright() as p:
        tarayici = p.chromium.launch()
        try:
            sayfa = tarayici.new_page()
            sayfa.on('pageerror', lambda e: hatalar.append(str(e)))
            sayfa.goto(URL)
            print(*sayfa.evaluate(DENE), sep='\n')
        finally:
            tarayici.close()
    if hatalar:
        raise RuntimeError(hatalar)
    print('GEÇTİ')


if __name__ == '__main__':
    main()
