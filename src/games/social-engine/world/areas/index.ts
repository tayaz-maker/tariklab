// The list of quarters: which there are, in which district, and which file each is in. A quarter is one line here and one file beside the others of
// its district (world/areas/<city>/<district>/<quarter>.ts); the build makes a parcel of its own of each, and it is fetched when somebody goes there.
import { FIRST, W, addServices, isKnown, know } from "../district.ts";
import { WOMEN } from "../people.ts";
import { type AreaMap, type Service, T, mapOf } from "../plan.ts";
import { mbYolu } from "../metrobus.ts";
import { ilOf, ilceOf } from "../turkiye.ts";
import { ulkeOf, yurtdisi } from "../ulke.ts";
import { dative, dativeOf, locative, locativeOf } from "../../core/suffix.ts";
import type { Job } from "../../core/types.ts";
import type { Post } from "../work/jobs.ts";
import type { Moment } from "../work/moments.ts";
import { type RayYolu, ilkGun, rayla } from "../ulasim.ts";
import type { Hikaye } from "./hikaye.ts";
import type { Kapi, Semt } from "./semt.ts";
import type { Mekan } from "./mekan.ts";
import { KAPIDA } from "./kapida.ts";

export type Kayit = { id: string; ad: string; ilce: string; /** Branch address on the phone, even before the map has been fetched. */ sube?: string; /** The coaches from other cities stop there: one place in each city. */ otogar?: true; /** The bus from the airport stops there, for whoever comes from another country: one place in a country, or two. */ havalimani?: true; /** What rooms cost there against the rest of its district: the middle of it is dearer. */ kat?: number; /** What every name in it begins with. */ on?: string; /** The station one takes the train from, as world/ulasim.ts writes it, and how many minutes it is on foot from where one asks. */ istasyon?: string; yuru?: number; /** The name is something's something (Saat-çayırı), and takes its endings with an n. */ nin?: true; /** Not there for Daramcık, which is never fetched. */ getir?: () => Promise<{ semt: Semt }>; /** What the paper of the street prints about it, once, to whoever has not been there. */ haber?: string };
export const SEMTLER: Kayit[] = [
  { id: FIRST, ad: "Daramcık", ilce: "kadikoy", otogar: true, istasyon: "Ayrılık Çeşmesi", yuru: 8 },
  { id: "kadikoy", on: "kad.", ad: "Kadıköy", ilce: "kadikoy", sube: "Saatli Han", kat: 1.2, istasyon: "Kadıköy", yuru: 2, getir: () => import("./istanbul/kadikoy/kadikoy.ts"),
    haber: "Kadıköy'e artık her duraktan yol var: tramvaydan inme, Altıyol'a kadar gider. Kanal durağından otobüs, rıhtımdan yürüyerek on sekiz dakika. Boğa yerinde duruyor, plakçı eleman arıyor." },
  { id: "cankaya", on: "cnk.", ad: "Çankaya", ilce: "cankaya", sube: "İlik Han", otogar: true, istasyon: "Kızılay", yuru: 2, getir: () => import("./ankara/cankaya/cankaya.ts"),
    haber: "Yokuş Han’dan Ankara otobüsüne bin, AŞTİ servisiyle Kızılay’a çık. Güvenpark’ta dolmuşçular sesleniyor, Hiza Cilt eleman arıyor." },
  { id: "ulus", on: "uls.", ad: "Ulus", ilce: "altindag", sube: "Kantarcı Han", istasyon: "Ulus", yuru: 3, getir: () => import("./ankara/altindag/ulus.ts"),
    haber: "Ulus metrosundan çıkınca Meclisleri geç, atın orada bekle. Samanpazarı'nda kalaycı çırak arıyor." },
  { id: "kecioren", on: "kec.", ad: "Keçiören", ilce: "kecioren", sube: "Burç Han", istasyon: "Belediye", yuru: 2, getir: () => import("./ankara/kecioren/kecioren.ts"),
    haber: "Yeni metronun Belediye çıkışında şelaleyi duyarsın. Kalaba Pazarı'nda fileler çift kat, yokuşta kulpu kopmasın." },
  { id: "yenimahalle", on: "yen.", ad: "Yenimahalle", ilce: "yenimahalle", sube: "Pergel Han", istasyon: "Yenimahalle", yuru: 2, getir: () => import("./ankara/yenimahalle/yenimahalle.ts"),
    haber: "Metrodan inince başını kaldır, Şentepe’ye çıkan kabinleri say. Ragıp Tüzün’de emekli memurların bahçesinde çay var." },
  { id: "mamak", on: "mam.", ad: "Mamak", ilce: "mamak", sube: "Avlu Han", istasyon: "Mamak", yuru: 2, getir: () => import("./ankara/mamak/mamak.ts"),
    haber: "Başkentray’dan Mamak’ta in. İstasyonun üstündeki yokuşta iki komşu bir koltuğu döndüremiyor." },
  { id: "etimesgut", on: "eti.", ad: "Etimesgut", ilce: "etimesgut", sube: "Pusula Han", istasyon: "Eryaman 1-2", yuru: 6, getir: () => import("./ankara/etimesgut/etimesgut.ts"),
    haber: "Göksu’ya Eryaman metrosundan, İstasyon Caddesi’ne Başkentray’dan çık. Etimesgut’ta tren geldi, valizin sahibi hâlâ çayda." },
  { id: "sincan", on: "sin.", ad: "Sincan", ilce: "sincan", sube: "Mola Han", istasyon: "Sincan", yuru: 4, getir: () => import("./ankara/sincan/sincan.ts"),
    haber: "OSB–Törekent’ten merkeze yol uzun. Lale Meydanı’na otobüsle gel, işçi servisleri dönmeden çarşıya geç." },
  { id: "golbasi", on: "gol.", ad: "Gölbaşı", ilce: "golbasi", sube: "Ada Han", getir: () => import("./ankara/golbasi/golbasi.ts"),
    haber: "Otobüsten inip göle doğru yürü. Mogan kıyısında olta atanlar, Eymir yolunda bisikletçiler, bahçede düğün var." },
  { id: "konak", on: "kon.", ad: "Konak", ilce: "konak", otogar: true, sube: "Bademli Han", istasyon: "Konak", yuru: 2, getir: () => import("./izmir/konak/konak.ts"),
    haber: "Otogar servisiyle Basmane’ye gel, Kemeraltı’nı geçince saat karşında. Kordon’da imbat çıktı. Gevreğin yarısını martıya ayır." },
  { id: "karsiyaka", on: "ksk.", ad: "Karşıyaka", ilce: "karsiyaka", sube: "Görkem Han", istasyon: "Karşıyaka İskele", yuru: 1, getir: () => import("./izmir/karsiyaka/karsiyaka.ts"),
    haber: "Vapurdan in, Çarşı tam karşında. Bostanlı’ya gideceksen tramvaya yetiş, gitar sesini duyunca in." },
  { id: "bornova", on: "bor.", ad: "Bornova", ilce: "bornova", sube: "Zambak Han", istasyon: "Bornova", yuru: 2, getir: () => import("./izmir/bornova/bornova.ts"),
    haber: "Bornova metrosunda in, öğrencileri izle. Küçükpark’ta masalar yan yana, fotokopicinin çırağı final haftasına yetişecek birini arıyor." },
  { id: "buca", on: "buc.", ad: "Buca", ilce: "buca", sube: "İncir Han", istasyon: "Şirinyer", yuru: 3, getir: () => import("./izmir/buca/buca.ts"),
    haber: "Şirinyer’de banliyöden in, Forbes’ta bir çay iç. Hasanağa’da paten sesi var, Tınaztepe yurdunda bir ranza boş." },
  { id: "bayrakli", on: "bay.", ad: "Bayraklı", ilce: "bayrakli", sube: "Duru Han", istasyon: "Bayraklı", yuru: 4, getir: () => import("./izmir/bayrakli/bayrakli.ts"),
    haber: "Bayraklı’da banliyöden in, Sevgi Yolu’ndan yukarı çık. Salhane’de camlar siliniyor, adliyede dosyanın biri kayıp." },
  { id: "balcova", on: "bal.", ad: "Balçova", ilce: "balcova", sube: "Kıyı Han", istasyon: "Balçova", yuru: 4, getir: () => import("./izmir/balcova/balcova.ts"),
    haber: "Balçova metrosundan çıkıp teleferiğe dön. Öğrenciler aşağıda tabldot, yukarıda mangal kuyruğunda." },
  { id: "karabaglar", on: "kbl.", ad: "Karabağlar", ilce: "karabaglar", sube: "Sırma Han", istasyon: "Üçyol", yuru: 5, getir: () => import("./izmir/karabaglar/karabaglar.ts"),
    haber: "Üçyol’da in, kamyonetin peşine takıl. Yeşillik’te koltuklar sokağa çıkmış. Bozyaka’da gece açık bir söğüşçü var." },
  { id: "gaziemir", on: "gaz.", ad: "Gaziemir", ilce: "gaziemir", sube: "Salkım Han", istasyon: "Gaziemir", yuru: 2, getir: () => import("./izmir/gaziemir/gaziemir.ts"),
    haber: "Gaziemir’de İZBAN’dan in. Çarşıda asker uğurluyorlar. Fuarın kurulmasına bir gece kalmış, tabelalar hâlâ matbaada." },
  { id: "eminonu", on: "emn.", ad: "Eminönü", ilce: "fatih", sube: "Kemerli İş Hanı", istasyon: "Eminönü", yuru: 2, getir: () => import("./istanbul/fatih/eminonu.ts"),
    haber: "Tramvaydan in, güvercinleri geç. Köprüde olta atacak bir omuzluk yer kalmış." },
  { id: "sultanahmet", on: "sul.", ad: "Sultanahmet", ilce: "fatih", sube: "Eşik Han", istasyon: "Sultanahmet", yuru: 2, getir: () => import("./istanbul/fatih/sultanahmet.ts"),
    haber: "T1’in zili çalmadan meydana çık. Sarnıçtan çıkınca bir halıcı yolu kâğıda çizer." },
  { id: "beyoglu", on: "byg.", ad: "Beyoğlu", ilce: "beyoglu", sube: "Vitray İş Hanı", istasyon: "Taksim", yuru: 1, getir: () => import("./istanbul/beyoglu/beyoglu.ts"),
    haber: "Taksim’de tramvayla yarışma. Galatasaray’da zaten aynı kırmızı vagonu yakalarsın." },
  { id: "galata", on: "gal.", ad: "Galata", ilce: "beyoglu", sube: "Sivri Han", istasyon: "Karaköy", yuru: 2, getir: () => import("./istanbul/beyoglu/galata.ts"),
    haber: "Karaköy’de in. Yokuş yukarı kulenin sırası, aşağıda bir vida için açılan kırk çekmece." },
  { id: "besiktas", on: "bes.", ad: "Beşiktaş", ilce: "besiktas", sube: "Basamak İş Hanı", getir: () => import("./istanbul/besiktas/besiktas.ts"),
    haber: "Vapurdan çık, kartalın altında buluşalım. Kahvaltıya sıra aldım, maçtan önce gelir." },
  { id: "ortakoy", on: "ort.", ad: "Ortaköy", ilce: "besiktas", sube: "Renk İş Hanı", getir: () => import("./istanbul/besiktas/ortakoy.ts"),
    haber: "Çırağan’dan yürüyüp meydana in. Takıcılar pazar sabahı dizilir, kumpircinin ateşi gece de sönmez." },
  { id: "bebek", on: "beb.", ad: "Bebek", ilce: "besiktas", sube: "Sarnıç İş Hanı", istasyon: "Aşiyan", yuru: 15, getir: () => import("./istanbul/besiktas/bebek.ts"),
    haber: "Vapurdan inince park solda. Sağda kahveyi denize karşı içiyorlar, sandalyelerin hepsi yola dönük." },
  { id: "uskudar", on: "usk.", ad: "Üsküdar", ilce: "uskudar", sube: "Yaren İş Hanı", istasyon: "Üsküdar", yuru: 2, getir: () => import("./istanbul/uskudar/uskudar.ts"),
    haber: "Marmaray çıkışında çeşmeyi bul. Kıyıdan Salacak’a yürü, Kız Kulesi’nin karşısında sana da bir minder ayırdık." },
  { id: "kuzguncuk", on: "kzg.", ad: "Kuzguncuk", ilce: "uskudar", sube: "İncir İş Hanı", getir: () => import("./istanbul/uskudar/kuzguncuk.ts"),
    haber: "Üsküdar’dan Paşalimanı’nı izle. İcadiye’de çekim varsa fısıltıyla geç, bostanın kura kâğıtları dağılmasın." },
  { id: "balat", on: "blt.", ad: "Balat", ilce: "fatih", sube: "Çıpa Han", istasyon: "Balat", yuru: 3, getir: () => import("./istanbul/fatih/balat.ts"),
    haber: "Balat’ta tramvaydan in, tellâlın sesine yürü. Yukarıdan bir mandal düşerse çamaşırı da bekle." },
  { id: "karagumruk", on: "kgm.", ad: "Karagümrük", ilce: "fatih", sube: "Bulut Han", istasyon: "Edirnekapı", yuru: 6, getir: () => import("./istanbul/fatih/karagumruk.ts"),
    haber: "Edirnekapı’dan stada doğru in. Sokağın başında kepenk inerken sonunda çorba kaynar." },
  { id: "adalar", on: "adl.", ad: "Büyükada", ilce: "adalar", sube: "Mercan Han", getir: () => import("./istanbul/adalar/adalar.ts"),
    haber: "Vapurdan inince saatin altında buluşuruz. Yazın kalabalıktan göremezsen kışın da oradayım." },
  { id: "sisli", on: "sis.", ad: "Şişli", ilce: "sisli", sube: "Şerit Han", istasyon: "Osmanbey", yuru: 3, getir: () => import("./istanbul/sisli/sisli.ts"),
    haber: "Osmanbey’de kumaşlar omuzda. Halaskargazi’den inen ilk top öğleden önce Nişantaşı’nda elbise oluyor." },
  { id: "mecidiyekoy", on: "mcd.", ad: "Mecidiyeköy", ilce: "sisli", sube: "Köşegen Han", istasyon: "Şişli–Mecidiyeköy", yuru: 2, getir: () => import("./istanbul/sisli/mecidiyekoy.ts"),
    haber: "Metrobüsün altgeçidinde ofis kartları sallanıyor. Öğleye otuz beş dakika veren iş yeri, yokuşu hesaptan düşmüş." },
  { id: "eyupsultan", on: "eyp.", ad: "Eyüpsultan", ilce: "eyupsultan", sube: "Tuğla Han", istasyon: "Eyüpsultan Teleferik", yuru: 3, getir: () => import("./istanbul/eyupsultan/eyupsultan.ts"),
    haber: "Haliç vapuru meydana bırakıyor. Teleferikten bakınca az önce yem attığın kuşları aşağıda sayarsın." },
  { id: "umraniye", on: "umr.", ad: "Ümraniye", ilce: "umraniye", sube: "Kovan Han", istasyon: "Ümraniye", yuru: 3, getir: () => import("./istanbul/umraniye/umraniye.ts"),
    haber: "Ümraniye’de metrodan çıkınca fırın kokusunu izle. Sabah servisini beklerken aynı bankta gece vardiyasıyla tanışırsın." },
  { id: "sariyer", on: "sar.", ad: "Sarıyer", ilce: "sariyer", sube: "Yokuş Han", istasyon: "Boğaziçi Üniversitesi", yuru: 2, getir: () => import("./istanbul/sariyer/sariyer.ts"),
    haber: "Hisarüstü’nde metrodan çık. Bir yanda kütüphane, bir yanda Güney Kapı. Hangisine gideceğini çimde oturanlara sorma." },
  { id: "gaziosmanpasa", on: "gop.", ad: "Gaziosmanpaşa", ilce: "gaziosmanpasa", sube: "Yokuş Han", istasyon: "Taşköprü", yuru: 14, getir: () => import("./istanbul/gaziosmanpasa/gaziosmanpasa.ts"),
    haber: "Taşköprü’den meydana çık. Alt katta paça kıvrılır, üst katta kira konuşulur." },
  { id: "beykoz", on: "byk.", ad: "Beykoz", ilce: "beykoz", sube: "İnci Han", getir: () => import("./istanbul/beykoz/beykoz.ts"),
    haber: "Kanlıca’da inince yoğurdu al, vapurun düdüğünü dinle. Köşkteki davetin öteki kapısı Göksu’ya açılıyor." },
  { id: "bakirkoy", on: "bkr.", ad: "Bakırköy", ilce: "bakirkoy", sube: "Peron Han", istasyon: "Özgürlük Meydanı", yuru: 2, getir: () => import("./istanbul/bakirkoy/bakirkoy.ts"),
    haber: "Özgürlük Meydanı’nda tren yolcusu tiyatro kuyruğuna karışır. Eski iskeleden tekne kalkmıyor, kıyıdan bisikletle dön." },
  { id: "atasehir", on: "ats.", ad: "Ataşehir", ilce: "atasehir", sube: "Tuğla Han", istasyon: "İçerenköy", yuru: 3, getir: () => import("./istanbul/atasehir/atasehir.ts"),
    haber: "İçerenköy’den yukarı bakınca önce vinçleri görürsün. Akşam servisleri dönünce çarşıdaki son masa boşalır." },
  { id: "emirgan", on: "emg.", ad: "Emirgan", ilce: "sariyer", sube: "Revak Han", getir: () => import("./istanbul/sariyer/emirgan.ts"),
    haber: "Vapurdan inince çay bahçesi, yukarıda üç köşk. Lale zamanı tepeden deniz görünür de korunun toprağı görünmez." },
  { id: "staremiasto", on: "stm.", ad: "Stare Miasto", ilce: "srodmiescie", sube: "Kiremit Han", istasyon: "Ratusz Arsenał", yuru: 12, getir: () => import("./varsova/srodmiescie/staremiasto.ts"),
    haber: "Ratusz Arsenał’dan sütuna yürü. Ressama oturmadan önce kâğıdın iki yüzünün de fiyatını sor." },
  { id: "praga", on: "prg.", ad: "Praga-Północ", ilce: "pragapolnoc", sube: "Kalay İş Hanı", istasyon: "Dworzec Wileński", yuru: 2, getir: () => import("./varsova/pragapolnoc/praga.ts"),
    haber: "Dworzec Wileński çıkışında kubbelere bak. Targowa’dan pazara in, Ząbkowska’da kapısı aralık avluları say." },
  { id: "wola", on: "wol.", ad: "Wola", ilce: "wola", sube: "Vardiya İş Hanı", istasyon: "Rondo Daszyńskiego", yuru: 1, getir: () => import("./varsova/wola/wola.ts"),
    haber: "M2’den çıkınca başını kaldır. Kuleler öğle güneşini karşı kaldırıma taşıyor. Akşam açık bir lokanta için eski bloklara sap." },
  { id: "zoliborz", on: "zol.", ad: "Żoliborz", ilce: "zoliborz", sube: "Çınarlı Han", istasyon: "Plac Wilsona", yuru: 1, getir: () => import("./varsova/zoliborz/zoliborz.ts"),
    haber: "Plac Wilsona’da in. Bir tarafta matineye son bilet, öbür tarafta köpeğiyle üçüncü turuna çıkan bir yazar var." },
  { id: "wilanow", on: "wil.", ad: "Wilanów", ilce: "wilanow", sube: "Söğüt İş Hanı", getir: () => import("./varsova/wilanow/wilanow.ts"),
    haber: "Tramvay yeni evlerin önünden geçer. Oś Królewska’da inip saraya doğru yürü. Gölün üstünde yaprak mı var, nilüfer mi, yakından bak." },
  // { id: "…", on: "….", ad: "…", ilce: "cankaya", getir: () => import("./ankara/cankaya/….ts") },
  { id: "srodmiescie", on: "srd.", ad: "Śródmieście", ilce: "srodmiescie", sube: "Bez Çanta İş Hanı", istasyon: "Centrum", yuru: 2, getir: () => import("./varsova/srodmiescie/srodmiescie.ts"),
    haber: "Centrum’dan çıkınca sarayın saatine bak. Chmielna’da akşam, dükkânlar kapanıp avlular açılınca başlıyor." },
  { id: "mokotow", on: "mok.", ad: "Mokotów", ilce: "mokotow", sube: "Yeşil Merdiven İş Hanı", istasyon: "Pole Mokotowskie", yuru: 1, getir: () => import("./varsova/mokotow/mokotow.ts"),
    haber: "Pole Mokotowskie’de çimden kalkıp SGH’ye yetişirsin. Domaniewska’da sekiz buçukta ofisin camını görür, dokuzda kapısına varırsın." },
];
export const semtAdi = (id: string): string => SEMTLER.find((s) => s.id === id)?.ad ?? id;
/** To a quarter, and in one: "Daramcık'a", "Feneryolu'nda". */
export const semte = (id: string): string => (kayitOf(id)?.nin ? dativeOf : dative)(semtAdi(id));
export const semtte = (id: string): string => (kayitOf(id)?.nin ? locativeOf : locative)(semtAdi(id));
export const kayitOf = (id: string): Kayit | undefined => SEMTLER.find((s) => s.id === id);

