"""TarikLab'dan uyarlanan beş ek. python3 test/ilham.py

1. Liste: 11. günden önce kapalı, altıdan üç, günde bir adım, kâr yok, üçü de bitebilir.
2. Mahir Efendi: üç cumartesi, saat o an gelir, bedel vadesinde gelir. Susan da geri koyan da tutarlı.
3. Kat turu: üç ses, iki arıza bir çorba, evsize kapalı.
4. Akrep Postası: pazartesi çıkar, manşet gerçekten olana dayanır, tekrar etmez.
5. Kol: yalnız okur. Bu gecenin hesabı kapıya gelenle aynıdır.
Hiçbiri oyunun zarına dokunmaz ve eski haftada (?sade=1) görünmez.
"""
import asyncio, runpy
from pathlib import Path
from playwright.async_api import async_playwright

D = Path(__file__).resolve().parent
AY = runpy.run_path(str(D / 'ay.py'))
KUR = """async () => {
  window.bak = (ok, ne) => { if (!ok) throw Error(ne); };
  Ses.basla = () => {}; elle = true; __tohum(15);
  window.kurOyun = async fark => {
    Dakka.kapat(); Panel.kapat();
    const g = {...yeniOyun('Sema'), gun:12, t:50, gost:50, dk:1000, elifSaat:22, yardimBitti:true, itibar:6, ...fark};
    await oyunuAc(g); await ad(65); Mahalle.sabah();
    bak(G === g && !Panel.acik, 'Kurulum');
  };
  // Panel açılana kadar ilerle, metni bitir.
  window.panel = async () => { for (let i = 0; i < 900 && !(Panel.acik && Panel.bitti && Panel.coz); i++) { if (Panel.acik && !Panel.bitti) Panel.onay(); await ad(); } bak(Panel.acik, 'Panel açılmadı'); return Panel.sc.map(s => s.id); };
  window.sec = async id => { const i = Panel.sc.findIndex(s => s.id === id); bak(i >= 0 && !Panel.sc[i].kapali, 'Seçenek yok: ' + id + ' / ' + Panel.sc.map(s => s.id)); Panel.sec(i); await ad(3); };
  window.gecis = async () => { await panel(); Panel.sec(0); await ad(3); };
  window.sayfa = id => { Dakka.kapat(); Dakka.ac(id); bak(Dakka.sayfa === id && Dakka.acik, 'Sayfa açılmadı: ' + id); };
  window.tikla = id => { const b = $('telIcerik').querySelector('[data-islem="' + id + '"]'); bak(b && !b.disabled, 'Düğme kapalı: ' + id + ' ' + (b?.textContent || 'yok')); b.click(); };
  window.okuSayfa = () => $('telIcerik').textContent;
}"""
LISTE = """async () => {
  const kimlik = Object.keys(Liste.is);
  bak(kimlik.length === 6 && kimlik.every(k => Liste.is[k][4].length === 3 && Liste.is[k][4].every(a => a[3].length === 2 && a[2] > 0)), 'Altı iş, üçer adım, ikişer yol');
  await kurOyun({gun:ONERI_LISTE.ilk - 1}); sayfa('liste');
  bak(!$('telIcerik').querySelector('[data-islem]'), 'Liste erken açıldı');
  // Bütün işler iki yolla da biter, kâr çıkmaz.
  for (const yol of [0, 1]) for (const grup of [kimlik.slice(0, 3), kimlik.slice(3)]) {
    await kurOyun({gun:11, t:90}); sayfa('liste');
    for (const id of grup) tikla('sec_' + id);
    bak(G.liste.sec.length === 3 && !$('telIcerik').querySelector('[data-islem^="sec_"]'), 'Üçten fazla seçiliyor');
    const bas0 = G.t, itibar = G.itibar;
    for (let n = 0; n < 9; n++) {
      const id = grup[n / 3 | 0], h = $('telIcerik').querySelectorAll('[data-islem^="liste_"]');
      bak(h.length > 0, 'Adım yok');
      tikla('liste_' + id + '_' + n % 3 + '_' + yol);
      bak(!$('telIcerik').querySelector('[data-islem^="liste_"]'), 'Aynı gün ikinci adım açık: ' + id);
      Dakka.kapat(); G.gun++; G.dk = 1000; sayfa('liste');
    }
    bak(Liste.biten().length === 3, 'Bitmedi: ' + Liste.biten());
    bak(G.t < bas0 && G.itibar <= itibar + 2, 'Liste kâr etti: ' + [bas0, G.t, itibar, G.itibar]);
    const s = []; Liste.fis(s); bak(s[0][1].startsWith('3/3') && Liste.soz('kac'), 'Dekont satırı');
    Dakka.kapat();
  }
  // Saati yetmeyene ücretli yol kapalı, parasız yol açık kalır.
  await kurOyun({gun:12, t:.9, liste:{sec:['deniz','gece','mum'], adim:{deniz:1, gece:0, mum:0}, son:'', gun:0}}); sayfa('liste');
  bak($('telIcerik').querySelector('[data-islem="liste_deniz_1_0"]').disabled, 'Bileti saatsiz aldı');
  bak(!$('telIcerik').querySelector('[data-islem="liste_deniz_1_1"]').disabled, 'Bedava yol kapalı');
  // Temiz dilde takma yer adları görünmez.
  Ayar.deger.sert = false; Dakka.degis('ana'); Dakka.degis('liste');
  bak(!/Sikkale|Sokhane|Sokkum/.test(okuSayfa()), 'Temiz dilde kaba ad: ' + okuSayfa());
  Ayar.deger.sert = true; Dakka.kapat();
  // Öteki kıyıda salt okunur.
  await kurOyun({gun:22, ebediye:{gun:2, is:false, kasa:0, durdurma:0, dikkat:0}, liste:{sec:['deniz','gece','mum'], adim:{deniz:1, gece:3, mum:0}, son:'', gun:0}});
  Dakka.ac('liste'); bak(!$('telIcerik').querySelector('[data-islem]') && okuSayfa().includes('Öteki kıyıda'), 'Ebediye’de adım atılıyor'); Dakka.kapat();
  return true;
}"""
MAHIR = """async () => {
  const a = ONERI_MAHIR;
  bak(a.gunler.every(g => (g - 1) % 7 === 5), 'Cumartesi değil');
  for (const n of noktalar) if (n.ad !== 'Mahir Efendi') bak(Math.hypot(n.x - a.x, n.y - a.y) > 26, 'Üst üste: ' + n.ad);
  const git = async () => { bak(Mahir.aktif(), 'Gelmedi'); const n = noktalar.filter(x => x.ad === 'Mahir Efendi'); bak(n.length === 1, 'Nokta ' + n.length); void n[0].fn(); return panel(); };
  // Hayır. Hiçbir şey değişmez, aynı akşam ikinci teklif yok.
  await kurOyun({gun:13, dk:1100}); let t = G.t; await git(); bak(Panel.sc[Panel.i].id === 'x', 'İmza vurgulu'); await sec('x'); await gecis();
  bak(Math.abs(G.t - t) < 1.6 && !G.mahir.acik && !Mahir.aktif() && G.mahir.hayir === 1, 'Hayır ' + JSON.stringify([t, G.t, G.mahir, Mahir.aktif()]));
  // Tok olana satmaz. Aynı akşam eksilirsen teklif açılır.
  await kurOyun({gun:13, dk:1100, t:a.tok + 3}); await git(); bak(Panel.sc.length === 1 && Panel.metin.includes('eksiği olana'), 'Tok olana teklif'); await gecis();
  G.t = a.tok - 1; bak(Mahir.aktif() && !G.mahir?.imza, 'Tokluk günü kapattı'); await git(); bak(Panel.sc.some(s => s.id === 'imza'), 'Eksilince teklif yok'); await sec('x'); await gecis();
  await kurOyun({gun:12, dk:1100}); bak(!Mahir.aktif(), 'Cuma geldi');
  await kurOyun({gun:13, dk:1000}); bak(!Mahir.aktif(), 'Gündüz geldi');
  // Elif'in yarım günü: vade sabahı kolundan çıkar, akşam yüzleşirsin.
  for (const c of ['geri', 'sus']) {
    await kurOyun({gun:13, dk:1100}); t = G.t; await git(); await sec('imza'); await gecis();
    bak(Math.abs(G.t - t - a.gun) < 1.6 && G.mahir.acik.tur === 'elif', 'Yarım gün gelmedi');
    G.gun = G.mahir.acik.gun - 1; Mahir.sabah(); G.elifSaat = 22; await Mahir.yuzles(); bak(G.mahir.acik && G.elifSaat === 22, 'Erken hesap');
    G.gun++; Mahir.sabah(); Mahir.sabah(); bak(Math.abs(G.elifSaat - 22 + a.kayip) < 1e-6, 'Kolundan bir kez çıkmadı: ' + G.elifSaat);
    t = G.t; void Mahir.yuzles(); await panel(); await sec(c); await gecis();
    bak(!G.mahir.acik && G.mahir[c] === 1, 'Hesap kapanmadı');
    bak(c === 'geri' ? Math.abs(G.t - t + a.kayip) < 1.6 && Math.abs(G.elifSaat - 22) < 1.6 : Math.abs(G.t - t) < 1.6 && G.elifSaat < 10.1, c + ' ' + [t, G.t, G.elifSaat]);
  }
  // Nuri'nin kasası. Borç azsa borcu eksiye düşürmez, borç yoksa nakit verir.
  for (const [baba, m] of [[96, 24], [10, 10], [0, a.nakit]]) {
    await kurOyun({gun:20, dk:1100, baba, itibar:6}); t = G.t; await git(); await sec('imza'); await gecis();
    bak(G.baba === Math.max(0, baba - m) && G.mahir.acik.m === m, 'Borç ' + [baba, G.baba, G.mahir.acik.m]);
    bak(Math.abs(G.t - t - (baba ? 0 : m)) < 1.6, 'Nakit');
    const lim = veresiyeLimiti(); G.gun = G.mahir.acik.gun; void Mahir.yuzles('bakkal'); await panel(); await sec('sus'); await gecis();
    bak(G.itibar === 6 - a.kus && veresiyeLimiti() === 0 && lim > 0, 'Nuri unuttu');
  }
  // Kaçılan yüzleşme ertesi sabah susmak sayılır.
  await kurOyun({gun:20, dk:1100}); await git(); await sec('imza'); await gecis(); G.gun = G.mahir.acik.gun + 1; Mahir.sabah();
  bak(!G.mahir.acik && G.mahir.sus === 1 && G.mahir.nuri && Mahir.ilan().includes('Nuri'), 'Kaçınca kapanmadı');
  // Babadan bir gün.
  await kurOyun({gun:27, dk:1100, izler:{9:'a', 16:'b', 23:'c'}, yorgun:true}); await git(); await sec('imza'); await gecis();
  bak(!G.izler[23] && G.izler[16] && !G.yorgun && G.mahir.ani && Mahir.soz('kac').includes('babanın'), 'Hatıra');
  const s = []; Mahir.fis(s); bak(s.length === 1, 'Dekont');
  return true;
}"""
KAT = """async () => {
  const a = ONERI_KAT, k = Object.values(Katlar.sahne);
  bak(k.length === 12 && k.filter(s => [s[2], s[3]].some(c => c[2].ariza)).length >= 6, 'Sahneler');
  await kurOyun({gun:10, dk:1210, evsiz:true}); bak(!Katlar.acik(), 'Evsize açık');
  await kurOyun({gun:11, dk:1210}); bak(!Katlar.acik(), 'Yanlış gün');
  const gorulen = new Set();
  await kurOyun({gun:10, dk:1210});
  for (const gun of a.gunler) {
    G.gun = gun; G.dk = 1210; G.t = 40; bak(Katlar.acik(), 'Kapalı ' + gun);
    const dk = G.dk; let ariza = 0; const is = Katlar.gez();
    for (let i = 0; i < a.tur; i++) {
      const id = (await panel()).filter(x => x !== 'don'); bak(id.length === a.ses - i, 'Ses sayısı ' + id.length);
      const iyi = id.find(x => [2, 3].some(j => Katlar.sahne[x][j][2].ariza)) || id[0]; await sec(iyi); await panel(); gorulen.add(iyi);
      const j = Katlar.sahne[iyi][3][2].ariza ? 1 : 0; ariza += Katlar.sahne[iyi][2 + j][2].ariza || 0; await sec('s' + j);
    }
    await gecis(); await is;
    bak(G.dk - dk >= a.tur * a.dk && G.dk - dk < 240 && !Katlar.acik(), 'Süre ' + (G.dk - dk));
    bak((G.katlar.corba === gun + 1) === (ariza >= a.corba), 'Çorba ' + ariza);
    if (ariza >= a.corba) { G.gun++; G.yedi = false; Katlar.sabah(); bak(G.yedi && Katlar.ilan().includes('tencere'), 'Çorba gelmedi'); }
  }
  bak(gorulen.size === a.gunler.length * a.tur, 'Ses tekrarlandı ' + gorulen.size);
  // Evdeki seçenek gerçekten açılır.
  await kurOyun({gun:17, dk:1210}); void ev(); const s = await panel(); bak(s.includes('kat') && s[0] === 'u', 'Evde yok: ' + s); await sec('x');
  return true;
}"""
GAZETE = """async () => {
  await kurOyun({gun:7}); Gazete.sabah(); bak(!G.gazete.sayilar.length, 'Pazar çıktı');
  const manset = [];
  for (const [gun, fark, beklenen] of [[8, {verilen:9}, 'comert'], [15, {verilen:9, kazK:2}, 'bilek'], [22, {}, null], [29, {}, null]]) {
    G.gun = gun; for (const k in fark) G.ist[k] = (G.ist[k] || 0) + fark[k]; Gazete.sabah(); Gazete.sabah();
    const s = G.gazete.sayilar.at(-1); manset.push(s.m); bak(s.gun === gun, 'Çıkmadı'); if (beklenen) bak(s.m === beklenen, gun + ' ' + s.m);
    Dakka.kapat(); Dakka.ac('haber'); bak($('telIcerik').querySelector('.gazete') && okuSayfa().includes(Gazete.manset[s.m][1]), 'Sayfa');
  }
  bak(G.gazete.sayilar.length === 4 && new Set(manset).size === 4, 'Manşet tekrarı ' + manset);
  // Her manşetin spotu boş ya da bozuk değil.
  const f = {...G.gazete.sayilar[0].f, vurgun:2, calinan:7, kazK:3, kumarNet:-20};
  for (const [k, [, b, spot]] of Object.entries(Gazete.manset)) { const y = b + spot(f); bak(!/undefined|NaN|null/.test(y) && y.length > 40, k + ' ' + y); }
  // Temiz dilde kaba adlar yok, kayıttan sonra gazete aynı.
  Ayar.deger.sert = false;
  const temiz = Gazete.ilanlar.map((_, i) => Gazete.sayfa({...G.gazete.sayilar[0], ilan:[i]}).textContent).join(' ');
  bak(!/Otuzbir|Döllük|Yaraklı|Dalıyarak|Ampınar|Sikkale|Sokhane/.test(temiz), 'Temiz dilde kaba ilan'); Ayar.deger.sert = true;
  const once = JSON.stringify(G.gazete); bak(JSON.stringify(JSON.parse(once)) === once, 'Kayda sığmıyor');
  Dakka.kapat(); return true;
}"""
KOL = """async () => {
  await kurOyun({gun:19, dk:1100, t:18, yorgun:true, borclar:[{gun:19, m:36, ana:24}, {gun:22, m:36, ana:24}], taksit:false, baba:60});
  const once = JSON.stringify({...G, telefon:0, sozler:0}); sayfa('kol'); bak(JSON.stringify({...G, telefon:0, sozler:0}) === once, 'Kol sayfası durumu değiştirdi');
  const s = Kol.aksam(); bak(s.length === 2 && s[0][1] === 36 && s[1][1] === 24, 'Cuma hesabı ' + JSON.stringify(s));
  bak(okuSayfa().includes('eksik') && $('telSaat').classList.contains('cizgiAlti'), 'Eksiği söylemedi: ' + okuSayfa());
  oy.nefes = 10; tikla('kol_nefes'); bak(oy.nefes === 100 && $('telIcerik').querySelector('[data-islem="kol_nefes"]').disabled, 'Nefes');
  G.t = 200; Dakka.degis('ana'); Dakka.degis('kol'); bak(!$('telSaat').classList.contains('cizgiAlti') && okuSayfa().includes('kalır'), 'Bolken uyarı');
  bak(okuSayfa().includes('Mesaide verim %' + Math.round(isCarpan() * 100)), 'Verim'); Dakka.kapat();
  await kurOyun({gun:21, dk:1100, kiraTamam:false, veresiye:3}); const p = Kol.aksam(); bak(p.map(x => x[0]).join() === 'kira,veresiye' && Math.abs(p[0][1] - enf(DENGE.RENT)) < 1e-9, 'Pazar hesabı');
  return true;
}"""

