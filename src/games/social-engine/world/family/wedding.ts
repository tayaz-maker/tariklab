// From a ring to a wedding: the two families at one table, coffee with salt in it, an evening of henna, a hall, a plate for each
// guest, a list with a name missing. What each answer leaves behind is written small: v how the two families get on (out of a
// hundred), a the player's own people, h the peace between the two of them, m spirits, i the name one has in the street, p lira.
import type { Attr } from "../../core/types.ts";
import type { Way } from "../work/moments.ts";

export type Choice = { id: string; name: string; /** Lira, once or for each guest. */ cost: number; head?: 1; /** What people make of it. */ tat: number; not: string; /** How many it holds. */ cap?: number };
export const HALLS: Choice[] = [
  { id: "belediye", name: "Belediye nikâh salonu", cost: 350, tat: 1, cap: 90, not: "On dakika. Memurun acelesi var, sizden sonra yedi çift bekliyor." },
  { id: "sokak", name: "Sokak düğünü", cost: 900, tat: 6, cap: 240, not: "Masa mahalleden, elektrik muhtarlıktan. Kimse uyumaz, kimse de uyumak istemez." },
  { id: "salon", name: "İnci Düğün Salonu", cost: 5200, tat: 7, cap: 320, not: "Tavanda ayna, duvarda ayna. Herkes iki kişi görünür, takı da." },
  { id: "kir", name: "Boğaz'a bakan kır bahçesi", cost: 14500, tat: 11, cap: 220, not: "Rüzgâr duvağı alır, fotoğrafçı sevinir." },
];
export const MENUS: Choice[] = [
  { id: "limonata", name: "Kuru pasta, limonata", cost: 9, head: 1, tat: 1, not: "Üç kurabiye, biri hindistan cevizli. O hep kalır." },
  { id: "pilav", name: "Pilav üstü et, ayran", cost: 27, head: 1, tat: 6, not: "Kimse düğünü hatırlamaz, pilavı hatırlar." },
  { id: "bufe", name: "Açık büfe", cost: 52, head: 1, tat: 8, not: "Kuyruk var. Kuyrukta iki eski sevgili, bir eski ortak." },
];
export const MUSICS: Choice[] = [
  { id: "org", name: "Tek kişilik dev orkestra", cost: 600, tat: 2, not: "Bir org, bir adam, on yedi enstrüman." },
  { id: "davul", name: "Davul zurna", cost: 450, tat: 5, not: "Üç sokak öteden duyulur. Üç sokak da gelir." },
  { id: "dj", name: "DJ, ışığı kendinden", cost: 900, tat: 4, not: "Halay ile tekno arasında geçiş yapabiliyormuş. Yapmasa da olurmuş." },
  { id: "saz", name: "Saz heyeti", cost: 2400, tat: 8, not: "Kanun, keman, darbuka. Kemancı ağlatır, darbukacı toparlar." },
];
export const DRESS: Choice[] = [
  { id: "kendi", name: "Dolaptakiler", cost: 0, tat: 0, not: "Ütülü. O da bir şey." },
  { id: "kira", name: "Kiralık gelinlik, damatlık", cost: 480, tat: 3, not: "Paçada başka bir düğünün pilavı." },
  { id: "arif", name: "Terzi Arif dikecek", cost: 1150, tat: 7, not: "Üç prova. Üçüncüde Arif ağladı, iğneyi bırakmadan." },
];
export const PHOTO: Choice[] = [
  { id: "kuzen", name: "Kuzen çeker", cost: 0, tat: 0, not: "İki yüz kare. Yüz sekseninde kendi parmağı." },
  { id: "usta", name: "Fotoğrafçı", cost: 820, tat: 4, not: "\"Doğal olun\" deyip kolunuzu bir yere koyar." },
];
export const PLAN = { hall: HALLS, menu: MENUS, music: MUSICS, wear: DRESS, photo: PHOTO } as const;
export type PlanKey = keyof typeof PLAN;
export const PLAN_NAMES: Record<PlanKey, string> = { hall: "Yer", menu: "Sofra", music: "Müzik", wear: "Kıyafet", photo: "Fotoğraf" };
/** Who is asked: only those who are close, whoever one nods to, or every last one of them. */
export const LISTS: { id: "yakin" | "mahalle" | "herkes"; name: string; from: number; not: string }[] = [
  { id: "yakin", name: "Yakınlar", from: 35, not: "Az kişi, çok laf. Lafı çağrılmayanlar edecek." },
  { id: "mahalle", name: "Mahalle", from: 6, not: "Selamın olan herkes. Bir masa fazla kur." },
  { id: "herkes", name: "Herkes", from: -200, not: "Küsler de. Yan yana oturtma, karşılıklı da oturtma." },
];