/** What has been fetched so far, whole. Daramcık is not among them: its people, cats and words stand where they always have. */
const gelen: Record<string, Semt> = {};
export const semtOf = (id: string): Semt | undefined => gelen[id];
/** The place behind a door that is called `mekan:<id>`, wherever it is. */
export const mekanBul = (id: string): Mekan | undefined => (id.startsWith("mekan:") ? gelen[semtinden(id.slice(6))]?.mekanlar?.find((q) => q.id === id.slice(6)) : undefined);
/** The one property of a quarter that is no flat (areas/mulk.ts): what the map and the prompt have to know of it. Daramcık's stands with the words that
 *  come later (world/money/ozel.ts); its door is here. */
export const OZEL_KAPI = { id: "dar.mulk", kisa: "kapalı hamam", x: 92.5, y: 9.5 };
export const ozelBul = (id: string): { id: string; kisa: string } | undefined =>
  id.startsWith("ozel:") ? (id.slice(5) === OZEL_KAPI.id ? OZEL_KAPI : gelen[semtinden(id.slice(5))]?.mulk) : undefined;
const ozelKapi = (q: { id: string; kisa: string; x: number; y: number }) => ({ id: `ozel:${q.id}`, label: `Kapıya bak · ${q.kisa}`, x: q.x, y: q.y });
/** What somebody who lives elsewhere tells about themselves, and says of their own days. */
export const BIOLAR: Record<string, [string, string, string]> = {};
export const OWNLAR: Record<string, string[]> = {};
/** The posts of other quarters, what comes up in them, and the stories told there, by the name of the post and of whoever tells. */
export const ISLER: Record<string, Post> = {};
export const ANLAR: Record<string, Moment[]> = {};
export const SOYLENTILER: Record<string, string[]> = {};
export const SOHBETLER: Record<string, string[][]> = {};
export const HIKAYELER: Record<string, Hikaye> = {};
/** Which quarter something with a name of its own (`kad.plak`) belongs to. */
export const semtinden = (name: string): string => SEMTLER.find((s) => s.on && name.startsWith(s.on))?.id ?? FIRST;