KAYDET = """async () => {
  const ayni = (a, b) => a.length === b.length && a.every(x => b.includes(x)), e = Kayit.EK_AD;
  bak(ayni(e.liste, Object.keys(Liste.is)) && ayni(e.kat, Object.keys(Katlar.sahne)) && ayni(e.manset, Object.keys(Gazete.manset)) && e.ilan === Gazete.ilanlar.length, 'Kayıttaki ad listeleri dosyalarla aynı değil');
  await kurOyun({gun:22, dk:500, t:70, kart:'Sabah', kol:{nefes:'A22'},
    liste:{sec:['deniz','gece','mum'], adim:{deniz:3, gece:1, mum:0}, son:'x', gun:21},
    mahir:{imza:2, geri:1, sus:0, hayir:0, bitti:{13:'imza', 20:'imza'}, acik:{tur:'nuri', gun:25, m:24}},
    katlar:{gorulen:['legen','kova'], ariza:2, tur:2, son:17, corba:18}});
  bak(G.gazete.sayilar.length === 1, 'Gazete yok');
  Kayit.dene(true); const ham = Object.values(localStorage).find(x => x.includes('"mahir"')); bak(ham, 'Kayıt yazılmadı');
  return JSON.stringify([G.liste, G.mahir, G.katlar, G.gazete, G.kol, G.kart]);
}"""
OKU = """() => {
  const k = Kayit.oku(); if ($('devam').hidden || !k) throw Error('Başlık ekranı kaydı açamadı: ' + Kayit.okumaHatasi);
  const ad = Object.keys(localStorage).find(x => localStorage[x].includes('"mahir"')), ham = localStorage[ad];
  for (const boz of [k => k.liste.sec = ['yok'], k => k.mahir.acik.tur = 'elma', k => k.katlar.gorulen = 3, k => k.gazete.sayilar[0].m = 'yok', k => k.gazete.sayilar[0].ilan = [99], k => k.kart = 5]) {
    const y = JSON.parse(ham); boz(y); localStorage[ad] = JSON.stringify(y);
    if (Kayit.oku()) throw Error('Bozuk ek kabul edildi: ' + boz);
  }
  const eski = JSON.parse(ham); for (const x of ['liste', 'mahir', 'katlar', 'gazete', 'kol', 'kart']) delete eski[x];
  localStorage[ad] = JSON.stringify(eski); if (!Kayit.oku()) throw Error('Eksiz eski kayıt açılmadı');
  localStorage[ad] = ham;
  return JSON.stringify([k.liste, k.mahir, k.katlar, k.gazete, k.kol, k.kart]);
}"""


