import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "gaz.stant", tur: "fuar", ad: "Fuar İzmir", x: 7.5, y: 9.5, yer: "gaz.fuar", saat: [hm(9), hm(19)],
    karsila: ["Kapıların üstünde iri harfler. Yaka kartının altındaki küçücük krokide hepsi yan yana.", "İçeriden bir matkap daha sustu. Aylin’in elindeki son ok hâlâ yön arıyor."],
    isler: [
      { id: "kroki", ad: "Aylin’le stantları bul", dk: 30, biri: "gaz.aylin", zar: ["zihin",4], etki: "m5 b3 zi1", olmazEtki: "b1",
        olur: ["Kapıda kâğıdı ters çevirdin. Yönü bulan ilk kişi siz oldunuz. Arkadan bir grup daha geldi.", "Koridorların içinden kestirme bir yol buldun. Aylin kalemle kesik kesik işaretledi."],
        olmaz: ["Bir duvarın iki yanına aynı numarayı vermişler. Turu baştan aldınız."] },
      { id: "gez", ad: "Sergiyi gez", dk: 35, etki: "m5",
        olur: ["İlk aldığın bez çantaya tam on iki bez çanta daha sığdı.", "Makinenin başında biraz oyalandın. İki dakikada koca bir rulo kendinden küçücük kutular yaptı."] },
    ],
  },
  {
    id: "gaz.tel", tur: "manzara", ad: "Sarnıç uçak seyri", x: 90.5, y: 25.5, yer: "ucak", saat: [hm(6), hm(23)],
    karsila: ["Telden bir metre geride iki katlanır sandalye var. Vural üçüncüyü açtı.", "Önce bir beyaz ışık. Sonra iki. Sonra çevrede herkesin sözü yarım kaldı."],
    isler: [
      { id: "tahmin", ad: "Vural’la sesi dinle", dk: 20, biri: "gaz.vural", etki: "m5 b3",
        olur: ["Vural gözlerini kapadı. Sen de kapadın. Tekerin yere değdiği anı ilk sen duydun.", "Alçalan uçağın sesi geçince domates satan bir ses ortasından devam etti."] },
      { id: "kanat", ad: "Kanatların gölgesini izle", dk: 15, saat: [hm(8), hm(18)], acik: true, etki: "m4",
        olur: ["Çitin gölgesi duruyor. Uçağınki üstünden bir nefeste koşup gitti.", "Yan yana beş arabanın üstünden geçti gölge. Bir an hepsi aynı renkti."] },
    ],
  },
  {
    id: "gaz.tezgah", tur: "pazar", ad: "Seydiköy Pazarı", x: 55.5, y: 15.5, yer: "pazar", saat: [hm(7), hm(19)],
    karsila: ["Kasanın birinde hep küçücük kabaklar. Aslı büyüklerini değil, çiçeklileri ayırmış.", "Bir tezgahta limon, ötekinde limon fidanı. Aralarında bir lira oynuyor."],
    isler: [
      { id: "cicek", ad: "Aslı’yla kabak çiçeği seç", dk: 20, biri: "gaz.asli", tl: 3, etki: "m4 b3",
        olur: ["Aslı çiçekleri üst üste koymadı. Otobüse kadar bir tepsi sarı taşıdın.", "Çiçekler kapanmadan eve götüreceksin. Aslı saati sordu, sonra sepetinden bir tane daha çıkardı."] },
      { id: "meyve", ad: "Bir kese üzüm al", dk: 10, tl: 2, etki: "m2 t8",
        olur: ["Kesenin dibi ıslandı. Ezilen taneleri eve varmadan tek tek yedin.", "Pazarcı son salkımı ikiye böldü. Sapını tutacak yer ikinize de kaldı."] },
    ],
  },
  {
    id: "gaz.salon", tur: "dugun", ad: "Akasya · düğün ve uğurlama", x: 100.5, y: 20.5, yer: "gaz.dugun", saat: [hm(18), hm(1)],
    karsila: ["Salon kapısında pasta bekliyor. Aşağıda, servis yolunda bir davul daha var.", "İçeride düğün, avluda asker uğurlaması. Nasuh atkıyı bir daha düğümledi."],
    isler: [
      { id: "adim", ad: "Dilara’yla oyuna kalk", dk: 25, biri: "gaz.dilara", enerji: 4, zar: ["beden",4], etki: "m6 b3 be1", olmazEtki: "b2",
        olur: ["Dilara elini kaldırdı. Diz kırıp aynı anda döndünüz. İki masa birden alkışladı.", "Ayakkabın kaydı. Onu da adım sandılar, arkandakiler sırayla kaydı."],
        olmaz: ["Bir adım erken döndün. Dilara da yönünü çevirip seni sıraya geri aldı."] },
      { id: "pasta", ad: "Pastayı masalara dağıt", dk: 15, etki: "m4 t5",
        olur: ["En son dilimi kendine kestin. Çiçeğin saklandığı taraf sana kalmış.", "Masadaki teyze tabağını alıp yanındaki boş sandalyeyi gösterdi. “Hadi sen de otur.”"] },
      { id: "davul", ad: "Asker uğurlarken davul çal", dk: 15, biri: "gaz.nasuh", acik: true, saat: [hm(18), hm(23)], etki: "m5 b3",
        olur: ["İlk vuruşta Nasuh zurnaya nefes verdi. Minibüs kalkana dek tokmağı elinden bırakmadın.", "Nasuh dönüp bakınca davulu susturdun. Camlardan hep bir ağızdan “Bir daha!” sesi geldi."] },
      { id: "ugur", ad: "Minibüse el salla", dk: 10, saat: [hm(18), hm(23)], etki: "m3",
        olur: ["Elini indirdin. Minibüs ışıklara takıldı. İkinci vedanız ilkinden uzun sürdü.", "Son çantayı da uzattın. Camdan bir el sana doğru dönüp gömleğinin yakasını düzeltti."] },
    ],
  },
  {
    id: "gaz.parkur", tur: "spor", ad: "Sarnıç spor alanı", x: 91.5, y: 17.5, yer: "spor", saat: [hm(6), hm(22)],
    karsila: ["Kulvarın kenarında iki işçi yeleği. Koşanlar vardiyayı burada devrediyor.", "İstasyondan çıkan kalabalık dağıldı. Ayak sesleri yine seninkiler."],
    isler: [
      { id: "tur", ad: "Bir tur koş", dk: 20, enerji: 5, acik: true, etki: "m4 be1",
        olur: ["Bir uçağın piste yanaşması kadar koştun. Bir yenisi görününce yürümeye başladın.", "Köşeyi dönerken servisi solladın. Şoför camı indirip bir sonraki durağı söyledi."] },
      { id: "gerin", ad: "Bankın yanında esne", dk: 10, etki: "m3",
        olur: ["Kolunu uzatınca gölgende bir başkası da aynı hareketi yaptı. O senden önce yoruldu.", "Başını kaldırdın. Yarım saattir ilk kez gökyüzünü tabelasız görüyorsun."] },
    ],
  },
  {
    id: "gaz.ani", tur: "muze", ad: "Seydiköy Anı Evi", x: 54.5, y: 9.5, yer: "gaz.eski", saat: [hm(9), hm(17)],
    karsila: ["Artık tren beklenmeyen bir gar. Gişenin arkasından saat tıkırtısı geliyor.", "Fotoğrafta bir istasyon, camda aynı pencerenin bugünkü yansıması."],
    isler: [
      { id: "ara", ad: "Eski çarşıyı fotoğrafta bul", dk: 20, etki: "m4 zi1",
        olur: ["Sokağın köşesindeki duvar yerinde. Sağa dönen yolun ucunda şimdi bir fırın var.", "Yeni evleri parmaklarınla kapattın. Çarşının eğimi fotoğraftakiyle bir oldu."] },
      { id: "defter", ad: "Ziyaretçi defterine yaz", dk: 10, etki: "m3",
        olur: ["Önceki satırda bir komşunun hatırası var. Altına dükkânın bugünkü adını yazdın.", "Kalem ilkinde yazmadı. Karalama kâğıdına eski bir biletin resmini çizip bıraktın."] },
    ],
  },
  {
    id: "gaz.gevrek", tur: "lezzet", ad: "Çatlak Fırın", x: 73.5, y: 20.5, yer: "gaz.firin", saat: [hm(6), hm(20)],
    karsila: ["Camın önünde kalan tek gevreğin sahibini arıyorlar. Herkes el kaldırdı.", "Ziya raftaki tepsiyi çevirdi. Kızaran tarafı kokusundan belli."],
    isler: [
      { id: "sicak", ad: "Bir sıcak gevrek al", dk: 10, tl: 1, etki: "m3 t8",
        olur: ["Susamlar gömleğinin cebine kadar girmiş. İstasyonda beklerken bir lokma daha çıktı.", "Poşeti avuçlarında çevire çevire gittin. Soğuyana kadar yarısı bitti."] },
      { id: "bol", ad: "Ziya’yla boyoz bölüş", dk: 15, tl: 2, biri: "gaz.ziya", etki: "m4 b3 t6",
        olur: ["Senin payın sıcaktı. Ziya “Kalanını da al, ben kokusuna doydum,” dedi.", "Masada iki çay, bir boyoz, dört gazete sayfası. Kırıntılar da ortadan bölündü."] },
    ],
  },
];