const ILK: Kapi[] = [{ tur: "iskele", ad: "Daramcık İskelesi", x: 25.5, y: 28.5 }, { tur: "durak", ad: "Kanal durağı", x: 42.5, y: 9.5 }, { tur: "otogar", ad: "Rüzgâr Turizm servisi", x: 118.6, y: 12.5 }, { tur: "yaya", ad: "Sahil yolu", x: 1.5, y: 25.5 }];
export const kapilarOf = (id: string): Kapi[] => (id === FIRST ? ILK : (gelen[id]?.kapilar ?? []));

/** Whether the rails join two quarters, today or on some later day; and the way between them as it is on a day. */
const raylar: Record<string, number | null> = {};
export function rayGunu(from: string, to: string): number | null {
  const a = kayitOf(from), b = kayitOf(to), il = a && ilceOf(a.ilce)?.il;
  if (!a?.istasyon || !b?.istasyon || !il || il !== ilceOf(b.ilce)?.il) return null;
  return (raylar[`${il}|${a.istasyon}|${b.istasyon}`] ??= ilkGun(il, a.istasyon, b.istasyon));
}
export const rayYolu = (from: string, to: string, gun: number): RayYolu | null => (rayGunu(from, to) === null ? null : rayla(ilceOf(kayitOf(from)!.ilce)!.il, kayitOf(from)!.istasyon!, kayitOf(to)!.istasyon!, gun));
/** Daramcık is a part of Kadıköy, and one tram runs through both (the owner's word, 28 December 2026): from any of its stops one can stay on it to the other. */
export const TRAMLA: Record<string, string> = { [FIRST]: "kadikoy", kadikoy: FIRST };
/** "Daramcık · Kadıköy, İstanbul"; and where a quarter is the middle of its district, "Kadıköy · İstanbul". */
export const tamAdi = (id: string): string => {
  const d = ilceOf(kayitOf(id)?.ilce ?? ""), il = d && ilOf(d.id)?.ad;
  return d ? `${semtAdi(id)} · ${d.ad === semtAdi(id) ? il : `${d.ad}, ${il}`}` : semtAdi(id);
};
/** Whether a way out leads anywhere: a coach goes to another city, to where the coaches stop there (the rest of that city is reached from it), a boat to where there is water, the rest within the city. */
export const gider = (from: string, k: Kapi, to: Kayit): boolean =>
  to.id !== from && (ilceOf(to.ilce)?.il !== ilceOf(kayitOf(from)?.ilce ?? "")?.il) === (k.tur === "otogar" || k.tur === "havalimani") &&
  // to another country one flies, and nothing else goes there
  yurtdisi(to.ilce, kayitOf(from)?.ilce ?? "") === (k.tur === "havalimani") && (k.tur !== "havalimani" || !!to.havalimani) &&
  (k.tur !== "otogar" || !!to.otogar) &&
  // one comes to an island by boat, and leaves the car on the shore
  (k.tur !== "durak" || !(ilceOf(to.ilce)?.ada || ilceOf(kayitOf(from)?.ilce ?? "")?.ada)) &&
  (k.tur !== "yaya" || to.ilce === kayitOf(from)?.ilce) &&
  (k.tur !== "metro" || rayGunu(from, to.id) !== null) &&
  (k.tur !== "metrobus" || !!mbYolu(from, to.id)) &&
  (k.tur !== "tramvay" || TRAMLA[from] === to.id) &&
  (k.tur !== "iskele" || (kapilarOf(to.id).length ? kapilarOf(to.id).some((q) => q.tur === "iskele") : !!ilceOf(to.ilce)?.kiyi));