async def main():
    import re
    for f in ('liste', 'mahir', 'katlar', 'gazete', 'kol'):
        kaynak = (D.parent / f'oyun/{f}.js').read_text(encoding='utf8')
        assert not re.search(r'\b(R|rnd|ri|pick|sozSec|Math\.random)\(', kaynak), f + ' zar atıyor'
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for ad, kod in [('Liste', LISTE), ('Mahir', MAHIR), ('Kat turu', KAT), ('Gazete', GAZETE), ('Kol', KOL)]:
            hata = []
            pg = await b.new_page(viewport={'width': 640, 'height': 360})
            pg.on('pageerror', lambda e: hata.append(str(e)))
            await pg.add_init_script(AY['TOHUM'] + ';window.requestAnimationFrame=()=>0')
            await pg.goto(AY['URL'])
            await pg.add_script_tag(content=AY['KOD'])
            await pg.evaluate(KUR)
            assert await asyncio.wait_for(pg.evaluate(kod), 240)
            assert not hata, hata
            await pg.close()
            print('GEÇTİ ·', ad, flush=True)
        hata = []
        pg = await b.new_page()
        pg.on('pageerror', lambda e: hata.append(str(e)))
        await pg.add_init_script(AY['TOHUM'] + ';window.requestAnimationFrame=()=>0')
        await pg.goto(AY['URL'])
        await pg.add_script_tag(content=AY['KOD'])
        await pg.evaluate(KUR)
        once = await pg.evaluate(KAYDET)
        await pg.reload()
        assert once == await pg.evaluate(OKU), 'Kayıt değişti'
        assert not hata, hata
        await pg.close()
        print('GEÇTİ · Kayıt, yeniden açılış, altı bozuk örnek, eski kayıt', flush=True)
        # Sabah kartı insan için gerçek zamanda (normal akış .82): E ile geçilir, basılmazsa kendiliğinden kapanır.
        pg = await b.new_page(viewport={'width': 640, 'height': 360})
        pg.on('pageerror', lambda e: hata.append(str(e)))
        await pg.add_init_script(AY['TOHUM'])
        await pg.goto(AY['URL'])
        await pg.add_script_tag(content=AY['KOD'])
        await pg.evaluate(KUR)
        for tus, en_cok in (('KeyE', 2600), (None, 14700)):
            await pg.evaluate("async () => { elle = true; await kurOyun({gun:19, dk:1330}); elle = false; window.kartBas = performance.now(); void yeniGun(); }")
            await pg.wait_for_function("$('perde').classList.contains('ac') && !$('perdeGec').hidden", timeout=6000)
            if tus:
                await pg.wait_for_timeout(900)
                await pg.keyboard.press('e')
            await pg.wait_for_function("!$('perde').classList.contains('ac') && $('perdeGec').hidden && G.akar", timeout=en_cok)
            sure = await pg.evaluate("performance.now() - kartBas")
            assert (sure < 3000) if tus else (sure > 3400), (tus, sure)
            assert await pg.evaluate("G.kart.includes('Bayrama') && G.kart.includes('biriktir')"), 'Kart metni saklanmadı'
        assert not hata, hata
        await pg.close()
        print('GEÇTİ · Sabah kartı E ile geçildi, basılmayınca kendiliğinden kapandı', flush=True)
        pg = await b.new_page()
        pg.on('pageerror', lambda e: hata.append(str(e)))
        await pg.goto(AY['URL'] + '?sade=1')
        s = await pg.evaluate("[typeof Liste, Liste, Mahir, Katlar, Gazete, Kol].slice(1).every(x => x === undefined) && LAF.length")
        assert s == 6 or s and s < 20, s
        assert not hata, hata
        await b.close()
    print('GEÇTİ · Eski hafta beş eki görmez')
if __name__ == '__main__':
    asyncio.run(main())
