"""Fable denge turunun dört kuralı. python3 test/fable.py

1. Kira ya da taksit sabaha çıkarmayacaksa vurgulu seçenek ödememektir.
2. Uzun oyunda zorla tahsilat yarınki mesaiyi, evsize yatak parasını da bırakır.
3. Bayramda yevmiye katlanır ve bayram beş gün önceden duyurulur.
4. Elif darda altı saat ödünç verir, sayar, vaktinde dönmezse küser, ödenince barışır.
5. Tahliye edilen, birikmiş kirayı kapatırsa anahtarı geri alır.
Eski hafta (?sade=1) bu kuralların hiçbirini görmez.
"""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright

URL = (Path(__file__).resolve().parent.parent / 'oyun/index.html').as_uri()
KUR = """async sade => {
  window.bak = (ok, ne) => { if (!ok) throw Error(ne); };
  Ses.basla = () => {}; elle = true;
  // Açılış konuşmasını denge robotunun eliyle geç.
  POL = {temel: [], sira: []};
  void oyunuAc(); await ad(3); await cevap();
  bak(G && !Panel.acik && SADE === sade, 'Açılış bitmedi: ' + [Panel.acik, G?.mesgul, sahne, G?.akar]);
}"""
UZUN = """async () => {
  const secili = () => Panel.sc[Panel.i].id;
  const bekle = async () => { for (let i = 0; i < 900 && !(Panel.acik && Panel.bitti); i++) { if (Panel.acik) Panel.onay(); await ad(); } bak(Panel.acik, 'Panel açılmadı'); };
  // Seçimi yap, ardından gelen konuşmaları robot kapatsın.
  const kapat = async id => { Panel.sec(Panel.sc.findIndex(s => s.id === id)); await ad(3); await cevap(); Panel.kapat(); };
  // 1. Kira: paran yetiyor ama sabaha çıkarmıyor.
  Object.assign(G, {gun: 7, dk: 1260, t: enf(DENGE.RENT) + 6, kiraTamam: false});
  void kira(true); await bekle();
  bak(secili() === 'x', 'Öldüren kira vurgulu: ' + secili());
  await kapat('x');
  G.t = enf(DENGE.RENT) + sabahCizgisi() + 2; G.kiraTamam = false; G.kiraSeri = 0;
  void kira(true); await bekle();
  bak(secili() === 'o', 'Ödenebilir kira vurgusuz');
  await kapat('x');
  // 2. Tahsilat tabanı.
  G.evsiz = false; G.dk = 1320;
  bak(Math.abs(vadeciBirakir() - sabahCizgisi() - P1.birakir) < 1e-9 && P1.birakir >= 0, 'Vadeci yarınki mesaiyi bırakmıyor');
  G.evsiz = true;
  bak(Math.abs(vadeciBirakir() - sabahCizgisi() - P1.birakir - P1.kahve) < 1e-9, 'Evsizin yatak parası kalmadı');
  G.evsiz = false; G.kacis = 1;
  bak(Math.abs(vadeciBirakir() - sabahCizgisi() - P1.birakir + P1.sabir) < 1e-9, 'Kaçağa aynı pay kaldı');
  G.kacis = 9; G.evsiz = true; bak(Math.abs(vadeciBirakir() - sabahCizgisi() + 8) < 1e-9, 'Sabrı biten Vadeci eski sert payı bırakmıyor');
  G.evsiz = false;
  G.kacis = 0; G.devir = 2;
  bak(Math.abs(krediBirakir() - sabahCizgisi() + 8) < 1e-9 && vadeciBirakir() > krediBirakir(), 'Krediyi erteleyen aynı payı aldı');
  G.devir = 0;
  // 3. Bayram.
  const a = ONERI_TAKVIM;
  G.gun = a.bayram - a.duyuru; bak(Takvim.ilan().includes('Bayrama ' + a.duyuru + ' gün'), 'Erken duyuru yok');
  G.gun = a.bayram - 1; bak(Takvim.ilan().includes('Yarın bayram') && Takvim.yevmiyeCarpani() === 1, 'Arife');
  G.gun = a.bayram; bak(Takvim.bayram() && Takvim.yevmiyeCarpani() === a.bayramYevmiye && a.bayramYevmiye > 1, 'Bayram yevmiyesi');
  G.gun = a.bayram + 1; bak(Takvim.yevmiyeCarpani() === 1 && !Takvim.ilan().includes('Bayram'), 'Bayram uzadı');
  // 4. Elif'in kolu.
  const k = ONERI_KARDES;
  Object.assign(G, {gun: 10, dk: 1320, elifSaat: k.taban + k.odunc - 1, t: 5});
  bak(!Kardes.verir(), 'Elif kendi gününü verdi');
  G.elifSaat = 40; G.t = sabahCizgisi() + k.sikisik + 1;
  bak(!Kardes.verir(), 'Darda değilken verdi');
  G.t = 5; bak(Kardes.verir() && elifSecenekleri().some(s => s.id === 'odunc'), 'Darda vermedi');
  const kaz = G.ist.kaz; elifKarari('odunc');
  bak(G.t === 5 + k.odunc && G.elifSaat === 40 - k.odunc && G.elifOdunc.m === k.odunc && G.ist.kaz === kaz, 'Ödünç hesabı');
  bak(!Kardes.verir(), 'İkinci ödünç açıldı');
  G.t = 30; const verilen = G.ist.verilen;
  elifKarari('aktar'); bak(G.elifOdunc.m === k.odunc - ONERI_ELIF.aktar && G.ist.verilen === verilen, 'Geri ödeme bağış sayıldı');
  G.gun = G.elifOdunc.gun + 1; Kardes.sabah(); bak(G.elifKus, 'Vade geçti, küsmedi');
  while (G.elifOdunc) elifKarari('aktar');
  bak(!G.elifKus && G.elifSaat === 40, 'Ödenince barışmadı');
  const s = []; Kardes.fis(s); bak(s[0][1].includes('ödendi'), 'Dekont satırı');
  G.ebediye = {gun: 1}; G.t = 1; bak(!Kardes.verir(), 'Ebediye’de ödünç'); delete G.ebediye;
  // 5. Tahliyenin dönüşü: birikeni kapatan anahtarı alır, yetmeyene düğme kapalı, dönüşüme imza atana yol yok.
  Object.assign(G, {gun: 16, dk: 800, t: 80, evsiz: true, kiraSeri: 2, kiraBorc: 57}); G.gunDefteri = {};
  bak(donusVar() && sokakNotu().includes('anahtarı verir'), 'Dönüş yolu görünmüyor');
  const hatice = noktalar.find(n => n.ad === 'Hatice Teyze');
  void hatice.fn(); await bekle();
  bak(secili() === 'x' && Panel.metin.includes(fmt(57)), 'Anahtar paneli: ' + Panel.metin);
  Panel.sec(Panel.sc.findIndex(s => s.id === 'o')); await ad(3); await cevap(); Panel.kapat();
  bak(!G.evsiz && G.kiraBorc === 0 && G.kiraSeri === 0 && Math.abs(G.t - 23) < 1 && !donusVar(), 'Eve dönülmedi: ' + [G.evsiz, G.kiraBorc, G.t]);
  bak(noktalar.find(n => n.fn === ev).ad === 'Eve gir', 'Kapı adı');
  Object.assign(G, {evsiz: true, kiraSeri: 2, kiraBorc: 57, t: 40});
  void hatice.fn(); await bekle(); Panel.sec(Panel.sc.findIndex(s => s.id === 'o')); await ad(3);
  bak(G.evsiz && Panel.acik, 'Saati yetmeyen anahtarı aldı'); await kapat('x');
  G.gunDefteri = {akrep: {bina: {gun: 12, soz: 'x'}}}; bak(!donusVar(), 'Yıkılan binaya dönüş'); G.gunDefteri = {};
  G.ebediye = {gun: 1}; bak(!donusVar(), 'Ebediye’de dönüş'); delete G.ebediye; G.evsiz = false;
  return true;
}"""
SADE = """async () => {
  const bekle = async () => { for (let i = 0; i < 900 && !(Panel.acik && Panel.bitti); i++) { if (Panel.acik) Panel.onay(); await ad(); } };
  Object.assign(G, {gun: 7, dk: 1260, t: enf(DENGE.RENT) + 6, kiraTamam: false});
  void kira(true); await bekle();
  bak(Panel.sc[Panel.i].id === 'o', 'Eski haftada kira vurgusu değişti');
  bak(Math.abs(vadeciBirakir() - (sabahCizgisi() - 8)) < 1e-9, 'Eski haftada tahsilat tabanı değişti');
  G.evsiz = true; G.kiraBorc = 5; G.kiraSeri = 2; bak(!donusVar(), 'Eski haftada dönüş'); G.evsiz = false;
  G.elifSaat = 40; G.t = 1; bak(!Kardes.verir(), 'Eski haftada ödünç');
  return true;
}"""


async def main():
    hatalar = []
    async with async_playwright() as pw:
        br = await pw.chromium.launch()
        for sade, kod in ((False, UZUN), (True, SADE)):
            pg = await br.new_page(viewport={'width': 640, 'height': 360})
            pg.on('pageerror', lambda e: hatalar.append(str(e)))
            await pg.add_init_script('window.requestAnimationFrame=()=>0')
            await pg.goto(URL + ('?sade=1' if sade else ''))
            await pg.add_script_tag(path=str(Path(__file__).with_name('denge_bot.js')))
            await pg.evaluate(KUR, sade)
            await pg.evaluate(kod)
            await pg.close()
        await br.close()
    if hatalar:
        raise RuntimeError('\n'.join(hatalar))
    print('GEÇTİ · güvenli vurgu, tahsilat tabanı, bayram yevmiyesi, Elif’in ödüncü ve eve dönüş · eski hafta aynı')

asyncio.run(main())