/** The same for the way out that stands at a place. */
export const seferVar = (from: string, x: number, y: number): boolean => {
  const k = kapilarOf(from).find((q) => q.x === x && q.y === y);
  return !!k && SEMTLER.some((s) => gider(from, k, s));
};
const label = { iskele: "İskeleye in", durak: "Durakta bekle", metro: "Metroya in", metrobus: "Metrobüse çık", tramvay: "Tramvayı bekle", otogar: "Otogara gir", havalimani: "Havalimanı servisine bin", yaya: "Yürü" };
/** A rail entrance can be the stop of a tram even though it uses the same journey planner as a metro. */
export const kapiTuru = (k: Pick<Kapi, "tur" | "ad">): Kapi["tur"] => k.tur === "metro" && /· T\d/.test(k.ad) ? "tramvay" : k.tur;
const gates = (l: Kapi[]) => l.map((k) => ({
  id: "kapi", label: `${k.tur === "metro" && /· (F\d|Tünel)/.test(k.ad) ? "Fünikülere bin" : label[kapiTuru(k)]} · ${k.ad}`, x: k.x, y: k.y,
}));
let open = false;
/** Daramcık has had a pier and a stop all along; they lead somewhere as soon as there is somewhere else. */
function openUp(): void {
  if (!open) addServices(FIRST, [...gates(ILK), ozelKapi(OZEL_KAPI)]);
  open = true;
}
if (SEMTLER.length > 1) openUp();
/** The window that is lit all night, on the pavement near the pump: the nearest stretch as wide as its picture (render/ozel.ts) with no door and no other
 *  counter behind it, on the pump's own side of the street before the other. In Poland a shared fridge stands on its right. A quarter without cars says
 *  itself where it stands (a `bufe` among its services). */
