import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "bkr.tur", tur: "bisiklet", ad: "Rüzgârgülü’nde kıyı turu", x: 39.5, y: 20.5, yer: "bkr.mulk", saat: [hm(8), hm(21)],
    karsila: ["Meliha seleleri sıraya sokmuş. “Boyuna göre al, gönlüne göre çevir.”", "Sepetten bir poğaça poşeti çıktı. Üzerinde hangi bankta durulacağı yazıyor."],
    isler: [
      { id: "sur", ad: "Yeşilköy’e doğru sür", dk: 40, enerji: 5, tl: 4, acik: true, etki: "m6 be1",
        olur: ["Kıyıdaki bankların hepsinde başka birileri var. Bir tek fener aynı yerde.", "Rüzgârı arkana aldın. Dönüş yolunu düşünüp yavaşladın."] },
      { id: "zil", ad: "Meliha’yla zil dene", dk: 20, biri: "bkr.meliha", etki: "b4 zi1",
        olur: ["Dışarıdaki salepçi her zilde dönüp baktı. Sonunda ona da bir tane taktınız.", "Meliha gözünü kapattı. “Bunun sahibi sağa dönmeyi sevmez.” Bildi."] },
    ],
  },
  {
    id: "bkr.masa", tur: "meyhane", ad: "Saz Balık", x: 24.5, y: 20.5, yer: "bkr.saz", saat: [hm(17), hm(1)],
    karsila: ["Masaların bir ayağı denize doğru kısa. Rukiye limon kabuğunu katlayıp altına sıkıştırıyor.", "Ocaktan çıtırtı geliyor. Meğer aşçı klarnete tempo tutuyormuş."],
    isler: [
      { id: "balik", ad: "Tavadan bir tabak iste", dk: 35, tl: 13, etki: "t20 m5",
        olur: ["İlk çatalı almadan yan masadan bir tutam roka geldi. Limonu onlara gönderdin.", "Rukiye kızarmış ekmeğin üstüne bir tek sardalya koydu. Tabağa sıra gelmedi."] },
      { id: "dem", ad: "Eski masaya bir tek söyle", dk: 30, tl: 8, etki: "a1 m3",
        olur: ["Duvardaki fotoğrafta oturduğun masa var. Örtüsü o zaman da kısa gelmiş.", "Buz erirken Rukiye üç ayrı masanın doğum gününü aynı şarkıyla kutladı."] },
    ],
  },
  {
    id: "bkr.perde", tur: "sahne", ad: "Belediye Tiyatrosu", x: 41.5, y: 9.5, yer: "bkr.sahne", saat: [hm(12), hm(23)],
    karsila: ["Turgay kapı kolunu söküp takıyor. “Bu kapı iki perdedir kapanmıyor.”", "Sahne arkasında herkes fısıldıyor. Salondaki tek kişi uyuyor."],
    isler: [
      { id: "replik", ad: "Boş role ses ver", dk: 40, zar: ["karizma",4], tl: 3, etki: "ka1 m6", olmazEtki: "m-1",
        olur: ["“Kimin sesi bu?” diye sordular. Alkış gelince elini kaldırdın.", "Ağzını kımıldatan oyuncuya tam zamanında yetiştin. Birlikte selam verdiniz."],
        olmaz: ["Sen son sözü söyleyince oyuncu bir perde erken selam verdi. Perde inmedi."] },
      { id: "kulis", ad: "Turgay’la dekor taşı", dk: 25, biri: "bkr.turgay", etki: "b3 i2",
        olur: ["Bir devir teslim töreniyle salon koltuğu kraliyet tahtına dönüştü.", "Turgay kurşun kalemle çizdiği yere bastı. “Şimdi burası Amsterdam.”"] },
    ],
  },
  {
    id: "bkr.seyir", tur: "manzara", ad: "Yeşilköy Feneri’nde seyir", x: 5.5, y: 20.5, yer: "bkr.fener", saat: [hm(6), hm(24)],
    karsila: ["Kıyıdaki adam saatini bileğinden çıkarmış. “Karanlıkta da çalışıyor mu diye baktım.”", "Fenerin dibinde oturanların hepsi kıyıya aynı uzaklıkta."],
    isler: [
      { id: "dalga", ad: "Taşların sesini dinle", dk: 20, etki: "m4 e2",
        olur: ["İki taş arasına sıkışan su ıslık çaldı. Kafanı çevirdin, kimse yok.", "Açıkta gemi geçeli epey oldu. Dalgası yeni geldi."] },
      { id: "renk", ad: "Işıkların sırasını tut", dk: 20, saat: [hm(19), hm(24)], etki: "zi1 m4",
        olur: ["Yüzüne ilk ışık düştüğünde yanındaki bankın boşaldığını gördün.", "Denizin ucundaki iki ışık ayrıldı. Tek gemi sanmıştın."] },
    ],
  },
  {
    id: "bkr.film", tur: "sinema", ad: "Hayal Sineması", x: 105.5, y: 9.5, yer: "bkr.sinema", saat: [hm(11), hm(24)],
    karsila: ["Tamer’in odasında bir makas, bir de her filmin sonunu bilen çaycı var.", "Afişleri sökmeden yenisini yapıştırmışlar. Sarayın kapısından bir denizaltı çıkıyor."],
    isler: [
      { id: "seans", ad: "İkinci seansa bilet al", dk: 100, tl: 9, etki: "m9 e4",
        olur: ["Reklamda son vapuru duyurdular. Arkadan “O iskele kapandı!” diye bağıran oldu.", "Koltuk gıcırdadı. Beyaz perdedeki adam da dönüp baktı."] },
      { id: "afis", ad: "Tamer’le afiş değiştir", dk: 25, biri: "bkr.tamer", etki: "b3 zi1",
        olur: ["Duvarla afiş arasından üç kullanılmış bilet çıktı. Fiyatlarını okuyup sustunuz.", "Tamer silindiri uzattı. Kâğıdın ortasındaki tek kabarcık oyuncunun yanağında kaldı."] },
    ],
  },
  {
    id: "bkr.olta", tur: "balik", ad: "Zoka’nın önünde olta", x: 112.5, y: 20.5, yer: "bkr.balik", saat: [hm(6), hm(20)],
    karsila: ["Bir tezgâh dolusu kurşun. Hepsi terazide aynı, suda başka türlü ağır.", "Rüzgâr ipleri cama vuruyor. Satıcı ritme alışmış, çayını karıştırıyor."],
    isler: [
      { id: "dugum", ad: "Dolaşan takımı ayır", dk: 25, zar: ["zihin",4], etki: "zi1 m5", olmazEtki: "m-1",
        olur: ["Son düğümü çözdün. Dördünün de aynı makaradan çıktığını anladın.", "İpleri kaldırım boyunca açtın. Önünden geçenler bacaklarını kaldırdı."],
        olmaz: ["İki ipin ucunu saldın. Bu kez düğüm tam ayakkabı hizanda."] },
      { id: "haber", ad: "Rukiye’ye kıyıdan haber ver", dk: 15, biri: "bkr.rukiye", saat: [hm(11), hm(13)], etki: "b3 i2",
        olur: ["“Sardalya geldi.” Rukiye elindeki menüyü ters çevirdi. Arka yüzü hazırmış.", "“Kova boş.” Rukiye güldü. “Sen gene akşama gel.”"] },
    ],
  },
  {
    id: "bkr.limon", tur: "gazoz", ad: "İkindi Gazoz", x: 101.5, y: 20.5, yer: "bkr.gazoz", saat: [hm(10), hm(23)],
    karsila: ["Soğuk dolabın camına maç sonucu yazılmış. Puanları silinmiş, tarih duruyor.", "Sokağın karşısındaki sinemanın anonsunu burada daha iyi duyuyorsun."],
    isler: [
      { id: "ac", ad: "Misketliyi açtır", dk: 15, tl: 2, etki: "m4 e2",
        olur: ["Misket şişenin boynunda kaldı. İçmek için başını yana eğdin.", "Sinemadan çıkan son kişi gazozunu tek dikişte bitirdi. Sırrını sordun."] },
      { id: "kapak", ad: "Kapakları renge diz", dk: 20, etki: "i2 m3",
        olur: ["Sarı artınca ortaya bir güneş yaptın. İşletmeci buzdolabının üstüne aldı.", "İki eksik maviyi sabahki müşterinin cebinde buldular."] },
    ],
  },
  {
    id: "bkr.pazar", tur: "pazar", ad: "Yeraltı’nda son parçalar", x: 67.5, y: 9.5, yer: "bkr.carsi", saat: [hm(9), hm(20)],
    karsila: ["Yukarıda tren geçti. Askıdaki küpeler aynı anda birbirine değdi.", "Bodrumda aynaların hepsi başka dükkâna bakıyor."],
    isler: [
      { id: "olcu", ad: "Artan kumaşa ölçü al", dk: 25, tl: 3, etki: "m4 zi1",
        olur: ["“Bir yaka çıkar.” Satıcı makası ortasından tutup sana verdi.", "Gömleğin manşetiyle aynı deseni buldun. Şimdi ikinci kolu arıyorsun."] },
      { id: "aski", ad: "Kaymış askıları düzelt", dk: 15, etki: "i3 v2",
        olur: ["Sıra açılınca arkada kalmış bir gelin duvağı göründü. Düğün haftaya.", "Üst sıraya boyun yetişti. Dükkân sahibi taburesini sokaktaki çaycıya verdi."] },
    ],
  },
];
