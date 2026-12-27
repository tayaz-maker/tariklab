import { hm } from "../../../../core/time.ts";
import { SIX } from "../../../kisi.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "yen.kabin", tur: "teleferik", ad: "Şentepe Teleferiği", x: 41.5, y: 9.5, yer: "yen.tele", saat: [hm(6), hm(23)],
    karsila: [
      "Metrodan çıkanlar başlarını kaldırdılar. Şentepe’den aşağı sallana sallana bir kabin dolusu yolcu iniyor.",
      "Kabin yavaşladı, kapılar açıldı. Bir kadın kolundaki hırkayı önce boş koltuğa, sonra dizinin üstüne koydu. “Gel.”",
    ],
    isler: [
      { id: "tur", ad: "Kabinle Şentepe’ye çıkıp dön", dk: 35, tl: 2, acik: true, kere: 2, etki: "m5 e3",
        olur: ["Önce evlerin kapılarını gördün, sonra balkonları, sonra damları. Dönüşte kabinin gölgesi de sizinle birlikte aşağı indi.", "Karşı kabindeki biri sana el salladı. Tepede inip geri bindin. Bu defa ilk sen salladın.", "Şentepe’de inerken fark ettin, bütün yol avucunda biletini sıkmışsın. Aşağıya kadar dizinde düzelttin."] },
      { id: "mesai", ad: "Sabah işe gidenlerle bin", dk: 35, tl: 2, saat: [hm(6, 30), hm(9)], acik: true, etki: "m4 so2",
        olur: ["“İşe geç kaldım sanıyordum,” dedi yanındaki. Aşağıda ışıklarda bekleyen otobüsü gösterdi. “Usta daha şuradaymış.”", "Bir kadın dizinde dosya, altındaki son sayfayı okuyordu. “Daireye varınca sorarlar,” dedi. “Bana şu başlığı bir sor.”"] },
      { id: "balkon", ad: "Yalçın’la eski balkonunu ara", dk: 35, tl: 4, saat: [hm(17, 30), hm(20)], biri: "yen.yalcin", acik: true, etki: "m5 b4",
        olur: ["Bir avuç simit susamı döküldü Yalçın’ın cebinden. “Şu yeşil demirli.” Dönerken sen ondan önce buldun.", "Yalçın evin önünden geçene kadar sustu. “Balkon o balkon da annem nereye sığdırırdı bizi oraya?”"] },
    ],
    dedikodu: ["Şentepe’den inenler {ad} için “Bizim kabinde de vardı, yukarı çıkanda da,” demişler.", "{ad} teleferikten bir ev beğenmiş. Emlakçıya tarif ediyormuş, kiremitleri üç sıra eksik diye."],
  },
  {
    id: "yen.ostim", tur: "sanayi", ad: "Ostim Küçük Sanayi", x: 21.5, y: 9.5, yer: "yen.sanayi", saat: [hm(7, 30), hm(19)], gunler: SIX,
    karsila: [
      "Karşılıklı iki dükkândan birden kaynak ışığı çakıyor. Ortada alçacık bir iskemlede oturan adam bezelye ayıklıyor.",
      "Çaycı avucundaki markaları bir bir saydı. Aralarından beş tane de vida çıktı. “Bunlar da Yiv’in.”",
    ],
    isler: [
      { id: "olcu", ad: "Gülşen’le kumpas kullan", dk: 25, saat: [hm(8), hm(18)], biri: "yen.gulsen", zar: ["zihin", 4], etki: "m4 b4 zi2", olmazEtki: "b2 zi1",
        olur: ["Sen ölçüyü söyledin, Gülşen parçayı çevirdi. Bu sefer iki çizgi eksik. Birlikte baktınız, mil ovalleşmiş.", "Gülşen seninkini de kendi ölçüsünün yanına yazdı. Virgülden sonra bile aynı. “Şimdi bir de çay bardağını ölç.”"],
        olmaz: ["Bir sıfırı fazla okudun. Gülşen kollarını iki yana açtı. “Bu boy somunu nereden bulacağız?”"] },
      { id: "hurda", ad: "Hurdalıktan harf seç", dk: 20, tl: 3, etki: "m4 so1",
        olur: ["Sökülmüş bir dükkân tabelasından adının ilk harfini buldun. Arkasında minicik bir ampul, içinde kopuk bir tel.", "Bir çuval dolusu harften kendine bir kapı yazısı dizdin. Aradaki boşluğu da bir pul koyup doldurdun."] },
      { id: "tencere", ad: "Ustalarla kuru pilav ye", dk: 30, tl: 8, saat: [hm(12), hm(14)], etki: "t30 m4",
        olur: ["Sefer tasının üst katı pilav, alt katı kuru. Yanındaki usta çekmeceyi açtı. “Turşu benden.”", "Temiz bir tezgâha gazete serdiler. Ekmeğini kaldırsana biraz dediler. Biri alttaki tefrikayı okuyormuş."] },
    ],
    dedikodu: ["{ad} Ostim’de çay içmiş. Kimin hesabına yazılacak diye üç dükkân hâlâ çekişiyormuş.", "Yiv’in orada {ad} için bir önlük bulmuşlar. Cebinden çıkanlar ayrı bir tezgâh açarmış."],
  },
  {
    id: "yen.rampa", tur: "hal", ad: "Ankara Toptancı Hali", x: 103.5, y: 20.5, yer: "yen.hal", saat: [hm(3), hm(14)], gunler: SIX,
    karsila: [
      "Bir kamyon geri geri yanaştı. Kasadan sarkan maydanozların suyu çizgi çizgi asfalta indi.",
      "Biri “Yol ver!” diye seslendi. Çekildin. Önünden üst üste dizilmiş sekiz kasa geçti. En altta bir çift pabuç.",
    ],
    isler: [
      { id: "kasa", ad: "Gün ağarmadan kasa taşı", dk: 65, enerji: 15, saat: [hm(3), hm(6)], etki: "p7 be2 i1",
        olur: ["Son kasayı bıraktın. Eldiveni çıkarınca kumaşın çizgileri avucuna geçmiş. Parayı öbür elinle saydın.", "Kasanın bir ucunda sen, bir ucunda adını duyamadığın adam. Parayı bölüşürken nihayet adını da öğrendin."] },
      { id: "dara", ad: "Yasemin’le boş kasaları tart", dk: 25, saat: [hm(5), hm(13)], biri: "yen.yasemin", zar: ["zihin", 5], etki: "m4 b4 zi2", olmazEtki: "b1 zi1",
        olur: ["Bir kasa öbürlerinden ağır geldi. Ters çevirdin. Dibine sıvanmış bir karış çamur.", "Yasemin defteri kapatıp sonucu sana sordu. Doğruyu buldun. Kulağının arkasındaki kalemi çıkardı. “Bugün sen yaz.”"],
        olmaz: ["“Bu hesapla kamyon boş gidiyor.” Yasemin sayfanın köşesini açtı. Bir sütun daha varmış."] },
      { id: "corba", ad: "Şoförlerle sabah çorbası iç", dk: 20, tl: 5, saat: [hm(4), hm(9)], etki: "t24 m3 e3",
        olur: ["Yolları sordun. Domatesin gittiği her kavşağı birer ekmek parçasıyla masaya dizdiler.", "Masada herkes uykulu. Karabiberi uzattın, biri hapşırdı. Üç ayrı memleket ağzıyla çok yaşa dediler."] },
    ],
    dedikodu: ["{ad} daha sokak lambaları yanarken haldeymiş. Eve varana kadar maydanoz kokmuş bütün yol.", "Gün Ağarmadan’da {ad} için bir çift çizme ayırmışlar. Numarasını kimden öğrendiler acaba?"],
  },
  {
    id: "yen.golge", tur: "koru", ad: "Atatürk Orman Çiftliği", x: 80.5, y: 20.5, yer: "yen.ciflik", saat: [hm(8), hm(22)],
    karsila: [
      "Bir aile örtünün dört ucunu birden havalandırdı. Bir an ağacın altında koskoca bir kırmızı yelken açıldı.",
      "Büfenin önünde sıra kıvrılıp ağaca dayanmış. Sıraya mı girdin, gölgeye mi sığındın, pek belli değil.",
    ],
    isler: [
      { id: "kulah", ad: "Külahta Çiftlik dondurması ye", dk: 15, tl: 3, kere: 2, etki: "t10 m4",
        olur: ["Külahın dibini ısırıp içinden erimiş dondurmayı çektin. Yanındaki adam da sana bakıp aynısını yaptı.", "“Sade mi, kakaolu mu?” Sıra sana gelene kadar birini seçmiştin. Şimdi elinde yarı yarıya bir külah var."] },
      { id: "ayran", ad: "Simit bölüş, ayran iç", dk: 20, tl: 4, etki: "t20 m3 v1",
        olur: ["Ayran şişelerini tokuşturdunuz. Simidi ikiye bölen adam büyük parçayı hiç hesap etmeden sana verdi.", "Şişenin dibinde köpük, kese kâğıdında bir avuç susam. İkiniz de son lokmayı öbürüne bırakmışsınız."] },
      { id: "agac", ad: "Nurgül’le piknik örtüsü ser", dk: 45, saat: [hm(10), hm(13)], biri: "yen.nurgul", acik: true, etki: "m6 e4 b4",
        olur: ["Nurgül oturur oturmaz örtüyü bir karış kaydırdı. “Birazdan güneş oradan döner.” Tam dediği yerde serinlik kaldı.", "Nurgül başını kaldırdı. “Sana da küçük geliyor mu bu ağaç?” Sonra iki kolunu açıp gövdeye sarıldı. Hâlâ bir karış eksik."] },
    ],
    dedikodu: ["Çiftlik’e gidenler {ad} için büfenin önünde yer tutmuş. Gelen herkese “Bir kişi daha var,” diyorlarmış.", "{ad} Çiftlik’ten dönmüş, gömleğinin cebinde iki avuç çam iğnesi."],
  },
  {
    id: "yen.lokal", tur: "dernek", ad: "İstida Emekliler Lokali", x: 100.5, y: 9.5, yer: "yen.kahve", saat: [hm(10), hm(22)],
    karsila: [
      "İstida Kahvesi’nin üst katına çıktın. Aşağıda taşlar diziliyor, burada gazetelerin köşeleri düzeltiliyor.",
      "“Hoş geldin. Nereden emeklisin?” Cevabını beklemeden sandalye çektiler. “Yoksa daha çalışıyor musun sen?”",
    ],
    isler: [
      { id: "cicek", ad: "Hulusi Bey’le sardunya çoğalt", dk: 25, biri: "yen.hulusi", etki: "m4 b4 v1",
        olur: ["Hulusi Bey sardunyanın bir dalını suya koydu. Bardağın üstüne küçük bir etiket yapıştırdın. “Gelen evrak.”", "Penceredeki bardakların dibinde ince beyaz kökler var. Hulusi Bey her birinin gideceği evi karşıdan gösterdi."] },
      { id: "harita", ad: "Eski sokakları kâğıda çiz", dk: 40, zar: ["sokak", 5], etki: "m6 i2 so2", olmazEtki: "m1 so1",
        olur: ["İki katlı evin arkasına dar bir geçit açtın. Aynı anda üçü de “Okula oradan giderdik!” diye masaya eğildi.", "Hakkı Bey elindeki kalemle elma ağaçlarını da ekledi. Kâğıdın ucundan bir bahçe taşıp masaya yayıldı."],
        olmaz: ["Ragıp Tüzün Caddesi’ni biraz kısa çizdin. Geri kalan bütün evleri sayfanın kenarına üst üste dikmek gerekti."] },
      { id: "zabit", ad: "Toplantı tutanağını yaz", dk: 35, enerji: 3, etki: "m4 zi2 i1",
        olur: ["Yarım saat geçti, hâlâ gündemi konuşuyordunuz. “Çaylar tazelendi” yazdın. Oy birliğiyle kabul edildi.", "Güzin Hanım “Pikniğe ailecek” diye ekletti. “Ailecek” sözünün altına da burada tek başına oturanların adlarını yazdırdı."] },
    ],
    dedikodu: ["{ad} İstida’nın üst katına çıkmış. Mustafa Efendi o gün iki katın çayını da aynı deftere yazmış.", "Emekliler {ad} için yer ayırmış. Pencerenin yanı, kalorifere yakın, askılığa iki adım."],
  },
  {
    id: "yen.pazar", tur: "pazar", ad: "Park yanı semt pazarı", x: 69.5, y: 19.5, yer: "tente", saat: [hm(8), hm(19)], gunler: 4 + 32,
    karsila: [
      "Ragıp Tüzün Parkı’nın kenarında iki sıraya gerilmiş tenteler. Altından geçenin beyaz gömleği bir pembe bir mavi.",
      "Bir pazarcı “Bakmadan geçme!” diye seslendi. Dönüp baktın. Elindeki tarağı cebine koydu, aynayı sana uzattı.",
    ],
    isler: [
      { id: "yumak", ad: "Güzin’le yün rengi tuttur", dk: 25, biri: "yen.guzin", zar: ["zihin", 4], etki: "m5 b4 zi2", olmazEtki: "m1 b2",
        olur: ["Yarım kalmış örgüyü güneşe çıkardın. En alttaki yumak aynı renk. Güzin o sırada ikinize de birer çift şiş seçmiş.", "“Vişneçürüğü,” dedin. “Ona biz burada belediye otobüsü deriz,” dedi satıcı. Uzattığı yumak tam o renk."],
        olmaz: ["Tenteden çıkınca elindeki mor ip lacivert oldu. Güzin durup bir daha gölgeye soktu. İkiniz de kandınız."] },
      { id: "pazarci", ad: "Tezgâha müşteri çağır", dk: 15, enerji: 4, zar: ["karizma", 5], etki: "m6 ka2 i1", olmazEtki: "m1 ka1",
        olur: ["“Tek kalan çoraba eş bulduk!” diye bağırdın. Bir adam cebinden çizgili bir tek çıkardı. Az daha oluyordu.", "Sesini uzattıkça uzattın. Karşıdaki limoncu da sözü bıraktığın yerden aldı. İki tezgâhın önü doldu."],
        olmaz: ["İlk hecede çatladı sesin. Yandaki limoncu bir çay ısmarladı. “Ben de böyle başladım.”"] },
      { id: "topla", ad: "Akşam tenteyi toplamaya yardım et", dk: 20, saat: [hm(17, 30), hm(19)], enerji: 5, etki: "m3 i1 be1",
        olur: ["İki uçtan ortaya kadar katladınız. Ortalarda bir yerde pazarcıyla alın alına geldiniz.", "Tentenin üstünden bir avuç kuru yaprak döküldü. Gökyüzü açılınca parkın lambaları da yandı."] },
    ],
    dedikodu: ["{ad} bizim pazarda öyle oyalanmış ki tenteyi toplarken bir de ona seslenmişler.", "Pazarcılar {ad} için tezgâhların arasına bir tabure sıkıştırmış. Haftaya da gelecekmiş."],
  },
];