export function bufesi(q: AreaMap, l: Service[], pl = false): Service[] {
  const pompa = l.find((s) => s.id === "benzin"), SOL = 2.9, SAG = pl ? 6.3 : 2.9;
  if (!pompa || l.some((s) => s.id === "bufe")) return [];
  const hucre = (x: number, y: number): number => Math.floor(y) * W + Math.floor(x),
    onunde = (x: number, y: number, ax: number, ay: number): boolean => Math.abs(ay - y) < 2.5 && ax - x > -SOL && ax - x < SAG,
    kapilar = q.buildings.flatMap((b) => [b.door?.out, b.res]).filter((d) => d !== undefined).map((d) => [d[0] + 0.5, d[1] + 0.5]),
    bos = (x: number, y: number): boolean => q.tiles[hucre(x, y)] !== T.SOLID && !q.blocked[hucre(x, y)] && !l.some((s) => onunde(x, y, s.x, s.y)) && !kapilar.some((d) => onunde(x, y, d[0], d[1])) &&
      !q.props.some((e) => e.y + 0.5 > y - 1.6 && e.y + 0.5 < y + 0.4 && onunde(x, y, e.x + 0.5, e.y + 0.5)),
    // rather between two houses than before one, and before a landmark only where there is nowhere else
    yapi = (x: number, y: number): number => q.buildings.reduce((t, b) => {
      const en = b.y1 <= y + 0.6 && b.y1 > y - 3 ? Math.min(b.x1, x + SAG - 0.4) - Math.max(b.x0, x - SOL + 0.4) : 0;
      return en > 0 ? t + en * 6 + (b.res || b.door ? 0 : 16) : t;
    }, 0);
  const yer = [9.5, 20.5].flatMap((y) => Array.from({ length: 2 * W - 12 }, (_, i) => ({ x: 3 + i / 2, y, d: Math.abs(3 + i / 2 - pompa.x) + (Math.abs(y - pompa.y) < 1 ? 0 : 12) + yapi(3 + i / 2, y) })))
    .sort((a, b) => a.d - b.d).find((e) => e.d >= 2 && bos(e.x, e.y));
  return yer ? [{ id: "bufe", label: "Gece büfesi · 24 saat", x: yer.x, y: yer.y }] : [];
}
/** Whoever may be courted outside Daramcık. */
export const BEKAR = new Set<string>();
/** The trades that work behind a closed door where the house is narrow, and at a counter where it has a room (world/oda.ts: dukkan), with whoever may keep it. */
const TEZGAHLI: Record<string, RegExp> = { berber: /berber|kuaför/, saglik: /hekim|doktor|hemşire|sağlık|fizyo/, eczane: /eczac/, terzi: /terzi/ };
/** Whoever worked out of sight in a house that has since been given a room stands at its counter by day; the others who work there go in by its door, wherever
 *  the map has put it. And a counter that is inside is not outside as well: one goes in. */
