// What goes round Daramcık second hand: things people part with and things people look for. The trade itself is in
// sim/money/trade.ts, the pictures in render/goods.ts.

export type Good = {
  name: string;
  /** The same as the one something is done to: "gitarı". */
  acc: string;
  /** What it fetches in spotless order, in spring 2017 lira. */
  base: number;
  /** Not something one carries home under an arm. */
  big?: boolean;
  /** Only ever one's own to sell: it comes off a wrist (sim/body/saat.ts), not from a neighbour's cupboard. */
  own?: true;
  /** What putting it right takes: a head or a pair of hands. */
  craft: "zihin" | "beden";
  /** What is wrong with it when something is, and what was done about it. */
  flaw: string;
  cure: string;
  /** Why somebody parts with it. */
  why: [string, string];
  /** Who has been looking for one, for reasons of their own. */
  want: string[];
};

export const GOODS: Record<string, Good> = {
  // small change: where everybody begins
  radyo: { name: "Cep radyosu", acc: "cep radyosunu", base: 45, craft: "zihin", flaw: "anteni kırık", cure: "Antenini lehimledin; önce deniz, sonra haberler geldi.", why: ["Maçı artık telefondan dinliyorum. Bu da küstü bana.", "Bununla kaç seçim, kaç deprem dinledim. Yeter."], want: ["halil", "ismet", "cemal"] },
  fener: { name: "Gemici feneri", acc: "gemici fenerini", base: 60, craft: "beden", flaw: "camı çatlak", cure: "Camını değiştirdin, fitilini kestin. Yakınca oda kıyıya döndü.", why: ["Tekne gitti, fener kaldı. Evde deniz yok ki.", "Balkonda duruyordu. Martılar üstüne konuyor."], want: ["sami", "yusuf", "halil"] },
  cezve: { name: "Bakır cezve takımı", acc: "bakır cezve takımını", base: 70, craft: "beden", flaw: "kalayı gitmiş", cure: "Ovdun, kalaylattın. Yüzünü görüyorsun; pek iç açıcı değil ama net.", why: ["Kahve makinesi aldılar bana. Düğmeye basınca oluyor. Ayıp.", "Altı kişilik. Biz iki kişi kaldık."], want: ["songul", "feride", "sedat"] },
  tavla: { name: "Ceviz tavla", acc: "ceviz tavlayı", base: 95, craft: "beden", flaw: "iki pulu eksik", cure: "Eksik pulları kestin, boyadın. Zarları kendi hâline bıraktın.", why: ["Bununla sekiz yıldır yeniliyorum. Tavlanın suçu.", "Babam bıraktı. Ben satranç oynuyorum, o da içerliyordur."], want: ["arif", "ismet", "halil", "okan", "cemil"] },
  saat: { name: "Kurmalı duvar saati", acc: "duvar saatini", base: 110, craft: "zihin", flaw: "günde on dakika geri kalıyor", cure: "Sarkacını ayarladın. Artık yalnız senin kadar geç kalıyor.", why: ["Gece tik tak, tik tak. Ya o gidecek ya ben.", "Duvar boyandı, yeri kapandı. Zaman geçiyor işte."], want: ["nurettin", "arif", "ismet"] },
  bebek: { name: "Bebek arabası", acc: "bebek arabasını", base: 120, craft: "beden", flaw: "tekeri yalpalıyor", cure: "Tekerini söktün, içinden bir emzik çıktı. Şimdi su gibi gidiyor.", why: ["Bizimki yürüdü, hatta askere gitti.", "İki çocuk büyüttü. Üçüncüsüne gücümüz yok, arabanın da."], want: ["ilyas", "meltem", "nazli"] },
  kilim: { name: "El dokuması kilim", acc: "kilimi", base: 130, craft: "beden", flaw: "kenarı sökük", cure: "Kenarını elde diktin. İki parmağın delik ama kilim sağlam.", why: ["Annemin çeyizi. Annem yaşıyor, o söyledi satmamı.", "Robot süpürge üstünden geçemiyor. Birinden biri gidecekti."], want: ["gulsum", "muzeyyen", "aylin"] },
  semaver: { name: "Pirinç semaver", acc: "semaveri", base: 130, craft: "beden", flaw: "dibi sızdırıyor", cure: "Dibini lehimledin, bir demlik su kaynattın. Tek damla yok.", why: ["Misafir azaldı. İki bardağa semaver yakılmıyor.", "Dedem bununla köy doyururdu. Ben çayı poşetten içiyorum, utanıyorum bakınca."], want: ["riza", "feride", "zeliha"] },
  // somebody who has begun to be known
  daktilo: { name: "Daktilo", acc: "daktiloyu", base: 180, craft: "zihin", flaw: "e harfi basmıyor", cure: "E harfini temizledin. Yazdın: \"Elele\". Oldu.", why: ["Roman yazacaktım. On iki sayfa oldu, hepsi birinci bölüm.", "Sesi komşuya gidiyormuş. İlhamım komşudan korkuyor."], want: ["nurettin", "meltem", "deniz"] },
  plak: { name: "Bir kutu plak", acc: "plak kutusunu", base: 190, craft: "zihin", flaw: "üçü çizik", cure: "Tek tek sildin, çizikleri ayırdın. Bir tanesini kendine sakladın, sonra vazgeçtin.", why: ["Pikap bozuldu, plaklar bana bakıyor.", "Eski sevgilimindi. Eski ev sahibimin üst katında oturuyor. Karışık."], want: ["emre", "yildiz", "nurettin"] },
  gitar: { name: "Akustik gitar", acc: "gitarı", base: 220, craft: "zihin", flaw: "sapı yamuk", cure: "Sapını ayarladın, tellerini yeniledin. Mi minör bile gülümsedi.", why: ["Bir yaz çalışacaktım. O yaz 2009'du.", "Do'dan sonrasını öğrenemedim. Mahalle de öyle istiyor."], want: ["emre", "ozan", "kaan"] },
  kamera: { name: "Filmli fotoğraf makinesi", acc: "fotoğraf makinesini", base: 230, craft: "zihin", flaw: "perdesi takılıyor", cure: "Perdesini yağladın. İçinde yarım bir film vardı; bakmadın, ama merak ettin.", why: ["Film bulamıyorum. Bulunca da sabır bulamıyorum.", "Bununla bütün düğünleri çektim. Çoğu ayrıldı."], want: ["cansu", "deniz", "aylin"] },
  baglama: { name: "Bağlama", acc: "bağlamayı", base: 240, craft: "zihin", flaw: "teknesinde çatlak", cure: "Çatlağı tutkalladın, bir gece beklettin. Sesi eskisinden dertli.", why: ["Kardeşim gurbete gitti, saz kaldı. Bakınca içim kalkıyor.", "Çalmıyorum, çalınıyor muyum onu da bilmiyorum."], want: ["ozan", "hikmet", "bayram"] },
  dikis: { name: "Dikiş makinesi", acc: "dikiş makinesini", base: 250, craft: "zihin", flaw: "iğnesi ilmek atlıyor", cure: "Masurasını ayarladın, bir paça kıvırdın. Düz gitti; ilk sen şaşırdın.", why: ["Gözüm iğneyi görmüyor artık.", "Perde diktim, bitti. İkinci perdeye ömrüm yetmez."], want: ["arif", "gulsum", "sukran"] },
  bisiklet: { name: "Şehir bisikleti", acc: "bisikleti", base: 260, craft: "beden", flaw: "freni tutmuyor", cure: "Frenini sıktın, zincirini yağladın. Zili de çalıyor; kimse çekilmiyor ama çalıyor.", why: ["Yokuş var. Aldıktan sonra fark ettim.", "Doktor binme dedi. Bisiklete dememişti, ben öyle anladım."], want: ["baris", "tolga", "elif", "tuncay"] },
  // real money
  komodin: { name: "Ceviz komodin", acc: "komodini", base: 340, big: true, craft: "beden", flaw: "çekmecesi sıkışıyor", cure: "Çekmecesini zımparaladın. Arkasından 1974 tarihli bir piyango bileti çıktı; tutmamış.", why: ["Yatak odası küçüldü. Oda aynı da, eşya çoğaldı.", "Kayınvalidemin. Daha fazla bir şey söylemeyeyim."], want: ["aylin", "sukran", "muzeyyen"] },
  telefon: { name: "Akıllı telefon", acc: "telefonu", base: 420, craft: "zihin", flaw: "ekranı çatlak", cure: "Ekranını değiştirdin. Eski sahibinin 11.000 okunmamış mesajını sildin.", why: ["Yenisini aldım. Bu da çalışıyor ama bakışları değişti.", "Taksitim bitti, hevesim daha önce bitmişti."], want: ["tolga", "elif", "songul", "baris"] },
  konsol: { name: "Oyun konsolu", acc: "oyun konsolunu", base: 480, craft: "zihin", flaw: "fazla ısınıp susuyor", cure: "İçini açtın, bir kedi kadar toz çıkardın. Artık serin çalışıyor.", why: ["Sınavım var. Annem söyledi. Annem kapıda.", "Yengen \"ya o ya ben\" dedi. Bir hafta düşündüm, ayıp oldu."], want: ["tolga", "kaan", "burak", "emre"] },
  camasir: { name: "Çamaşır makinesi", acc: "çamaşır makinesini", base: 500, big: true, craft: "zihin", flaw: "sıkarken yürüyor", cure: "Ayağını terazide ayarladın. Yürümeyi bıraktı; ev biraz sessiz kaldı.", why: ["Yenisi sessiz. Bunun sesine alışmıştık, özlüyoruz.", "Kendi kendine kapıya kadar yürüyor. Demek gitmek istiyor."], want: ["gulay", "ferhat", "elif"] },
  buzdolabi: { name: "Buzdolabı", acc: "buzdolabını", base: 520, big: true, craft: "zihin", flaw: "gece inliyor", cure: "Arkasını temizledin, ayağına karton koydun. İnlemesi iç çekmeye döndü.", why: ["Mutfak değişti, bu sığmadı.", "On iki yıldır bizde. Mıknatıslarını alırım, onlar satılık değil."], want: ["ilyas", "hatice", "elif"] },
  // what a name brings to the door
  seker: { name: "Gümüş şekerlik", acc: "gümüş şekerliği", base: 620, craft: "beden", flaw: "kapağı eğri", cure: "Kapağını düzelttin, karbonatla ovdun. Dibindeki mührü görünce bir daha ovdun.", why: ["Bayramda bile çıkarmıyoruz artık. Çocuklar jelibon istiyor.", "Takım bozuldu; kardeşler paylaştı. Bana şekerlik düştü, bir de sitem."], want: ["feride", "selin", "yildiz"] },
  tv: { name: "LED televizyon", acc: "televizyonu", base: 780, big: true, craft: "zihin", flaw: "köşesinde ölü noktalar var", cure: "Kartını değiştirdin; ölü noktalar dirildi. Dizideki adam dirilmedi.", why: ["Daha büyüğünü aldık. Duvar bitti.", "Haber izlemeyi bıraktım, tansiyonum düştü. Buna gerek kalmadı."], want: ["erkan", "sedat", "cemil"] },
  akordeon: { name: "Akordeon", acc: "akordeonu", base: 860, craft: "zihin", flaw: "bir tuşu takılıyor", cure: "Tuşunu söktün, altında bir düğme vardı. Düğmeyi çıkarınca şarkı da çıktı.", why: ["Dedem vapurda çalarmış. Ben vapurda uyuyorum.", "On iki kilo. Belim müzikten soğudu."], want: ["ozan", "yildiz", "yusuf"] },
  dizustu: { name: "Dizüstü bilgisayar", acc: "bilgisayarı", base: 950, craft: "zihin", flaw: "pili on dakika gidiyor", cure: "Pilini değiştirdin, hızlandırdın. Kedi videosu artık takılmıyor.", why: ["İşten verdiler yenisini. Bunda \"tez_son_son2\" diye bir dosya var, onu silme.", "Klavyesine çay döktüm. Çalışıyor ama kokuyor. Güzel kokuyor."], want: ["burak", "elif", "deniz", "tuncay"] },
  tablo: { name: "İmzalı yağlıboya", acc: "tabloyu", base: 1250, craft: "zihin", flaw: "çerçevesi kurtlu", cure: "Çerçevesini değiştirdin, yüzünü pamukla sildin. Vapurun adı çıktı ortaya.", why: ["Miras. İmzayı okuyan yok ama beğenen çok.", "Duvarda durdukça bana bakıyor. Deniz resmi, nasıl bakıyorsa."], want: ["selin", "okan", "aylin", "nurettin"] },
  hali: { name: "Eski Uşak halısı", acc: "halıyı", base: 1400, big: true, craft: "beden", flaw: "bir ucunu güve yemiş", cure: "Güve yeniğini ördürdün. Usta \"bu halı senden yaşlı\" dedi; ima vardı.", why: ["Ev satıldı. Halı evden büyük çıktı.", "Üstünde dört kuşak emekledi. Beşinci kuşak alerjik."], want: ["aylin", "nurettin", "okan"] },
  // off one's own wrist
  kolbant: { name: "Akıllı bileklik", acc: "akıllı bilekliği", base: 60, own: true, craft: "zihin", flaw: "camı çizik", cure: "Camını diş macunuyla ovdun. Çizik gitti, nane kokusu kaldı.", why: ["Nabzımı zaten duyuyorum.", "Yenisini aldım; bu hâlâ sayıyor, kime saydığını bilmeden."], want: ["meltem", "cansu"] },
  kolkosu: { name: "Koşu saati", acc: "koşu saatini", base: 350, own: true, craft: "zihin", flaw: "tuşu takılıyor", cure: "Tuşunun altından bir kum tanesi çıktı. Demek koşmuş.", why: ["Bir kere koştum. O koşunun saati.", "Her gün \"hareket et\" diyor; ayrıldık."], want: ["tolga", "burak", "emre"] },
  kolusta: { name: "Akıllı saat", acc: "akıllı saati", base: 980, own: true, craft: "zihin", flaw: "camında kılcal çatlak", cure: "Camını değiştirdin. Altındaki sensör göz kırptı; sen de.", why: ["Bana benden çok karışıyordu.", "Yenisi çıktı. Eskisi küsmesin diye satıyorum."], want: ["selin", "okan", "kaan"] },
};

