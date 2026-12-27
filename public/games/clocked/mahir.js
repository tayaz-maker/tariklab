'use strict';

// Son 100 Gün'ün komisyoncusu. Hiç zorlamaz, hep razı eder. Verdiği saat o an
// koluna geçer. Bedeli birkaç gün sonra gelir ve yakınındaki biri öder.
// Üç cumartesi akşamı, köprü yolundaki lambanın altında durur.
const ONERI_MAHIR = {
  gunler:[13, 20, 27], acilis:1080, kapanis:1410, // 18.00–23.30
  x:905, y:189,
  tok:60,                           // Kolunda bundan çok varsa teklif yok. Komisyoncu eksiği olana satar.
  gun:8, kayip:12, gunBedel:5,      // Yarım gün Elif'in kolundan çıkar, dördü komisyon. Beş gün sonra anlaşılır.
  borc:24, nakit:12, borcBedel:5, komisyon:2, kus:3, // Bir taksit. Nuri'nin kasasından çıkar.
  uyku:6                            // Altı saat. Bedeli babandan bir hatıra.
};
const Mahir = (() => {
  if (SADE) return;
  const a = ONERI_MAHIR;
  const yol = () => a.gunler.indexOf(G.gun);
  const defter = () => G.mahir ??= { imza:0, geri:0, sus:0, hayir:0, bitti:{} };
  const aktif = () => !!G && !G.ebediye && !G.kule && !G.bitti && yol() >= 0 && !G.mahir?.bitti?.[G.gun] &&
    G.dk >= a.acilis && G.dk < a.kapanis;
  const kisi = () => ({ ad:'Mahir Efendi', sh:Yuzler.al('mahir', 'iyi') });
  const teklif = [
    { s:() => '“Mahir. Komisyoncuyum. Yarım gününüz mü eksik? Buluruz. Bir yerde mutlaka bir yarım gün vardır, sahibi farkında olmaz.”',
      alt:() => '+' + fmt(a.gun) + ' · komisyonu kesti, sahibi sonra belli olur', hayir:'“Elbette,” dedi, kalemi elinde unuttu. Bilerek.',
      imza() { al(a.gun); G.mahir.acik = { tur:'elif', gun:G.gun + a.gunBedel }; return 'Mürekkep kurumadı. Hesabı o ödedi. Merdiveni ikişer ikişer çıktın.'; } },
    { s:() => G.baba > 0 ? '“Borç mu?” dedi, kalemini çevirerek. “Dünyada hep aynı miktar saat vardır. Sizde azsa birinde duruyordur. Yakınınızda birinde, mesela.”' :
        '“Borcunuz yokmuş. Ne hoş. Peki birikim? Dünyada hep aynı miktar saat vardır. Sizde azsa yakınınızda birinde duruyordur.”',
      alt:() => (G.baba > 0 ? 'baba borcundan ' : '+') + fmt(tutar()) + (G.baba > 0 ? ' düşer' : '') + ' · kimin kasasından, sormadın', hayir:'“Dürüstlük,” dedi, “en pahalı ürünümüz.” Şapkasını düzeltti.',
      imza() { const t = tutar(); if (G.baba > 0) G.baba -= t; else al(t); G.mahir.acik = { tur:'nuri', gun:G.gun + a.borcBedel, m:t }; return 'Rakam küsuratlıydı. Küsurat seni rahatsız etti, imzaladın.'; } },
    { s:() => '“Yorgunsunuz. Altı saat veririm. Karşılığında tek bir gün, babanızla bir gün. Zaten bitmiş bir gün, ne işinize yarar?”',
      alt:() => '+' + fmt(a.uyku) + ' · babandan bir hatıra', hayir:'“O günde ne vardı?” diye sordu, ilk kez merakla. Anlattın. Not almadı.',
      imza() { al(a.uyku); G.yorgun = false; G.mahir.ani = true; for (const g of ONERI_ELIF.izGunleri.slice().reverse()) if (G.izler?.[g]) { delete G.izler[g]; break; }
        return 'Omuzların indi. Bir şey eksildi. Ne olduğunu düşündün, bulamadın. Anlaşma buydu.'; } }
  ];
  const tutar = () => G.baba > 0 ? Math.min(a.borc, G.baba) : a.nakit;
  async function gorus() {
    if (G.t >= a.tok) {
      await sor(kisi(), '“Sizde var,” dedi, kalemini cebine koydu. “Ben eksiği olana satarım. Eksilirseniz on bir buçuğa kadar buradayım.”', [{ t:'Yürü git', id:'x' }], 'iyi');
      return Panel.kapat();
    }
    const i = yol(), t = teklif[i], d = defter(), g = G;
    const c = await sor(kisi(), t.s(), [{ t:'İmzala', id:'imza', alt:t.alt() }, { t:'“Hayır.”', id:'x', sec:true }]);
    if (G !== g || G.bitti) return;
    d.bitti[G.gun] = c === 'imza' ? 'imza' : 'hayir';
    let son = t.hayir;
    if (c === 'imza') { d.imza++; son = t.imza(); } else d.hayir++;
    await sor(kisi(), son, [{ t:c === 'imza' ? 'Kalemi geri ver' : 'Yürü git' }]);
    Panel.kapat();
    Kayit.dene(true);
  }
  // ---------- hesap günü
  const acik = () => !!G?.mahir?.acik && G.gun >= G.mahir.acik.gun && !G.ebediye && !G.kule;
  const hesaplar = {
    elif:{ kim:'elif', s:() => 'Bu sabah kolumda ' + fmt(a.kayip) + ' eksikti. Rüyamda bir adam imza attırdı. Kalemi hiç kurumuyordu.',
      geri:() => a.kayip, t:'“Benimdi. Al.”', sus:'“Rüyadır.”',
      ver() { G.elifSaat += a.kayip; return 'Senin miydi? O zaman bana niye soruyorsun, adama sor. Neyse. Yarım gün yerine oturdu.'; },
      sustu() { return 'Rüyaysa rüya. Sende bir iyilik var bugün. Yaramış sana bir şey.'; } },
    nuri:{ kim:'nuri', s:() => 'Kasadan ' + fmt(G.mahir.acik.m) + ' eksildi evlat. Kilit sağlam. Defterde bir tek senin satırın ıslak.',
      geri:() => G.mahir.acik.m + a.komisyon, t:'Aynı rakamı kasaya koy', sus:'“Bir daha say.”',
      ver() { return 'Fazla çıktı. Ben fazlayı bilmem, eksiği bilirim. Demek ki sen koydun.'; },
      sustu() { G.itibar = Math.max(0, G.itibar - a.kus); G.mahir.nuri = true; return 'Üç kez saydım. Dördüncüde seni saydım. Veresiye defteri bundan sonra kapalı.'; } }
  };
  const kapali = kim => !!G?.mahir?.[kim];
  async function yuzles(yer) {
    if (!acik() || yer === 'bakkal' && G.mahir.acik.tur !== 'nuri') return;
    const d = G.mahir, h = hesaplar[d.acik.tur], b = h.geri(), g = G;
    const c = await sor(h.kim, h.s(), [{ t:h.t, id:'geri', h:b }, { t:h.sus, id:'sus', sec:true }]);
    if (G !== g || G.bitti) return;
    d.acik = null;
    let s;
    if (c === 'geri') { ver(b, 'Mahir'); d.geri++; s = h.ver(); } else { d.sus++; s = h.sustu(); }
    await de2(h.kim, s, 'Sus');
    Panel.kapat();
  }
  // Yüzleşmeden kaçılan hesap ertesi sabah kendiliğinden kapanır, susmuş sayılırsın.
  function sabah() {
    const d = G.mahir;
    if (d) d.not = '';
    if (!d?.acik) return;
    if (G.ebediye || G.kule) { d.acik = null; d.sus++; return; }
    // Saat vade sabahı Elif'in kolundan çıkar. Akşam yüzleşirsin, ya geri koyarsın ya susarsın.
    if (d.acik.tur === 'elif' && G.gun >= d.acik.gun && !d.acik.alindi) { d.acik.alindi = true; elifSure(a.kayip * 60); }
    if (G.gun > d.acik.gun) { const h = hesaplar[d.acik.tur]; d.acik = null; d.sus++; h.sustu(); d.not = h.kim === 'elif' ? 'Elif’in kolunda ' + fmt(a.kayip) + ' eksik. Sormadın.' : 'Nuri veresiye defterini sana kapattı.'; }
  }
  function ilan() {
    if (G.ebediye || G.kule) return '';
    if (G.mahir?.not) return G.mahir.not;
    return yol() >= 0 ? 'Akşam köprü yolunda şapkalı biri varmış. Kimseyi zorlamıyormuş.' : '';
  }
  function kur() {
    if (G.gun < a.gunler[0] || G.ebediye || G.kule) return;
    noktalar.push({ x:a.x, y:a.y, ad:'Mahir Efendi', fn:gorus, var:aktif });
  }
  function ciz(c, cx, cy) {
    if (!aktif() || G.is) return;
    if (a.x < cx - 20 || a.x > cx + VW + 20) return;
    Yuzler.ciz(c, 'mahir', a.x - cx, a.y - cy, 'iyi');
  }
  function fis(s) {
    const d = G.mahir;
    if (!d || !(d.imza + d.hayir)) return;
    s.push(['Mahir Efendi', d.imza ? d.imza + ' imza · ' + (d.geri ? d.geri + ' iade' : d.sus ? 'bedelini başkası ödedi' : d.acik ? 'hesabı açık' : 'bedeli bir hatıra') : d.hayir + ' kez hayır dedin']);
  }
  function soz(son) {
    const d = G.mahir;
    if (!d?.imza) return d?.hayir === a.gunler.length ? 'Mahir Efendi kapıda bekliyordu. Sana bir şey teklif etmedi. İlk kez.' : '';
    return { dagit:'Mahir Efendi sıranın sonuna geçti. Hesapta onun da payı yokmuş.',
      baskan:'Mahir Efendi kapıyı çalmadan girdi. “Komisyonum,” dedi, sandalyene baktı.',
      kac:d.ani ? 'Elif babanın bir gününü anlattı. Dinledin. Güzel bir günmüş.' : 'Dikiz aynasında bir şapka. Kalemini sallıyordu.' }[son];
  }
  return { aktif, acik, yuzles, kapali, kur, ciz, sabah, ilan, fis, soz };
})();
if (!SADE) Mahalle.ekle(Mahir);