export type Step = { id: string; text: string; ways: Way[] };
const S = (id: string, text: string, ...ways: Way[]): Step => ({ id, text, ways });
const at = (a: Attr, n: number): [Attr, number] => [a, n];
/** {n}: the one one is to marry; {anne}, {baba}: the player's own; {kayin}: the mother-in-law to be. */
export const STEPS: Record<"tanisma" | "isteme" | "gelen" | "nisan" | "kina" | "dugun", Step[]> = {
  tanisma: [
    S("sofra", "İki aile bir masada. {anne} dolma getirmiş, {kayin} da dolma getirmiş. İki tencere karşı karşıya duruyor.",
      ["İkisinden de aynı sayıda ye", null, "Yedişer. Saydılar. Beraberlik iki anneyi de mutlu etti, mideni etmedi.", "v18 a4 e-4"],
      ["\"Bu hangisinin?\" diye sor", at("maske", 5), "Kimse söylemedi, herkes güldü. Tarifler değişildi; ikisi de bir malzemeyi eksik yazdı.", "v26 a3 m3", "İkisi birden \"Benim,\" dedi. Tek tabaktan bahsediyordun.", "v4 a-3 m-2"],
      ["\"Ben rejimdeyim\"", null, "Dünyada iki kişinin birden aynı anda aynı bakışı atması nadir görülür.", "v-6 a-4"]),
    S("baba", "İki baba balkonda. On dakikadır konuşmuyorlar. {baba} bir ara \"Hava\" demiş.",
      ["Tavlayı götür", null, "Beşinci elde \"dünür\" kelimesi duyuldu. Yedinci elde pul havada uçtu.", "v22 a4 m2"],
      ["Bırak konuşmasınlar", null, "İçeri girdiklerinde ikisi de \"İyi adam,\" dedi.", "v16 a5"],
      ["Balkona çık, sohbet aç", at("karizma", 5), "Kış lastiğinden girdin, emeklilikten çıktın. İkisi de seni dinledi, birbirlerini değil; olsun.", "v24 i1", "Siyaset konusuna girdin. Çıkışı bulamadınız.", "v-8 a-3 m-3"]),
    S("album", "{kayin} albümü getirdi. Üçüncü sayfada {n}, dört yaşında, tencerenin içinde.",
      ["Fotoğrafın fotoğrafını çek", null, "{n} telefonuna saldırdı. Masada ilk defa herkes aynı şeye güldü.", "v20 h4 m5"],
      ["{anne}'in de albümü var", null, "Vardı. Leğendeydin. Yirmi kişi gördü.", "v24 a6 m2"]),
  ],
  isteme: [
    S("tuz", "Kahveler geldi. Seninkinde tuz var. Belki de kahvede tuz yok, tuzda kahve var. Herkes yüzüne bakıyor.",
      ["Gözünü kırpmadan iç", at("irade", 5), "Bitirdin, fincanı da ters çevirdin. {n} mutfağın kapısından bakıyordu.", "v20 h12 i2 m4", "Yarısında gözün yaşardı. \"Duygulandım,\" dedin. Kimse inanmadı, herkes sevdi.", "v12 h7 m2"],
      ["\"Elinize sağlık, bir tane daha?\"", at("karizma", 6), "Bir tane daha geldi. Onda da vardı. Salonda alkış koptu.", "v26 h12 m5", "Geldi. İçtin. Gece dört kere suya kalktın.", "v14 h6 e-10"],
      ["Fincanları değiştir", at("sokak", 5), "Tuzlu kahveyi dayı içti. Dayı hâlâ kimseye söylemedi; sana bakıyor.", "v8 h5 m4", "Yakalandın. Tuzlu kahveyi içtin, üstüne dayının nutkunu.", "v-6 h-3 m-2"]),
    S("soz", "{baba} boğazını temizledi: \"Allah'ın emri…\" Sustu. Gerisini unuttu. Salon bekliyor.",
      ["Fısılda", null, "Fısıldadın. Biraz yüksek fısıldadın: kızı kendin istemiş oldun. Verdiler.", "v18 a7 m5"],
      ["{anne}'e bak", null, "{anne} tamamladı. Otuz yıldır tamamlıyor.", "v20 a9"],
      ["Bekle", null, "On saniye. \"…peygamberin kavliyle.\" Alnı terledi, yanağından öptün.", "v22 a12 m4"]),
  ],
  // the same evening from the other side of the kitchen door
  gelen: [
    S("tuzluk", "Mutfaktasın. Önünde altı fincan, elinde tuzluk. Gelenek {n} kahvesine tuz ister; ne kadar, onu söylemez. İçeride herkes susmuş seni dinliyor.",
      ["Bir tutam", null, "Bir tutam koydun. Bitirdi, fincanı öptü. Salondaki herkes bir fincan daha istedi.", "v18 h10 m4"],
      ["Bütün tuzluk", at("irade", 4), "İçti. Gözü doldu, gülümsedi, \"Elinize sağlık,\" dedi. {kayin} ona ilk defa hayran baktı.", "v24 h12 i1 m6", "Yarısında öksürdü. Dayın sırtına vurdu. Üç kere. İkisi yeterdi.", "v8 h4 m4"],
      ["Şeker koy", null, "Şekerli içti, \"Çok güzel olmuş,\" dedi, biraz hayal kırıklığıyla. Hikâyesi olmadı.", "v10 h6"]),
    S("sozcu", "{n}'in büyük amcası boğazını temizledi: \"Allah'ın emri…\" Sustu. Gerisini unuttu. Baban ona bakıyor, sen kapının aralığından.",
      ["Fısılda", null, "Kapıdan fısıldadın. Biraz yüksek: kendini kendin istemiş oldun. Verdiler.", "v18 a7 m5"],
      ["Tepsiyi düşür", at("maske", 4), "Tepsi düştü, herkes kalktı, amca o arada cebindeki kâğıda baktı. Kâğıtta hepsi yazılıymış.", "v22 a5 m6", "Tepsi düştü. Halı bejdi.", "v8 a-2 m3"],
      ["Bekle", null, "On saniye. \"…peygamberin kavliyle.\" Baban ağlamadı; gözüne toz kaçtı. Evde toz yoktu, annen iki gün silmişti.", "v20 a12 m4"]),
  ],
  nisan: [
    S("kurdele", "Yüzükler takıldı, kurdele gerildi. Makas yok. Bir çocuk makası isteniyor; çocukların elinde de makas yok.",
      ["Dişinle kes", null, "Kestin. Fotoğrafta gelin mutlu, damat aç görünüyor. Ya da tersi.", "v10 h6 m6"],
      ["Makası \"satın al\"", null, "Makas elli liraya kiralandı. Amcaların işi buymuş; şirket gibiler.", "v14 p-50 a4"],
      ["Nalbur Hasan'ı ara", null, "Üç dakikada geldi, elinde budama makası. Kurdele de kesildi, masa örtüsü de.", "v12 i2 m4"]),
  ],
  kina: [
    S("agla", "Işıklar söndü, mumlar yandı, o türkü başladı. Kural: birinin ağlaması lazım. Kimse ağlamıyor.",
      ["{anne}'i düşün", null, "Düşündün. Sen ağladın. Sonra herkes, sonra müzisyen.", "v12 a10 m2"],
      ["Soğan bul", at("zihin", 3), "Mendilin içinde yarım soğan. Dört kişiye yetti.", "v14 m6", "Soğan yoktu, sarımsak vardı. Kimse ağlamadı ama kimse de yanaşmadı.", "v3 m3"],
      ["\"Oynak bir şey çal\"", null, "Çaldı. En yaşlı teyze ortaya ilk çıkan oldu. Son çıkan da.", "v18 h6 m7"]),
  ],
  dugun: [
    S("taki", "Takı sırası. Mikrofondaki amca herkesi anons ediyor: \"Damadın halasından bir çeyrek! Alkış!\" Sıra uzun. Kesen hafif değil.",
      ["Herkese adıyla teşekkür et", at("zihin", 5), "Elli iki isim. Birinde takıldın, gözlerine baktın, o söyledi.", "v10 i4 m4", "Üç kişiye \"teyzeciğim\" dedin. Biri amcaydı.", "v3 m2"],
      ["Mikrofonu al, \"Zarf da olur\" de", null, "Güldüler. Zarflar çıktı. Zarfların içi de fena değilmiş.", "i2 p60 m5"],
      ["Rakam okunmasın", null, "Amca anlamadı, daha yüksek okudu. Ama niyetini gördüler.", "i3 v4"]),
    S("halay", "Halayın ucu kapıdan çıktı, sokağa taştı. Başta mendili sallayan yorgun. Mendil sana uzanıyor.",
      ["Mendili al", at("beden", 5), "Kırk dakika. Halay bir ara tramvay durağına uğradı, iki kişi bindi, dördü indi.", "v8 i4 m9 e-14", "On dakika. Dizin \"dur\" dedi, sen \"olmaz\" dedin; dizin haklıydı.", "v5 m5 e-18"],
      ["{baba}'ya ver", null, "{baba} oynamaz. Oynadı. Annen videoya çekti; ekranda tavan var.", "a14 m8"],
      ["Mendili müzisyene at", null, "Yakaladı. Çalmaya devam etti, tek elle. Daha iyi oldu.", "i2 m6"]),
    S("pasta", "Pasta beş katlı. İlk dört katı maket. Kılıçla kesiliyor; kılıç maket değil.",
      ["Birlikte kesin", null, "Kestiniz. Maketi kestiniz. Alkış yine de gerçekti.", "h10 m6"],
      ["İlk dilimi {kayin}'a götür", null, "Bütün salon gördü. O dilim otuz yıl anlatılır.", "v18 h5"],
      ["Çocuklara dağıtın", null, "Pasta dört dakikada bitti. Maket de yarım kaldı; biri yemiş.", "i3 m7"]),
    S("kavga", "İki amca park yeri yüzünden ceketlerini çıkardı. Müzisyenler eşyalarını topluyor; tecrübeliler.",
      ["Araya gir", at("karizma", 5), "\"Bugün benim düğünüm,\" dedin. İkisi de sana sarıldı, birbirlerine de sarılmış oldular.", "v14 i3 m3", "Araya girdin. Fotoğrafta gözünün altı biraz mor; rötuşla geçer.", "v4 m-3 e-8"],
      ["\"Müzik!\"", null, "Davul girdi, kavga ritme uydu. Dışarıdan bakan zeybek sanır.", "v10 m7"]),
  ],
};