/** What some people say about some things, which nobody else would. */
export const OWN_WHY: Record<string, string> = {
  "arif:dikis": "Kırk yıl beraber çalıştık. Yenisini aldım; bu iki gündür benimle konuşmuyor.",
  "cansu:kamera": "Onu çizdim, sonra ona ihtiyacım kalmadı. Çizimi satılık değil.",
  "tolga:konsol": "Sınav haziranda. Konsol eylülde olsa yeterdi ama konsol sormadı.",
  "ozan:gitar": "Yok, bu benimki değil. Benimkini satarsam beni de satmış olurum. Bu yedek.",
  "sami:fener": "Kırk yıl teknedeydi. Tezgâhta ampul var; fener bana küstü, ben ona.",
  "nurettin:daktilo": "Kitaplardan yer kalmadı. Hangisi gitsin dedim; sessiz olan gitmez, bu gitsin.",
  "ismet:tavla": "Bununla Halil'i hiç yenemedim. Zar tuttuğunu da kanıtlayamadım. Satıyorum, bitsin.",
  "ilyas:bebek": "Üç çocuk büyüttü. Büyüğü üniversiteyi kazandı; araba da mezun olsun.",
  "burak:dizustu": "İçinde üç yıl var. Sildim. Üç yılı silmek yedi dakika sürdü.",
  "yildiz:plak": "Aralarında bir tane benim var. Onu bulursan geri getirme, dinle.",
  "sedat:cezve": "Bu cezveden kimler içti, bir bilsen. Bilme. Al götür.",
  "emre:plak": "Bir gün satacaktım bunları, dükkânın önünde. Bugün para lazım oldu. Anneme söyleme.",
};

/** What a dealer is called, by how many things have gone through their hands; the dearest thing offered to one; and how much
 *  more people ask of somebody they know to be buying to sell. */
export const RANKS: { at: number; name: string; top: number; wise: number }[] = [
  { at: 0, name: "Acemi", top: 135, wise: 0 },
  { at: 4, name: "Gözü alışmış", top: 265, wise: 0.02 },
  { at: 12, name: "Eskici", top: 525, wise: 0.05 },
  { at: 28, name: "Antikacı", top: 9999, wise: 0.09 },
];
/** Who now and then has something to sell that was never theirs. */
export const SHADY = ["cemo", "ferhat"];
