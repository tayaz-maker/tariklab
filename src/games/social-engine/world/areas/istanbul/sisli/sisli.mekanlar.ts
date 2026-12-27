import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "sis.kalip", tur: "atolye", ad: "Kalıp’ın prova odası", x: 34.5, y: 20.5, yer: "sis.mulk", saat: [hm(10), hm(19)],
    karsila: ["Lerzan iğneleri küçük bir mıknatısta topluyor. “Şu omza bir bak.”", "Kâğıttan elbise masadan yere kadar uzanmış."],
    isler: [
      { id: "prova", ad: "Lerzan’la eteği iğnele", dk: 25, biri: "sis.lerzan", etki: "m4 b4",
        olur: ["Müşteri dönünce astar görünmedi. Lerzan başıyla onayladı.", "Ayakkabıyı değiştirdi, boyu yine tuttu. Lerzan cetveli kaldırdı."] },
      { id: "ayna", ad: "Aynada potluğu bul", dk: 20, zar: ["zihin",4], etki: "m4 zi1", olmazEtki: "m-1",
        olur: ["Yaka değil, omuz bir parmak gerideydi. Düzelince bütün sırt oturdu.", "Potluk ışığın oyunuydu. Perdeyi açınca ütücü de rahatladı."],
        olmaz: ["Gölgeyi tebeşirle çizdin. Müşteri dönünce kayboldu."] },
    ],
  },
  {
    id: "sis.sahne", tur: "sahne", ad: "Dördüncü Duvar", x: 54.5, y: 9.5, yer: "sis.sahne", saat: [hm(14), hm(23)],
    karsila: ["Bilet yırtıldı. Girişteki o daracık yer meğer sahneymiş.", "Suflörün masasındaki bardakta çay çoktan koyulaşmış."],
    isler: [
      { id: "oku", ad: "Soner’e karşı repliği oku", dk: 30, biri: "sis.soner", etki: "m4 b3",
        olur: ["Son kelimeyi senden önce söyledi. İlk kez gözünü metinden kaldırdı.", "Soner gülmemek için yüzünü perdeye döndü. Yönetmen onu da oyuna aldı."] },
      { id: "oyun", ad: "Arka sıraya otur", dk: 85, tl: 15, saat: [hm(19), hm(23)], etki: "m7",
        olur: ["Bir sandalye, bir kapı, üç oyuncu. Çıkarken evin tamamını ezberlemiş gibiydin.", "Finalde salonun ışığı yandı. Son sözü söyleyen tam arkanda oturuyormuş."] },
    ],
  },
  {
    id: "sis.ev", tur: "muze", ad: "Şişli Atatürk Müzesi", x: 40.5, y: 9.5, yer: "sis.muze", saat: [hm(10), hm(17)],
    karsila: ["Pembe cephede soldaki kapıdan girince caddenin sesi arkanda kalıyor.", "Bir odadan ötekine dönerken tahta döşeme ses veriyor."],
    isler: [
      { id: "gez", ad: "Üst kata çık", dk: 30, etki: "m4 zi1",
        olur: ["Vitrinde uzun uzun baktığın fotoğrafın arkasındaki sokak hâlâ yerinde.", "İçerideki eski İstanbul fotoğrafıyla bugünkü camın önünü karşılaştırdın."] },
      { id: "defter", ad: "Ziyaret defterine yaz", dk: 15, etki: "m3",
        olur: ["Önceki sayfada tanıdık bir semtin adı vardı. Altına kendi semtini ekledin.", "Yazdıklarını bir kez daha okudun. Tarihi de atıp defteri kapattın."] },
    ],
  },
  {
    id: "sis.baloncuk", tur: "gazoz", ad: "Şişe’de gazoz", x: 116.5, y: 9.5, yer: "sis.gazoz", saat: [hm(9), hm(22)],
    karsila: ["Kasayı kaldırınca yerde yuvarlak bir serinlik izi kaldı.", "“Kapağını saklayacak mısın?” Nevin açacağı bekletiyor."],
    isler: [
      { id: "sade", ad: "Sade gazoz iç", dk: 15, tl: 2, etki: "m4 e3",
        olur: ["Köpük burnuna değdi. İlk yudumun yarısı gülmeye gitti.", "Bardağın dibinden yukarıya küçük kabarcıklar yarıştı."] },
      { id: "kasa", ad: "Nevin’le boşları ayır", dk: 15, biri: "sis.nevin", etki: "m3 b3",
        olur: ["Son boşluk için bir şişe kaldı. Nevin kendi bardağına baktı.", "Kasayı ters çevirince içinden bir avuç renkli kapak düştü."] },
    ],
  },
  {
    id: "sis.pay", tur: "lezzet", ad: "Taşlık’ta öğle paydosu", x: 66.5, y: 20.5, yer: "sis.lokanta", saat: [hm(10), hm(22)],
    karsila: ["Bir masada üç farklı işyerinden dört kişi, hepsinin gözü aynı saatte.", "Tezgahta son bir dilim fırın makarna kaldı."],
    isler: [
      { id: "menu", ad: "Günün tabağını al", dk: 20, tl: 9, etki: "t22 m3",
        olur: ["Pilavın yanına iki kaşık kuru geldi. Üçüncüyü Dursun kendi ekledi.", "Boş tepsiyi bırakırken dikişçilerin masası sana da yer açtı."] },
      { id: "ustaya", ad: "Dursun’a boşları taşı", dk: 15, biri: "sis.dursun", etki: "m3 b3",
        olur: ["Üç tabakla başladın. Çay bardağını da en üste koymayı Dursun gösterdi.", "Öğle arası bitmeden bütün masaların örtüsü değişti."] },
    ],
  },
  {
    id: "sis.eski", tur: "sinema", ad: "Yedinci Sıra", x: 86.5, y: 9.5, yer: "sis.sinema", saat: [hm(12), hm(24)],
    karsila: ["Fuayede iki ayrı filme tek kuyruk var.", "Kapı perdesini aralayınca karanlığa alışmak için biraz bekledin."],
    isler: [
      { id: "matine", ad: "Matineye gir", dk: 100, tl: 10, etki: "m6",
        olur: ["Gün ışığından girip gün ışığına çıktın. Aradaki iki saati sen biliyorsun.", "Perdede yağmur yağıyordu. Çıkınca herkes istemsizce göğe baktı."] },
      { id: "afis", ad: "Eski afişleri incele", dk: 15, etki: "m3",
        olur: ["Köşedeki zımba izleri salonun kaç kez isim değiştirdiğini ele verdi.", "Son afişteki caddeyi tanıdın. O terzi hâlâ köşede."] },
    ],
  },
  {
    id: "sis.baca", tur: "bar", ad: "Baca Bar", x: 80.5, y: 9.5, yer: "sis.bar", saat: [hm(18), hm(2)],
    karsila: ["Tuğla duvarın içinde eski fabrikanın penceresi kalmış.", "Müzik kapının önünde daha güzel duyuluyor."],
    isler: [
      { id: "soda", ad: "Soda alıp cam kenarına geç", dk: 25, tl: 5, etki: "m4",
        olur: ["Bir ışık yanınca bacanın tepesini ilk kez gördün.", "Limon dilimi dibe indi. Dışarıda son mesai servisi kalktı."] },
      { id: "kadeh", ad: "Bir kadeh söyle", dk: 30, tl: 12, etki: "a1 m3",
        olur: ["İçerisi kalabalıklaştı. Taburenin altından iki palto çıkardın.", "Bardak altlığına kurşunkalemle koca bir sokak çizmişsin."] },
    ],
  },
  {
    id: "sis.pazar", tur: "pazar", ad: "Feriköy tezgâhı", x: 70.5, y: 25.5, yer: "tezgah", saat: [hm(7), hm(18)],
    karsila: ["Eski düğmeler cam kavanozlarda, her birinin altında başka bir tarih.", "Bir sandığın içinden dört aynaya bakan dört ayrı yüz çıktı."],
    isler: [
      { id: "dugme", ad: "Aynı düğmeden beş tane bul", dk: 25, zar: ["zihin",4], etki: "m4 zi1", olmazEtki: "m-1",
        olur: ["Güneşe tutunca sedefin rengi belli oldu. Beşinciyi de astarın arasından çektin.", "Aynı modelden bir avuç varmış. Usta yedeğini de sardı."],
        olmaz: ["Dördünü buldun. Beşinci hâlâ bir ceketin üstündeymiş."] },
      { id: "kart", ad: "Eski bir kartpostal seç", dk: 20, tl: 2, etki: "m4",
        olur: ["Üstünde sadece “Vardım” yazıyor. Alıcının evini haritadan buldun.", "Yazının yarısını pul örtmüş. Kalanı bir yaz günü anlatıyor."] },
    ],
  },
  {
    id: "sis.tur", tur: "dernek", ad: "Osmanbey Esnaf Derneği", x: 15.5, y: 9.5, yer: "sis.pasaj", saat: [hm(8), hm(19)],
    karsila: ["İki kat boyunca bir top atlas elden ele indi.", "Yere tebeşirle yazılan rakamı en son çırak silmiş."],
    isler: [
      { id: "doku", ad: "Kumaşın dökümüne bak", dk: 20, etki: "m3",
        olur: ["Vitrin ışığında sert duran kumaş omzunda su gibi aktı.", "İki ucu bir araya getirince rengin biri azıcık açık kaldı."] },
      { id: "eni", ad: "Topun enini ölç", dk: 20, etki: "m4",
        olur: ["İki elbiseden birinin kolu eksik kalacaktı. Usta kalıbı yana çevirdi.", "Kenar payı da çıkınca tam vitrin boyunda bir perde kaldı."] },
    ],
  },
];
