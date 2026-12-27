import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "mcd.paydos", tur: "lezzet", ad: "Öğlen’de ayakta servis", x: 71.5, y: 9.5, yer: "mcd.mulk", saat: [hm(7), hm(20)],
    karsila: ["Bir kişi kalkınca iki kişi masaya yanaştı. Güler tepsileri havadan geçiriyor.", "Tezgâhın üstünde küçük bir saat var. Duvar saatiyle arasında bir çorba fark var."],
    isler: [
      { id: "tabak", ad: "Günün tabağını seç", dk: 20, tl: 9, etki: "m3 t21",
        olur: ["Güler pilavın ortasını açtı. Fasulyeyi döküp tepsiyi eline tutuşturdu.", "Tam büroya dönecekken sıcak ekmek geldi. Bir dakika daha kaldın."] },
      { id: "say", ad: "Güler’e masa say", dk: 15, biri: "mcd.guler", etki: "m4 b3",
        olur: ["İki masayı birleştirdiniz. Altı kişilik muhasebe tek seferde yemeğini yedi.", "Üç boş, bir dolu. Sonrakileri üst kata gönderince kuyruk nefes aldı."] },
    ],
  },
  {
    id: "mcd.prova", tur: "sahne", ad: "Geç Saat Sahnesi", x: 45.5, y: 9.5, yer: "mcd.sahne", saat: [hm(15), hm(23)],
    karsila: ["Kulis o kadar dar ki ceketini asan sahneye çıkmış oluyor.", "İçeriden bir “Alo” duyuldu. Seyirci cebine davrandı."],
    isler: [
      { id: "isci", ad: "Asu’ya telefon sesi yap", dk: 30, biri: "mcd.asu", etki: "m5 b3",
        olur: ["İlk zilde açmadı. Üçüncüde “Mesaim bitti” deyince salon güldü.", "Asu son zilin ardından repliği unuttu. İşe döner gibi elini cebine attı."] },
      { id: "bilet", ad: "Mesai çıkışı oyuna kal", dk: 75, tl: 14, saat: [hm(19), hm(23)], etki: "m7",
        olur: ["Sahnedeki tek dekor bir bölme duvarı. İkinci perdede o da izne çıktı.", "Finalde projektör sana dönünce kucağındaki çantayı da alkışladılar."] },
    ],
  },
  {
    id: "mcd.han", tur: "atolye", ad: "Kat Han’da tabela atölyesi", x: 37.5, y: 9.5, yer: "mcd.han", saat: [hm(9), hm(19)],
    karsila: ["Tabelacı yeni kiracıyı yazarken eskisinin izi hâlâ alttan görünüyor.", "“Dördüncü kat arka.” Kapıda boş bir ok var."],
    isler: [
      { id: "yon", ad: "Kat planını eşle", dk: 25, zar: ["zihin",4], etki: "m4 zi1", olmazEtki: "m-1",
        olur: ["İki koridorun aynı merdivene açıldığını fark ettin. Son tabelayı girişe astınız.", "Yanlış dönen üç müşteriyi izledin. Okun yeri belli oldu."],
        olmaz: ["Kurye paketle başladığı yere döndü. Okları yeniden dizdiniz."] },
      { id: "folyo", ad: "Harfleri ayır", dk: 20, etki: "m3",
        olur: ["Yazıya başlamadan iki nokta ayırdın. Son harf için ikisi de gerekti.", "Eldiveninin başparmağında bir virgül eve geldi."] },
    ],
  },
  {
    id: "mcd.yol", tur: "gazoz", ad: "Taç’ta kısa mola", x: 4.5, y: 20.5, yer: "mcd.gazoz", saat: [hm(7), hm(23)],
    karsila: ["Dolabın motoru susunca ilk defa karşıdakini duydun.", "Vitrindeki saat yanlış, gazozlar soğuk."],
    isler: [
      { id: "kapak", ad: "Soğuk bir gazoz aç", dk: 15, tl: 2, etki: "m4",
        olur: ["İçmeden önce şişeyi alnına dayadın. Camda yuvarlak bir iz kaldı.", "Güneşin altında beklemiş ellerin önce üşüdü, sonra kendine geldi."] },
      { id: "tan", ad: "Tan’la dönüş yolunu konuş", dk: 15, biri: "mcd.tan", etki: "m3 b4",
        olur: ["Tan ara sokakları peçeteye çizdi. En kısa yol için bir de simitçi tarifi verdi.", "“Alt kat, iki sola, bir sağa.” Tan bunu gözünü bile açmadan söylüyor."] },
    ],
  },
  {
    id: "mcd.aksam", tur: "bar", ad: "Giriş’te mesai sonu", x: 10.5, y: 20.5, yer: "mcd.bar", saat: [hm(17), hm(2)],
    karsila: ["Herkes yaka kartını masaya bırakmış. Çıkarken hangi adın kimde kalacağı belli değil.", "Kapının dışından beş dakika diyen adam yarım saattir aynı masada."],
    isler: [
      { id: "soguk", ad: "Limonata al", dk: 25, tl: 5, etki: "m4",
        olur: ["Buzları tek tek ayırdın. Cama vuran güneş karşı binaya geçti.", "Bardağın yanında tuzlu çubuk geldi. Açlığını ilk o zaman hatırladın."] },
      { id: "tek", ad: "Bir kadeh iste", dk: 25, tl: 12, etki: "a1 m3",
        olur: ["Tabureyi cama çektin. Son personel servisinin arka ışığı kayboldu.", "Kasadaki fişi mesai çizelgesi zannettin. İlk kez kendi imzana güldün."] },
    ],
  },
  {
    id: "mcd.perde", tur: "sinema", ad: "Ufuk’ta kaçan seans", x: 16.5, y: 20.5, yer: "mcd.sinema", saat: [hm(11), hm(24)],
    karsila: ["Gişeci geç kaldığını saatine bakmadan bildi.", "Fragmanlar başladı. Salondan iki ayrı telefon ışığı söndü."],
    isler: [
      { id: "son", ad: "Kalan bileti al", dk: 95, tl: 11, etki: "m6",
        olur: ["En öndeki koltukta başını çevirerek üç ayrı manzara seyrettin.", "Filmde tek bir telefon çalmadı. Çıkarken ilk bunu söyledin."] },
      { id: "lobi", ad: "Afişleri dolaş", dk: 20, etki: "m3",
        olur: ["Bir komedi filminin afişinde her gün indiğin durak var.", "Afişin köşesinde kendi şirket pikniğinden bir yüz gördüğünü sandın."] },
    ],
  },
  {
    id: "mcd.spor", tur: "spor", ad: "Tura’nın soyunma dolapları", x: 114.5, y: 20.5, yer: "mcd.spor", saat: [hm(7), hm(23)],
    karsila: ["Bir dolabın kapısında dünden kalma dört kravat asılı.", "Koşu bandının karşısında akan trafik de bir yerde duruyor."],
    isler: [
      { id: "kos", ad: "Bir tur daha koş", dk: 25, enerji: 4, zar: ["beden",4], etki: "m4 be1", olmazEtki: "m-1",
        olur: ["Camın öbür yanındaki araçla aynı hizada bitirdin. O hâlâ ilk ışıkta.", "İlk dakikalarda soluk soluğaydın. Sonunda adımların birbirine uydu."],
        olmaz: ["Hızını fazla açtın. Son dakikaları yürüyerek tamamladın."] },
      { id: "mola", ad: "Bankta dinlen", dk: 15, etki: "m3 e2",
        olur: ["Sırtını duvara verdin. İlk kez biri senden dosya istemeden yanına oturdu.", "Öğle arasında kuruyan gömleğini ters çevirip çantana koydun."] },
    ],
  },
  {
    id: "mcd.kapi", tur: "dernek", ad: "Vardiya odası", x: 81.5, y: 9.5, yer: "mcd.ofis", saat: [hm(8), hm(22)],
    karsila: ["Bir koltuk, dört termos, bir de eski ilanın üstüne yazılmış uyandırma saati.", "Dışarıdaki yirmi farklı sesin burada sadece uğultusu var."],
    isler: [
      { id: "sus", ad: "Sessiz mola ver", dk: 15, etki: "e5 m3",
        olur: ["İlk üç dakikayı telefonun çalmadığını anlamakla geçirdin.", "Saati kurdun. Zilden iki saniye önce kendiliğinden uyandın."] },
      { id: "not", ad: "Selen’e devir notu bırak", dk: 15, biri: "mcd.selen", etki: "b3 m3",
        olur: ["Selen kâğıdı çevirip arkasına yarınki molanı yazdı.", "“Bunu yarına saklayalım.” İlk defa bir istek sıraya girmedi."] },
    ],
  },
  {
    id: "mcd.sokak", tur: "pazar", ad: "Viyadük altı pilavı", x: 71.5, y: 19.5, yer: "tezgah", saat: [hm(11), hm(16)],
    karsila: ["Tezgâhın önünde iki ayrı kuyruk var. Birinin acelesi daha fazla.", "Kapak her açıldığında buhar yüzünden durak görünmez oluyor."],
    isler: [
      { id: "noh", ad: "Nohutlu al", dk: 15, tl: 5, etki: "t15 m3",
        olur: ["Bir kaşıkta pilav, öbüründe nohut. İki duraklık açlığın geçti.", "Tabağın kenarına bırakılan tek biberden iki arkadaş pay çıkardınız."] },
      { id: "bekle", ad: "Son kepçeyi bekle", dk: 15, etki: "m3",
        olur: ["Tencerenin dibinden çıkan kızarmış pirinçlerin hepsi senin payına düştü.", "Son müşteriyle paylaştınız. İkinize de birer küçük tabak çıktı."] },
    ],
  },
];