export function tezgahaGecir(s: Semt, harita: AreaMap): Semt {
  const icinde = (b: AreaMap["buildings"][number], x: number, y: number): boolean => x >= b.x0 && x < b.x1 && y >= b.y0 && y < b.y1;
  const yeni = new Map<string, Job>(), odalar = new Map<string, AreaMap["buildings"][number]>();
  for (const [t, kim] of Object.entries(TEZGAHLI)) {
    const q = harita.spots[`w.${t}`], b = q && harita.buildings.find((e) => e.venue && icinde(e, q.x, q.y));
    if (!b) continue;
    odalar.set(t, b);
    if (s.kisiler.some((n) => n.job?.spot === q.id)) continue;
    const usta = s.kisiler.filter((n) => n.job?.kind === "hidden" && n.job.place === b.id && kim.test(n.job.label) && n.job.start < n.job.end).sort((a, c) => c.job!.end - c.job!.start - (a.job!.end - a.job!.start))[0];
    if (usta) yeni.set(usta.id, { kind: "vendor", label: usta.job!.label, spot: q.id, start: usta.job!.start, end: usta.job!.end, days: usta.job!.days });
  }
  const kisiler = s.kisiler.map((n) => {
    if (yeni.has(n.id)) return { ...n, job: yeni.get(n.id)! };
    const b = n.job?.kind === "hidden" ? harita.buildings.find((e) => e.id === n.job!.place && e.venue && e.door) : undefined;
    return b && icinde(b, n.job!.door![0], n.job!.door![1]) ? { ...n, job: { ...n.job!, door: b.door!.out } } : n;
  });
  const disarida = (v: Service): boolean => {
    const b = odalar.get(v.id);
    return !!b && !icinde(b, v.x, v.y) && Math.max(b.x0 - v.x, 0, v.x - b.x1) + Math.max(b.y0 - v.y, 0, v.y - b.y1) < 1.6 && harita.services.some((o) => o.id === v.id && icinde(b, o.x, o.y));
  };
  harita.services = harita.services.filter((v) => !disarida(v));
  return { ...s, kisiler };
}
/** Take a quarter in: from here on one can go there. */
export function ekle(id: string, yazili: Semt): void {
  openUp();
  const harita = mapOf(yazili.plan), s = tezgahaGecir(yazili, harita);
  gelen[id] = s;
  Object.assign(BIOLAR, s.bio);
  Object.assign(OWNLAR, s.own);
  for (const { anlar, ...q } of s.isler ?? []) {
    ISLER[q.id] = { ...q, semt: id, place: `${id}/${q.id.slice(s.on.length)}` };
    ANLAR[q.id] = anlar;
  }
  if (s.soylenti) SOYLENTILER[id] = s.soylenti;
  if (s.sohbet) SOHBETLER[id] = s.sohbet;
  for (const h of s.hikayeler ?? []) HIKAYELER[h.kim] = h;
  for (const k of s.kadinlar) (WOMEN as Set<string>).add(k);
  for (const k of s.bekar ?? []) BEKAR.add(k);
  know(id, harita);
  // a paper on the door of the cheapest house: rooms to let
  const ev = s.plan.buildings.find((b) => b.id === s.plan.homes[0])?.res;
  const mekanlar = (s.mekanlar ?? []).map((q) => ({ id: `mekan:${q.id}`, label: `${KAPIDA[q.tur]} · ${q.ad}`, x: q.x, y: q.y }));
  // the office for foreigners, where a quarter abroad has the house for it (sim/street/daire.ts)
  // and the school of economics, where the quarter has that (sim/work/sgh.ts)
  const binada = ulkeOf(kayitOf(id)?.ilce ?? "") === "tr" ? [] : ([["daire", "Yabancılar Dairesi"], ["sgh", "SGH"]] as const).flatMap(([k, label]) => {
    const b = s.plan.buildings.find((q) => q.id === s.on + k), d = b?.door?.out ?? b?.res;
    return d ? [{ id: k, label, x: d[0] + 0.5, y: d[1] + 0.5 }] : [];
  });
  const kapida: Service[] = [...gates(s.kapilar), ...binada, ...mekanlar, ...(s.mulk ? [ozelKapi(s.mulk)] : []), ...(ev && !s.plan.services.some((v) => v.id === "emlak") ? [{ id: "emlak", label: "Camdaki ilanı oku", x: ev[0] + 0.5, y: ev[1] + 0.5 }] : [])];
  addServices(id, [...kapida, ...bufesi(harita, [...harita.services, ...kapida], ulkeOf(kayitOf(id)?.ilce ?? "") === "pl")]);
}
const yolda: Record<string, Promise<void>> = {};
/** Fetch it, once; whoever asks again while it is on its way waits for the same one, and a road that was closed is tried again. */
export function semtiGetir(id: string): Promise<void> {
  if (isKnown(id)) return Promise.resolve();
  const from = kayitOf(id)?.getir;
  if (!from) return Promise.reject(new Error("Böyle bir semt yok."));
  return (yolda[id] ??= from().then(
    (m) => ekle(id, m.semt),
    (err: unknown) => {
      delete yolda[id];
      throw err;
    },
  ));
}
