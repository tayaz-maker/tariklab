'use strict';

// Apartman'ın gece turu. Hatice Teyze çarşamba geceleri feneri alır, kat dolaşır.
// Karanlıkta altı ses duyulur, vakit üçüne yeter. İki arıza yakalanırsa ertesi
// sabahın çorbası ondan. Kilidi değişen eve kimse fener vermez.
const ONERI_KAT = { gunler:[10, 17, 24], acilis:1200, kapanis:1380, ses:6, tur:3, dk:6, corba:2 };
const Katlar = (() => {
  if (SADE) return;
  const a = ONERI_KAT;
  // ses, metin, iki seçenek. Seçenek: [yazı, sonuç, {it, ariza, dk}]
  const sahne = {
    legen:['tıp… tıp…', 'Çatı arasında bir leğen var. İçinde su, suyun içinde ay. Yarısına kadar dolmuş.',
      ['Dereyi elinle aç', 'Elin dondu ama dere açıldı. Bu yağmur atlatıldı.', { ariza:1, dk:5 }],
      ['Leğeni boşalt', 'Leğen boş. Sabah usta aranacak. Aranacak, değil mi?', {}]],
    canak:['vınnn', 'On dört çanak anten ayın altında dikiliyor. Birinin kablosu asansör boşluğuna sarkıyor.',
      ['Kabloyu topla', 'Asansör bir engelden kurtuldu. Biri de maçın son on dakikasından.', { ariza:1 }],
      ['Dokunma, sahibi belli değil', 'Bilge bir karar. Hiçbir şey olmadı.', {}]],
    sigara:['cızz', 'Terasta kırmızı bir nokta. Üst kattaki Selin. “Evde içemiyorum,” diyor. Konuşacak birini arıyor.',
      ['Yanına otur', 'Kirası artacakmış. Kapı kilidini senden, gerisini hayattan bekliyor.', { it:1, dk:5 }],
      ['“Kapıyı kapat” de, in', 'Kapı kapandı. Bir şey daha kapandı.', {}]],
    hayalet:['gırç… gırç…', 'Asansör boş ama çalışıyor. Dördüncü katta duruyor, kapısını açıyor, kimseyi almadan kapatıyor.',
      ['Makine dairesine çık, sıfırla', 'Hayalet indi. Bir arıza da onunla birlikte.', { ariza:1, dk:5 }],
      ['“Arızalı” yaz, as', 'Hatice yazıyı düzeltti. “Arızasız mı ki?” diye sordu.', {}]],
    ruj:['hıh', 'Kabin aynasına biri rujla yazmış, “BU ASANSÖR BENDEN YAŞLI.” Altında başka bir el, “BENDEN DEĞİL. Hatice.”',
      ['Sil', 'Ayna temiz. Bina bir şakasını kaybetti.', {}],
      ['Bırak, moral olsun', 'Sabah inen herkes gülerek indi. Vadeci bile bir kat boyunca.', { it:1 }]],
    sayac:['tık tık tık', 'Herkes uyuyor ama su sayacı dönüyor. Bir yerde boru delik. Sayaç fısıldamıyor, bağırıyor.',
      ['Vanayı kıs, sesi takip et', 'Ek yerini buldun, kelepçeyi sıktın. Sayaç sustu, sen de sustun.', { ariza:1, dk:5 }],
      ['Rakamı not et', 'Sabah rakam yine artmış. En azından artık biliyorsunuz.', {}]],
    kova:['şıp şıp', 'İkinci kattaki Murat mutfakta, önünde üç kova. “Kiram geciktiği için söyleyemedim,” diyor.',
      ['Kovaları beraber boşalt', 'Üçüncü kovada güldü. Hatice kirayı sormadı. Duymuş, sormadı.', { it:1, ariza:1, dk:5 }],
      ['“Söylemeliydin” de', 'Haklıydın. Haklı olmak bazen hiçbir işe yaramıyor.', {}]],
    pano:['vızzz', 'Bodrumda yanık plastik kokusu. Panonun kapağı ılık. Panolar için “ılık” iyi bir kelime değil.',
      ['Şalteri indir, gevşek ucu bul', 'Yarım saat karanlık, uzun bir huzur. Kimse ne atlattığını bilmiyor.', { ariza:1, dk:5 }],
      ['Yangın tüpünü yanına koy', 'Tüpün tarihi geçmiş. Yanına bir de Hatice’yi koydunuz.', {}]],
    kacak:['cızırt', 'Ortak sayaçtan bir kablo çıkıyor, duvara giriyor, birinin saat şarjında bitiyor.',
      ['Kabloyu çek, kapısını çal', '“Geçiciydi.” Üç yıldır geçiciymiş. Hatice üç yılı tek tek saydı.', { ariza:1 }],
      ['Yalnız fişi çek', 'Ertesi gün kapıda bir kutu vida vardı. Özrün metal hâli.', { it:1 }]],
    kedi:['mırrr', 'Kazanın üstünde dört kedi uyuyor. Binanın en sıcak toplantısı. Gündem yok, oybirliği var.',
      ['Işığı söndür, parmak ucunda çık', 'Hatice de parmak ucunda çıktı. Yetmiş bir yaşında, ayakkabıları elinde.', { it:1 }],
      ['Say, deftere yaz', 'Dört kedi, sıfır kira. Hatice sayfayı yırttı.', {}]],
    mendil:['gıcırr', 'Dış kapı aralık. Arasına mendil kutusu sıkıştırılmış. Biri ya anahtarını unutmuş ya bizi.',
      ['Kapat, kilidi yağla', 'Kapı kapandı. Mendil kutusu delil olarak alındı.', { ariza:1 }],
      ['Bekle, kim gelecek gör', 'Bir kurye geldi, kucağında üç paket. Anahtarı kaybolalı iki ay olmuş, söyleyememiş.', { it:1, dk:5 }]],
    yabanci:['çıt… çıt', 'Posta kutularının önünde biri zarfları ışığa tutuyor. “Üç numaranın misafiriyim,” diyor. Üç numara boş.',
      ['Kapıya kadar eşlik et', 'Çok hızlı bitirdi misafirliği. Zarfların birinde senin adın vardı.', { it:1 }],
      ['Zarfları topla', 'Hepsi tebligat. Hırsız bile bırakmış.', {}]]
  };
  const adlar = Object.keys(sahne);
  const defter = () => G.katlar ??= { gorulen:[], ariza:0, tur:0, son:0, corba:0 };
  const acik = () => !!G && !G.evsiz && !G.ebediye && !G.kule && a.gunler.includes(G.gun) &&
    G.dk >= a.acilis && G.dk < a.kapanis && (G.katlar?.son || 0) !== G.gun && G.t > 2;
  const secenek = () => ({ id:'kat', t:'Hatice Teyze’yle kat dolaş', alt:'altı ses, üçüne vakit var · konuşmasıyla bir saat' });
  // Sesler geceye göre değişir. Oyunun zarına dokunmaz.
  function sesler(d) {
    const kalan = adlar.filter(id => !d.gorulen.includes(id));
    const havuz = kalan.length >= a.ses ? kalan : kalan.concat(d.gorulen.slice(0, a.ses - kalan.length));
    const bas = ((G.tohum || 0) + G.gun * 7) % havuz.length;
    return havuz.slice(bas).concat(havuz.slice(0, bas)).slice(0, a.ses);
  }
  async function gez() {
    const d = defter(), g = G, liste = sesler(d);
    let ariza = 0, s = 'Al feneri evladım. Ben kulağım, sen gözsün. Üç ses seçelim, dizim dördüncüye yetmez.';
    d.son = G.gun; d.tur++;
    for (let i = 0; i < a.tur; i++) {
      const id = await sor('hatice', s, [...liste.map(k => ({ id:k, t:'“' + sahne[k][0] + '”' })), { id:'don', t:'Bu gecelik yeter', sec:i > 0 }], i ? null : 'corba');
      if (G !== g || G.bitti) return '';
      if (id === 'don') break;
      const [, metin, ...sec] = sahne[id];
      liste.splice(liste.indexOf(id), 1); d.gorulen.push(id);
      const c = await sor('hatice', metin, sec.map(([t, , e], j) => ({ id:'s' + j, t, alt:(a.dk + (e.dk || 0)) + ' dk' })));
      if (G !== g || G.bitti) return '';
      const [, son, e] = sec[c === 's1' ? 1 : 0];
      Panel.kapat();
      sureGec(a.dk + (e.dk || 0)); G.gost = G.t;
      if (G.t <= 0 || G.bitti) return '';
      if (e.it) G.itibar = clamp(G.itibar + e.it, 0, DENGE.REP_CAP);
      if (e.ariza) { ariza++; d.ariza++; }
      s = son;
      if (G.dk >= a.kapanis) break;
    }
    if (ariza >= a.corba) d.corba = G.gun + 1;
    await de2('hatice', s + (ariza >= a.corba ? ' Yarın erzak alma. Çorba benden.' : ' Hadi yat.'), 'Feneri geri ver');
    return ariza >= a.corba ? 'Hatice ışığı söndürdü. Yarın sabah çorba varmış.' : 'Hatice terliklerini sürüyerek çıktı. Ses yedinci oldu.';
  }
  function sabah() { if (G.katlar?.corba === G.gun && !G.ebediye) G.yedi = true; }
  function ilan() {
    if (G.ebediye || G.kule || G.evsiz) return '';
    if (G.katlar?.corba === G.gun) return 'Kapıda bir tencere. Hatice Teyze sözünü tuttu.';
    return a.gunler.includes(G.gun) ? 'Hatice Teyze bu gece kat dolaşacak. Fenere bir el lazım.' : '';
  }
  function fis(s) {
    const d = G.katlar;
    if (d?.tur) s.push(['Gece turu', d.tur + ' gece · ' + d.ariza + ' arıza']);
  }
  return { acik, secenek, gez, sabah, ilan, fis, sahne };
})();
if (!SADE) Mahalle.ekle(Katlar);
