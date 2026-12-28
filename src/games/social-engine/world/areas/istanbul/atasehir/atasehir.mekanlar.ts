import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "ats.tur", tur: "spor", ad: "Kayışdağı parkuru", x: 109.5, y: 18.5, yer: "parkur", saat: [hm(6), hm(22)],
    karsila: ["Kırmızı çizginin üstünde bir çift taban izi. Gece koşanlar da var.", "İlk turu nefes hesabıyla dönenler ikinciyi dedikoduyla tamamlıyor."],
    isler: [
      { id: "kos", ad: "Son düzlüğe kadar koş", dk: 30, enerji: 5, acik: true, zar: ["beden",4], etki: "be1 m5", olmazEtki: "m-1",
        olur: ["Düzlüğe çıktığında servis seni solladı. İlk kez peşinden koşmadın.", "Turu bitirdin. Saati başlatmayı unutsan da yüzünün renginden belli."],
        olmaz: ["Yokuşun yarısında koluna bir simitçi girdi. İkiniz de nefeslendiniz."] },
      { id: "ac", ad: "Bankta bacaklarını dinlendir", dk: 20, etki: "s1 m2",
        olur: ["İkinci çorabın da rengi ilkine döndü. İkisi de dün beyazdı.", "Yere bıraktığın anahtarın üstüne bir yaprak indi. Biraz daha oturdun."] },
    ],
  },
  {
    id: "ats.kahve", tur: "gazoz", ad: "Kat Kahve’nin arka masası", x: 62.5, y: 9.5, yer: "ats.kahve", saat: [hm(7), hm(20)],
    karsila: ["Ziya masadaki prizleri fiş sırasına göre pay ediyor.", "Bardak altlığında bir blok numarasıyla aceleyle çizilmiş bir kalp var."],
    isler: [
      { id: "kopuk", ad: "Köpüğe harf yazdır", dk: 20, tl: 4, etki: "m3 e3",
        olur: ["Köpükteki harfi tanıyınca arka masa birden iki kişi oldu.", "İlk yudumla harfin kuyruğu gitti. Bardağı başka biri aldı."] },
      { id: "ara", ad: "Yasemin’le bardak ayır", dk: 15, biri: "ats.yasemin", etki: "b3 i2",
        olur: ["Mavi kupanın dibinde bir vida vardı. Sahibinin katını bile bildi.", "“Bu kırık olanı atma.” On yıldır ilk maaşını onunla hatırlıyormuş."] },
    ],
  },
  {
    id: "ats.cimen", tur: "koru", ad: "Kayışdağı’nda piknik", x: 104.5, y: 17.5, yer: "piknik", saat: [hm(7), hm(20)],
    karsila: ["Çamın altına serilen ilk örtünün köşesine koşu ayakkabısı konmuş.", "Üç termos, bir kapak. Çay sırasını gözle takip ediyorsun."],
    isler: [
      { id: "ser", ad: "Ekmeğini bölüş", dk: 35, tl: 3, acik: true, etki: "m6 t9",
        olur: ["Kendi ekmeğinden daha büyük bir dilim döndü. Arasında patates var.", "Ofiste adını bilmediğin adam sana zeytinleri ayırdı. “Dün de almamıştın.”"] },
      { id: "aga", ad: "Kalanları topla", dk: 20, etki: "v3 i3",
        olur: ["Bir poşet çöpün içinden kurye fişi çıktı. Öğleyin ne kadar uzaklardan gelmiş.", "Kendi bardağını kaldırmaya eğildin. Doğrulunca bütün masalar kalkmıştı."] },
    ],
  },
  {
    id: "ats.film", tur: "sinema", ad: "Aralık Sinema", x: 82.5, y: 9.5, yer: "ats.sinema", saat: [hm(11), hm(24)],
    karsila: ["Taner fragmanların sesini deniyor. Çarşının kedisi kendine koltuk seçmiş.", "Bir salon şirket gösterimine ayrılmış. Ön sırada herkesin önünde birer su."],
    isler: [
      { id: "seyir", ad: "İşe uzak bir film seç", dk: 95, tl: 10, etki: "e3 m8",
        olur: ["Bir saat boyunca ekranda sadece deniz vardı. Çıkınca kravatını cebinde buldun.", "Filmin kahramanı masanın başına oturdu. Salonun yarısı aynı anda ofladı."] },
      { id: "isik", ad: "Taner’le ışığı ayarla", dk: 20, biri: "ats.taner", etki: "zi1 b2",
        olur: ["Perdeye düşen karanlık leke Taner’in sabah astığı montmuş.", "Taner fenerini açtı. Üç koltuğun altında aynı şirketin üç giriş kartı var."] },
    ],
  },
  {
    id: "ats.mesai", tur: "bar", ad: "Paydos’ta ofis çıkışı", x: 34.5, y: 20.5, yer: "ats.bar", saat: [hm(18), hm(2)],
    karsila: ["Nehir’in kuralı basit. Kapıda kartını ters çevir, içeride adınla otur.", "Yüksek taburelerin altına bilgisayar çantaları sıraya girmiş."],
    isler: [
      { id: "tek", ad: "Tezgâhta bir bardak söyle", dk: 30, tl: 10, etki: "a1 m4",
        olur: ["Hiç tanımadığın biri “Bunu pazartesi düşünürüz” dedi. İşine geldi.", "Bardak soğuk. Avucunun izini düşünmeden sadece onu tutabildin."] },
      { id: "masa", ad: "Nehir’le kâğıt uçak yap", dk: 20, biri: "ats.nehir", etki: "b3 m3",
        olur: ["Uçak arka masadaki hesap pusulasına indi. Biri müdürüne fatura istedi.", "Nehir eski hesaplardan koca bir filo çıkardı. En uzağa seninki gitti."] },
    ],
  },
  {
    id: "ats.kat", tur: "manzara", ad: "Bulut’un seyir katı", x: 48.5, y: 9.5, yer: "ats.plaza", saat: [hm(9), hm(21)],
    karsila: ["Güvenlik kartına bakıp katı yazdı. Kalem basmıyor, karton ezilmiş.", "Yukarıdan bakınca her vinç ayrı yöne uzanmış bir saatin kolu gibi."],
    isler: [
      { id: "rota", ad: "Servis yolunu yukarıdan bul", dk: 20, zar: ["zihin",4], etki: "zi1 m4", olmazEtki: "m-1",
        olur: ["Aradaki küçük bahçeyi ilk kez gördün. Yürüyerek on dakika kısalacak.", "Kırmızı çatıyı seçip yanına bir nokta koydun. Aşağıda kurye adres sordu."],
        olmaz: ["İki bloğu aynı sanıp bambaşka bir bahçeyi ev diye işaretledin."] },
      { id: "cam", ad: "Sokağını camda ara", dk: 15, etki: "m4",
        olur: ["Evini göremedin ama halının balkondan sarkan ucunu hemen tanıdın.", "Bir pencere aynı anda parladı. Karşıda da biri buraya bakıyor."] },
    ],
  },
  {
    id: "ats.file", tur: "atolye", ad: "Pencere’de baskı masası", x: 39.5, y: 20.5, yer: "ats.mulk", saat: [hm(8), hm(19)],
    karsila: ["Banu tezgâhta bir rulo açtı. “Böyle katlayınca şehir cebe giriyor.”", "Karton maketin koca bir katı pencere önünde kuruyor."],
    isler: [
      { id: "olcu", ad: "Banu’yla pafta katla", dk: 25, biri: "ats.banu", etki: "zi1 b3",
        olur: ["Kat yerlerini izledin. Banu son çizgiyi bastırdı. Kapı numaraları dışta kaldı.", "Şehrin yarısı ikinci katlamada kayboldu. Banu işaret parmağıyla evini tuttu."] },
      { id: "renk", ad: "Renkli bir prova al", dk: 20, tl: 2, etki: "m4 zi1",
        olur: ["Planın ortasındaki park ilk kez yeşil. Çıktıyı bir süre masanda tuttun.", "Mor basılan yolları Banu beğendi. Bir kopyayı da kendine ayırdı."] },
    ],
  },
  {
    id: "ats.ocak", tur: "lezzet", ad: "İçerenköy’de sıcak gözleme", x: 79.5, y: 20.5, yer: "ats.carsi", saat: [hm(8), hm(19)],
    karsila: ["Teyzenin sacı tezgâhtan geniş. Her çevirdiğinde koridorun yarısı boşalıyor.", "“Beyaz yakalıya maydanoz koymuyorum, dişinizde kalıyor.”"],
    isler: [
      { id: "mola", ad: "Otlu gözleme söyle", dk: 25, tl: 5, etki: "t14 m3",
        olur: ["En kıtır ucunu sona bıraktın. Paketi alanın gözü onda kaldı.", "Kâğıda sardırırken “İki peçete” dedin. “Kiminle yiyorsun?” dedi."] },
      { id: "tasi", ad: "Çayı yan tezgâha bırak", dk: 15, etki: "i3 v2",
        olur: ["İkinci tezgahta ayakkabı tamircisi çayını ayakta içiyor. Taburesine sen oturdun.", "Tezgâhtar “Biz de gidecektik” dedi. Boş bardaklarla beraber döndünüz."] },
    ],
  },
];
