// Śródmieście'nin hikâyeleri. Haritadan bağımsızdır; semt dosyası `hikayeler: HIKAYELER` diye alır (biçim: areas/hikaye.ts).
import { hm } from "../../../../core/time.ts";
import type { Hikaye } from "../../hikaye.ts";

export const HIKAYELER: Hikaye[] = [
  {
    kim: "srd.zygmunt", ad: "Dördüncü sıra", nerede: "Pan Zygmunt çoğu gün Marszałkowska Bloğu’nun önündeki bankta oturur, duvara bakar.",
    sonlar: {
      tugla: "Tuğla şimdi Pan Zygmunt’un penceresinin önünde, saksının altında duruyor. Altını çevirene adını okutuyor, sonra yine çeviriyor.",
      duvar: "Yeni sıva geldi, tek bir yer açık kaldı. Müteahhit ona pencere dedi. Pan Zygmunt oradan içeri değil, altmış altı yılına bakıyor.",
      sessiz: "Duvar kapandı. Pan Zygmunt ertesi gün yine bankına oturdu. “Biliyorum ya orada,” dedi. “Bir de sen biliyorsun.”",
    },
    sahneler: [
      { id: "srd.siva", ac: "Neye bakıyorsun Pan Zygmunt?",
        anlat: "“Pazartesi iskele kuracaklar. Duvarı sıvayıp yalıtım yapıştıracaklarmış. Üçüncü katta, soldan yedinci tuğlanın altında adımız var. On beş yaşımdaydım. Ustam yazdırdı.”",
        yollar: [
          { id: "usta", soz: "İskelenin ustasıyla konuşalım.", zar: ["karizma", 5], olur: "Usta sigarasını söndürdü. “Benim babam da duvarcıydı,” dedi. “Çarşamba sabahı gelin, bir saatiniz var.”", etki: { bag: 10, iz: "izin" }, olmaz: "“Sigortası yok amca,” dedi usta. Ama tuğlanın yerini sorup bir kâğıda yazdı.", olmazEtki: { bag: 7 }, sonra: "srd.iskele", gun: 2 },
          { id: "komsu", soz: "Binadakilerden imza toplayalım.", olur: "On dört imza ve bir kek topladınız. Kek imzalardan hızlı bitti.", etki: { bag: 9, itibar: 2, iz: "imza" }, sonra: "srd.iskele", gun: 2 },
          { id: "birak", soz: "Bir tuğla işte. Bırak kalsın.", olur: "Başını salladı. “Bir tuğla,” dedi. Elini duvara koydu, orada unuttu.", etki: { bag: 2, moral: -2 }, son: "sessiz" },
        ] },
      { id: "srd.iskele", ac: "Hazır mısın? İskele kuruldu.", bekle: "İki gün sonra iskele kurulur. Pan Zygmunt’u sabah ya da öğlen bul.", saat: [hm(7), hm(17)],
        anlat: "Üçüncü kat. Zygmunt seksen bir yaşında ve merdiveni senden önce bitirdi. Yedinci tuğlanın altında üç isim var. Biri onun. “Öbür ikisi yok artık,” dedi. “Bir tek ben okuyabiliyorum.”",
        ek: { izin: "Usta aşağıda saatine bakıyor, ama uzağa bakıyor.", imza: "Aşağıda on dört komşu yukarı bakıyor. Biri kahve getirmiş." },
        yollar: [
          { id: "sok", soz: "Tuğlayı çıkaralım, sende kalsın.", zar: ["beden", 4], olur: "Tuğla tek parça çıktı. Zygmunt onu ceketinin içine koydu, düğmesini de ilikledi.", etki: { bag: 10, moral: 5, ogret: ["beden", 3] }, olmaz: "Köşesi koptu ama isimler sağlam. “Köşesi bende de yok,” dedi, dizini gösterdi.", olmazEtki: { bag: 10, moral: 4 }, son: "tugla" },
          { id: "acik", soz: "Yerinde kalsın, üstünü açık bıraksınlar.", olur: "Usta bir çerçeve çizdi, içini boş bıraktı. “Bunu projede nasıl göstereceğim?” Zygmunt cevap verdi: “Pencere.”", etki: { bag: 10, maneviyat: 4 }, son: "duvar" },
        ] },
    ],
  },
  {
    kim: "srd.beata", ad: "Kaktüsün dosyası", nerede: "Pani Beata hafta içi sekizden dörde kadar Yabancılar Dairesi’nin dört numaralı gişesindedir. Akşamları Nowy Świat’ta yürür.",
    sonlar: {
      cicek: "Kaktüs çiçek açtığında dört numaralı gişede kısa bir sessizlik oldu. Pani Beata herkese duyurmadan bir sonraki numarayı iki kere çağırdı, ikincisi kutlamaydı.",
      terfi: "Pani Beata artık ikinci katta. Dört numaralı gişedeki yeni memur ilk gün masada bir kaktüs ve kullanım kılavuzu buldu. On bir sayfa, ekleri hariç.",
      kural: "Kaktüs evde, pencerede. Gişede yerine plastik bir tane koydular. Pani Beata her sabah onu da suluyor, kayıt boş kalmasın diye.",
    },
    sahneler: [
      { id: "srd.gise", ac: "Bir sorun mu var Pani Beata?",
        anlat: "Akşamüstü. Pani Beata çantasından bir yazı çıkardı. “Masalarda bitki bulundurmak yasaklanmış. Kaktüs on iki yıldır orada. Kaydı var, numarası var. Hiç eksik evrakı olmadı.”",
        yollar: [
          { id: "itiraz", soz: "İtiraz dilekçesi yazalım.", zar: ["zihin", 5], olur: "Üç sayfa yazdınız. Pani Beata bir virgülün yerini değiştirdi. “Şimdi resmî oldu.”", etki: { bag: 10, iz: "dilekce" }, olmaz: "Dilekçe duygusal bulundu. Pani Beata bunu kendisi buldu, yeniden yazdı.", olmazEtki: { bag: 8, iz: "dilekce" }, sonra: "srd.karar", gun: 3 },
          { id: "personel", soz: "Bitki değil de personel yazsak?", zar: ["maske", 5], olur: "Pani Beata ilk defa güldü. Sonra durdu. “Boş bir kadro var aslında.”", etki: { bag: 12, iz: "kadro" }, olmaz: "“Yalan beyan,” dedi. Ama kâğıdı cebine koydu.", olmazEtki: { bag: 6, iz: "dilekce" }, sonra: "srd.karar", gun: 3 },
          { id: "ev", soz: "Eve götür, orada daha rahat eder.", olur: "“Orada kimse numarasını çağırmaz,” dedi. Yine de iki eliyle tuttu saksıyı.", etki: { bag: 6 }, son: "kural" },
        ] },
      { id: "srd.karar", ac: "Karar çıktı mı?", bag: 10, bekle: "Karar üç gün sürer. O arada Pani Beata’yla biraz konuş, seni tanısın.",
        anlat: "“Çıktı.” Zarfı açmamış. “On iki yıldır insanlara zarf veriyorum. İlk defa bana geldi. Sen açar mısın? Yavaş aç, dört numara gibi değil.”",
        ek: { kadro: "Zarfın üstünde alıcı olarak iki isim yazıyor. İkincisi Latince.", dilekce: "Zarf kalın. Kalın olan genelde iyi haberdir, ya da ek ister." },
        yollar: [
          { id: "ac", soz: "Aç. Kabul edilmiş.", olur: "“Bitki istisnai olarak yerinde kalır. Emsal teşkil etmez.” Pani Beata emsal kelimesini iki kere okudu.", etki: { bag: 10, moral: 5 }, son: "cicek" },
          { id: "kat", soz: "Bir de ikinci sayfa var, seninle ilgili.", olur: "İkinci kat, kendi odası, kendi penceresi. “Pencere güneye bakıyormuş,” dedi. “Ona göre değil. Kaktüse göre.”", etki: { bag: 10, moral: 4, itibar: 1 }, son: "terfi" },
        ] },
    ],
  },
  {
    kim: "srd.kasia", ad: "Aynı kalem", nerede: "Kasia, 27 yaşında. Pazar dışında dokuzdan beşe kadar Kafe Kadife’de, sonra çatı katındaki evinde.",
    sonlar: {
      dost: "Kasia serginin adını Soğumadan koydu. Açılışta sana ayrılmış bir bardak vardı, içi boş, altında adın yazıyordu.",
      sevgili: "Kasia’yla sevgili oldunuz. Sabahları köpüğe hâlâ kaz çiziyor. Seninkinde kaz iki tane.",
      yavas: "Acele etmediniz. Çatının penceresi iki kişiyi yan yana alıyor, sırayla bakıyorsunuz.",
    },
    sahneler: [
      { id: "srd.kaz", ac: "Bu kaz mı, kuğu mu?",
        anlat: "Kasia bardağı önüne koydu. “Kuğu sipariş ettiler, elimden kaz çıkıyor. Fotoğrafını çeken yok, içip gidiyorlar.” Sonra sana baktı. “Sen içmedin. Bakıyorsun.”",
        yollar: [
          { id: "sakla", soz: "Fotoğrafını çekeyim, sergi olur.", olur: "“Yüz bardak çeksen olur.” Bir an durdu. “Yüz bardak çeker misin?”", etki: { bag: 10, iz: "foto" }, sonra: "srd.cati", gun: 2 },
          { id: "davet", soz: "Kâğıda da çizer misin? Akşam görmek isterim.", olur: "“Bu bir sergi daveti mi, başka bir şey mi?” Güldü. “İkisi de olur. Çatıya çıkarız.”", etki: { bag: 10, iz: "davet" }, sonra: "srd.cati", gun: 2 },
          { id: "ic", soz: "Güzel kaz. Şeker var mı?", olur: "Şekeri uzattı. “Dürüst eleştirmen,” dedi. Bardağın altına küçük bir tarih yazdı.", etki: { bag: 6, moral: 3 }, son: "dost" },
        ] },
      { id: "srd.cati", ac: "Çatıya çıkıyor muyuz?", saat: [hm(17), hm(23)], bag: 15, bekle: "İki gün sonra, akşam beşten sonra. Kasia’yla biraz daha konuşmuş ol.",
        anlat: "Yedi kat, asansörsüz. Küçük pencereden Saray görünüyor, ışığı yeşile dönmüş. Duvarda yüzlerce kaz var. “Kimseye göstermedim,” dedi. “Sen ilk gördüğünde bakmıştın. O yüzden sen.”",
        ek: { foto: "Masada senin çektiğin fotoğraflar, tarih sırasıyla.", davet: "Tek sandalye var. İkincisini komşudan istemiş, üstünde not duruyor." },
        yollar: [
          { id: "hos", soz: "Senden hoşlanıyorum Kasia. Kazlardan da.", olur: "“Sırası önemli,” dedi. “İyi ki öyle söyledin.” Elini uzattı, parmaklarında mürekkep vardı, sana da geçti.", etki: { bag: 12, moral: 6 }, son: "sevgili" },
          { id: "yavas", soz: "Bir akşam daha oturalım, sonra konuşuruz.", olur: "“Benim de aklımdan o geçti.” Pencereyi araladı, şehir içeri girdi.", etki: { bag: 9, moral: 4 }, son: "yavas" },
          { id: "sergi", soz: "Bunların sergisini açalım. Arkadaş olarak yanındayım.", olur: "“O zaman çivi tutarsın.” Çekici verdi, ilk çiviyi sana bıraktı.", etki: { bag: 9, itibar: 1 }, son: "dost" },
        ] },
    ],
  },
];
