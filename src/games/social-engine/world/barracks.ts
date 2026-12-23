// What comes up in the months of military service: about one thing a month. No fighting, no real unit, no real place; it is
// a year of queues, boots and other people's snoring. What each way leaves behind is written small: m spirits, b body,
// i will, k charm, z mind, p lira, l the one in the next bunk, w whoever waits at home, u days of leave earned (sent home sooner).
import type { Attr } from "../core/types.ts";
import type { Moment, Way } from "./moments.ts";
const M = (id: string, text: string, ...ways: Way[]): Moment => ({ id, text, ways });
const roll = (a: Attr, d: number): [Attr, number] => [a, d];

export const BARRACKS: Moment[] = [
  M("sac", "İlk gün. Berber sıradakine bakmadan makineyi çalıştırıyor. Kapıdaki aynaya kimse bakmak istemiyor.",
    ["Bak, gül", null, "Kulakların büyükmüş. Yan ranzadaki {pal} da aynı şeyi kendi için söyledi; öyle tanıştınız.", "m3 l4"],
    ["Bakmadan geç", null, "Üç gün sonra bir pencere camında gördün. Alışmışsın bile.", "i2"]),
  M("bot", "Botlar bir numara büyük. Depodaki erin cevabı hazır: \"Ayağın büyür.\"",
    ["İki çorap giy", null, "Yürüyüşten su toplamadan döndün. {pal} senden öğrendi, bütün koğuş öğrendi.", "b2 l2"],
    ["Değiştirt", roll("karizma", 4), "\"Senin yüzünden gülüyorum\" dedi depocu. Tam ayağına göre bir çift çıktı.", "m4", "\"Büyür dedik ya.\" Büyümedi.", "m-3 b1"]),
  M("nobet", "Nöbet, saat üç. Kulübede sen, bir ampul, bir de kedi var. Kedi izinsiz.",
    ["Kediye ekmek ver", null, "Terhisine kadar her nöbette geldi. Adını listeye yazdılar, soyadı bölümü boş kaldı.", "m5"],
    ["Dik dur, uyuma", roll("irade", 4), "Denetim geldi. \"Aferin\" dediler, bir gün izin yazdılar.", "i4 u1", "Ayakta uyumayı öğrendin. Denetim de öğrendiğini gördü.", "m-4 i1"]),
  M("telefon", "Ankesörlü telefon kuyruğu kırk kişi. Kartında üç dakika var.",
    ["Bekle, evdekini ara", null, "\"Yiyor musun?\" Yedin dedin. Üç dakika bir öğüne yetti.", "m4 w6"],
    ["Sıranı {pal} için ver", null, "Kızı doğmuş. Ahizeyi üç kişi tuttu.", "l8 m3"]),
  M("mutfak", "Mutfak nöbeti: dört çuval patates, bir bıçak. Usta \"kabuğu ince\" dedi, gitti.",
    ["İnce soy", null, "Sekiz saatte bitti. Bir daha patates kızartmasına aynı gözle bakamayacaksın.", "i2 e1"],
    ["Yarış yap", roll("karizma", 4), "Altı kişi iki takım oldunuz. Üç saatte bitti; kaybeden bulaşığı yıkadı. Kaybeden sizdiniz.", "m6 l3", "Yarış kızıştı, patatesler küçüldü. Usta çuvalı eline alıp uzun baktı.", "m-3"]),
  M("carsi", "Çarşı izni: altı saat. Bir lokanta, bir çay bahçesi, bir de fotoğrafçı var. Hepsi asker dolu.",
    ["Fotoğraf çektir, yolla", null, "Arkadaki manzara boyama, sen gerçeksin. Zarfa koyup postaya verdin.", "m4 w7 p-15"],
    ["Bir güzel ye", null, "İki porsiyon döner, üç bardak çay. Dönüşte yürümediniz, yuvarlandınız.", "m6 p-30 l3"]),
  M("mektup", "Mektup günü. İsimler okunuyor. Okunmayanlar botlarına bakıyor.",
    ["Seninkini oku", null, "Daramcık'tan. Kediler iyiymiş, kaldırım yine yapılıyormuş. Kâğıtta çay lekesi vardı; kokladın.", "m7 w3"],
    ["{pal} okunmadı; ona sesli oku", null, "Hiç görmediği mahallenin kedilerini sordu. Artık onun da mahallesi.", "l7 m4"]),
  M("kar", "Kar diz boyu. Kışlanın yolu açılacak; üç kürek, otuz kişi.",
    ["Küreği al", null, "Akşam sırtın yoktu. Ertesi sabah geri geldi, daha geniş.", "b5 m-1"],
    ["Çavuşa bir sıra öner", roll("zihin", 4), "On dakikada bir değişince iş yarım güne indi. \"Sen okumuş musun?\" dedi çavuş.", "z4 u1", "\"Fikrin güzel\" dedi. Küreğin birini sana verdi.", "b3 m-2"]),
  M("kogus", "Koğuşta gece yarısı biri horluyor. Horlayan çavuşun yeğeni.",
    ["Kulağına pamuk", null, "Pamuk iyi, sessizlik güzel. İçtimayı da duymadın.", "m-2"],
    ["Yatağını yan çevir", roll("sokak", 4), "Dört kişi kaldırdınız, uyanmadı. Koridorda sabahladı, koridor kötü oldu.", "m6 l5", "Uyandı. Amcasını da uyandırdı.", "m-4 b1"]),
  M("spor", "Bölük koşusu. Birinciye iki gün izin. Bakkaldan sigara taşıyarak hazırlanmış yüz kişi.",
    ["Baştan bas", roll("beden", 5), "Son turda önündeki bağcığına bastı. İki gün izin senin.", "b4 u2 m5", "İlk turda birinciydin. Koşu dört turdu.", "b3 m-2"],
    ["{pal} ile ortalardan git", null, "Kırkıncı geldiniz. Kimse kırkıncıyı hatırlamaz, siz hatırlarsınız.", "l5 b2"]),
  M("yazici", "Bölük yazıcısı arıyorlar: \"El yazısı düzgün, klavye bilen.\"",
    ["El kaldır", roll("zihin", 5), "Kışın sıcak odada geçti. Kaybolan bir izin kâğıdını buldun; bulunana sordular, güldün.", "z6 m4", "Klavyede B'yi arıyordun, sıra yandakine geçti.", "m-2 i1"],
    ["Sus. Askerde el kaldırılmaz", null, "Kaldıran sonradan her şeyi yazdı: nöbeti, izni, kaybolan kovayı.", "i2"]),
  M("bayram", "Bayram sabahı. Komutan herkesle bayramlaşıyor, sıra uzun, lokum az.",
    ["En yaşlı erin elini öp", null, "Yirmi sekiz yaşındaydı. Çok gururlandı, harçlık verecek oldu.", "m5 k3 l2"],
    ["Eve bir selam yaz", null, "\"İyiyim\" yazdın, altını iki kere çizdin. Anlayan anladı.", "m3 w6"]),
  M("kaynak", "Kazan dairesi patlak. \"Kaynaktan anlayan?\" Bölükte bir sessizlik.",
    ["\"Bakarım\" de", roll("beden", 5), "İki gün sürdü. Sıcak su geldi; koğuşta adın bir hafta Usta kaldı.", "b4 k3 u1", "Biraz daha patlattın. Soğuk suyla tıraş herkese iyi geldi, sana gelmedi.", "m-5 i2"],
    ["Bakmaya devam et", null, "Bir hafta soğuk suyla yıkandınız. Bağırmak ısıtıyormuş.", "b2 m-1"]),
  M("safak", "Terhise otuz gün. Dolap kapağının içi çentik dolu. Yeni gelenler sana \"abi\" diyor.",
    ["Bir çentik de onlara at", null, "Üç yüz altmış beş çentik uzun bir çizgi. Sonuna bir çay bardağı çizdin.", "m6 i2"],
    ["Botlarını yeniye ver", null, "Bir numara büyüktü. \"Ayağın büyür\" dedin.", "m5 k2"]),
];
/** Months in which a thing can come up at all, where that matters. */
export const IN_MONTHS: Record<string, number[]> = { kar: [12, 1, 2], bayram: [6, 8, 9], kaynak: [10, 11, 12, 1, 2, 3] };
/** People one meets there and nowhere else. */
export const BUNKS = ["Yozgatlı Selim", "Rizeli Hamza", "Urfalı Bekir", "Bursalı Cihan", "Vanlı Serhat", "Denizlili Koray", "Kırklarelili Tuna", "Sivaslı Gürkan"];
