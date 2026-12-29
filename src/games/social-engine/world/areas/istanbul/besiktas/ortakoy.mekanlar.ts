import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "ort.koz", tur: "lezzet", ad: "Köz Patates", x: 47.5, y: 9.5, yer: "ort.mulk", saat: [hm(11), hm(1)],
    karsila: ["“Say, ben koyayım.” Yusuf kaşığı tezgâhta bekletiyor.", "Kapak elinde kaldı. Kumpirin iki yanı yan yana gelmiyor."],
    isler: [
      { id: "kasar", ad: "Kaşarı sıcakken karıştır", dk: 20, tl: 9, etki: "t28 m4",
        olur: ["İlk çatalda uzayan peynir atkına kadar geldi.", "Kaşığı dibe vurunca bir parça tereyağı daha buldun."] },
      { id: "ortak", ad: "Gaye’yle ikiye böl", dk: 25, biri: "ort.gaye", etki: "m3 b4",
        olur: ["Senin tarafta turşu, onun tarafta mısır. Ortadaki zeytin sınırı çizdi.", "Gaye bir çatal getirdi. İkinciyi isteyene kadar seninki soğudu."] },
    ],
  },
  {
    id: "ort.pazar", tur: "pazar", ad: "Pazarın takı sırası", x: 46.5, y: 16.5, yer: "taki", saat: [hm(9), hm(19)], gunler: 64,
    karsila: ["Suna mor bir kadifeyi açtı. Bütün küpeler ışığı yakaladı.", "“Şu teki mi? Eşini geçen hafta bir martı götürdü.”"],
    isler: [
      { id: "klips", ad: "Suna’yla telden klips kıvır", dk: 25, biri: "ort.suna", zar: ["zihin",4], etki: "b4 zi1", olmazEtki: "m-1",
        olur: ["Teli içeri büktün. Suna parmağına geçirip ucunu yokladı, takılmadı.", "Klipsi bir kolyenin ucuna taktınız. İlk müşteri boynunda götürdü."],
        olmaz: ["Tel bir tur fazla döndü. “Buna da yüzük deriz.”"] },
      { id: "ayna", ad: "Cep aynasını tut", dk: 15, etki: "m3",
        olur: ["Kadın kendi kulağını görebilmek için seni yarım tur çevirdi.", "Küpeyi beğendi. Arkadaki adam da aynada kendini."] },
    ],
  },
  {
    id: "ort.davet", tur: "dugun", ad: "Yalıda düğün", x: 72.5, y: 20.5, yer: "ort.esma", saat: [hm(16), hm(1)],
    karsila: ["Tuğla duvarın içinden bir cam duvar daha çıktı. İkisinin arasında kadınlar fotoğraf çektiriyor.", "Masalarda küçük kâğıt kayıklar var. Her yelkende bir isim."],
    isler: [
      { id: "kurdele", ad: "Oya’yla kurdeleleri düzelt", dk: 20, biri: "ort.oya", etki: "b3 m3",
        olur: ["En sonuncusunu deniz tarafına bağladınız. Rüzgâr hepsine aynı anda dokundu.", "Oya fazla kurdeleyi bileğine bağladı. “Çıkışta çözersin.”"] },
      { id: "ses", ad: "Toplu fotoğrafı toparla", dk: 15, zar: ["karizma",4], etki: "m5 ka1", olmazEtki: "m-1",
        olur: ["“Vapur geçiyor!” dedin, bütün masa aynı yöne döndü.", "Bir sandalye çekip en arkaya çıktın. İlk karede herkes gülmüş."],
        olmaz: ["Fotoğrafta bir tek senin ağzın açık çıktı."] },
    ],
  },
  {
    id: "ort.fosfor", tur: "kulup", ad: "Fosfor", x: 96.5, y: 20.5, yer: "ort.kulup", saat: [hm(21), hm(4)], gunler: 124,
    karsila: ["“Montu alırım. Sabah fikrini değiştirirsen de fişi isterim.”", "Aynadaki merdiven bir kat daha iniyor sandın. Pist ayağının altında."],
    isler: [
      { id: "dans", ad: "Köprü yanınca piste çık", dk: 35, tl: 18, enerji: 4, etki: "m6",
        olur: ["Kırmızı ışık camda çoğaldı. Karşındaki bir an adımlarını tuttu.", "Müzik sustu. Ayakların bir ölçü daha devam etti."] },
      { id: "fis", ad: "Arzu’yla fişleri eşle", dk: 15, biri: "ort.arzu", etki: "m3 b4",
        olur: ["Biri iki mont bırakmış. Astarın içinden öbür numara çıktı.", "Arzu fişi çevirdi. “Doksan dokuz olmaz, bizde seksen askı var.”"] },
    ],
  },
  {
    id: "ort.kopuk", tur: "bar", ad: "Köpük", x: 102.5, y: 20.5, yer: "ort.bar", saat: [hm(18), hm(3)],
    karsila: ["Boş şişelerden avizenin gölgesi duvarda dönüyor.", "Nil tebeşiri uzattı. Sıradaki şarkının yerinde üç nokta var."],
    isler: [
      { id: "istek", ad: "Nil’e bir istek yaz", dk: 20, biri: "ort.nil", etki: "b3 m4",
        olur: ["Yazını sökemedi, melodiyi mırıldanınca daha ilk ölçüde tanıdı.", "Nil kâğıdı cebine koydu. “Son masaya bunu saklarım.”"] },
      { id: "cam", ad: "Sade soda al, cama geç", dk: 25, tl: 5, etki: "m4",
        olur: ["Bardağın dibinden köprünün bütün lambalarını bir arada gördün.", "Cama vuran damlaları sayarken son otobüs geçti."] },
    ],
  },
  {
    id: "ort.tur", tur: "vapurturu", ad: "Köprü altı turu", x: 46.5, y: 27.5, yer: "iskele", saat: [hm(9), hm(21)],
    karsila: ["Halattaki su ayakkabının ucuna sıçradı. Fikri “ilk sıra böyle” dedi.", "Kıyıdan birisi el salladı. Teknede üç kişi karşılık verdi."],
    isler: [
      { id: "ayak", ad: "Köprünün altından geç", dk: 45, tl: 10, acik: true, etki: "m5",
        olur: ["Motor sesi önce ikiye katlandı. Sonra göğün ortasında ince bir çizgi kaldı.", "Tam güverte karardığında kafanı kaldırdın. Üstünden bir otobüs geçti."] },
      { id: "yaka", ad: "Fikri’ye karşı kıyıyı sor", dk: 20, biri: "ort.fikri", etki: "b4 m3",
        olur: ["Fikri çay kaşığını kaldırdı. “Şu beyazlığın arkası Beylerbeyi.”", "Fikri bir yalıyı tarif edene kadar akıntı size ikincisini getirdi."] },
    ],
  },
  {
    id: "ort.misina", tur: "balik", ad: "Akıntıda olta", x: 77.5, y: 26.5, yer: "olta", saat: [hm(5), hm(23)],
    karsila: ["Misina suya dik girip hemen sağa kırıldı.", "Kovaların hepsi boş. Oltaların hepsi hâlâ suda."],
    isler: [
      { id: "yem", ad: "Köpük çizgisini izle", dk: 30, zar: ["zihin",5], acik: true, etki: "m5 zi1", olmazEtki: "m-1",
        olur: ["İki akıntının arasını buldun. İlk vuruşu yanında bekleyen de hissetti.", "Köpüğün bittiği yere attın. Kova ilk defa ses verdi."],
        olmaz: ["İğne bıraktığın yerden iki olta ötede göründü."] },
      { id: "otur", ad: "Kovayı ters çevirip otur", dk: 20, etki: "m3",
        olur: ["Bir amca yanına ilişti. “Ben de tutmaya diye çıkmıştım.”", "Denizi seyrederken bir yandan da paslanan sapı yağladın."] },
    ],
  },
  {
    id: "ort.park", tur: "koru", ad: "Kuruçeşme Parkı", x: 111.5, y: 18.5, yer: "cinar", saat: [hm(6), hm(22)],
    karsila: ["Çimenin üstünde bir demliğin altına mermer koymuşlar.", "Gölge kıyıdan çekilince herkes bir karış geri kaydı."],
    isler: [
      { id: "sabah", ad: "Salim’le bankı kurula", dk: 25, biri: "ort.salim", etki: "b4 m3",
        olur: ["Bir uçtan öbürüne geçene kadar ilk kuruyan yere iki kişi oturdu.", "Salim cebinden eski bir bez çıkardı. “En iyi gömleğimdi.”"] },
      { id: "serin", ad: "Çınarın gölgesine uzan", dk: 25, acik: true, etki: "m5",
        olur: ["Çimenin üstünden bakınca koca gemi sessiz bir bina gibi geçti.", "Yaprakların arasındaki küçük gök parçasına bir martı sığdı."] },
    ],
  },
  {
    id: "ort.cesme", tur: "manzara", ad: "Çeşmenin önü", x: 52.5, y: 18.5, yer: "cesme", saat: [hm(7), hm(23)],
    karsila: ["Taşın üstünde bir makine çantası. Herkes kubbeyle köprüyü bir araya sığdırmaya çalışıyor.", "Fotoğrafı çeken bir adım geri gidince bir başkası öne çıktı."],
    isler: [
      { id: "kare", ad: "Kubbeyle köprüyü kadraja al", dk: 15, acik: true, etki: "m4",
        olur: ["Dizini kırınca iki minarenin arasına bir vapur girdi.", "Dönüp ekrana baktın. Köprü hizasından bir martı geçmiş."] },
      { id: "dinle", ad: "Emir’e nakaratta katıl", dk: 15, biri: "ort.emir", etki: "m3 b3",
        olur: ["Çeşmenin arkasında duranlar da sizinle aynı hecede sustu.", "Emir eliyle işaret verdi. Son sözü sadece sen söyledin."] },
    ],
  },
];
