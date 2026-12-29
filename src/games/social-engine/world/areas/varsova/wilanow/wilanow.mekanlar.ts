import { hm } from "../../../../core/time.ts";
import { SIX } from "../../../kisi.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "wil.portre", tur: "muze", ad: "Pałac w Wilanowie", x: 87.5, y: 20.5, yer: "wil.saray", saat: [hm(10), hm(17)], gunler: 125,
    karsila: ["Avludan sarayın içine geçtin. Birbiri ardına açılan kapılardan son salonun penceresi seçiliyor.", "Galeride insanlar ağır ağır ilerliyor. Bir tablonun önünde durup duvardaki küçük yazıyı okudun."],
    isler: [
      { id: "galeri", ad: "Ilona’yla portrelere bak", dk: 25, biri: "wil.ilona", etki: "m4 b3",
        olur: ["Ilona bir tablodaki inci düğmeleri gösterdi. Yaklaştıkça her birinin üzerinde küçücük bir ışık noktası belirdi.", "Pencereden uzaklaşınca camdaki yansıma kayboldu. Ilona’nın gösterdiği açık kitap şimdi seçiliyor."] },
      { id: "tavan", ad: "Salonların tavanlarını incele", dk: 20, etki: "m3",
        olur: ["Bir odada kapıya kadar gidip arkana döndün. Başını kaldırınca resmin bütünü ilk kez göründü.", "Boyanın bittiği yerle kabartmanın başladığı yeri bulmak için iki kere yer değiştirdin."] },
    ],
  },
  {
    id: "wil.kase", tur: "lezzet", ad: "Kır Sofrası", x: 46.5, y: 9.5, yer: "wil.lokanta", saat: [hm(9), hm(17)], gunler: SIX,
    karsila: ["İki masanın arasına bir bebek arabası sığsın diye sandalyeleri yan yana çevirmişler. Pani Wioletta ocağın başında.", "Kasanın önünde bir adam pancar çorbasını bekliyor. Fincan mı kâse mi derken arkasındaki sıra ikiye ayrıldı."],
    isler: [
      { id: "corba", ad: "Fincanda pancar çorbası al", dk: 15, tl: 5, etki: "m3 t9",
        olur: ["Bir yudumda elmanın ekşisini tanıdın. Masadaki küçük tuzlu çöreğin yarısını çorbaya batırdın.", "Fincanın kulpunu iki parmağınla tuttun. Son damla beyaz tabakta koyu kırmızı bir halka bıraktı."] },
      { id: "tepsi", ad: "Maja’yla servis sırası kur", dk: 15, biri: "wil.maja", zar: ["zihin", 3], etki: "b4 m2", olmazEtki: "b1",
        olur: ["Sıcak tabakları kasaya yakın dizdin. Maja komposto bardaklarını karşı uca geçirdi. Artık kimse ters yürümüyor.", "Kaşıklar kasanın yanına gelince tepsiler düz ilerledi. Maja ilk molada senin masanı buldu."],
        olmaz: ["Bardaklara uzananlar çatal isteyenlerin yolunu kapadı. Maja bir kez daha deneyelim dedi."] },
    ],
  },
  {
    id: "wil.sele", tur: "bisiklet", ad: "İki Pedal", x: 16.5, y: 9.5, yer: "wil.bisiklet", saat: [hm(9), hm(17)], gunler: SIX,
    karsila: ["Tezgâh boyunca her boyda zil. Dışarıda kaskını takmış biri hangisini seçeceğini dinliyor.", "Ters çevrilmiş bisikletin tekerleği bir süre daha döndü. Minh çalışırken ellerini sarı bezine sildi."],
    isler: [
      { id: "zil", ad: "Minh’le zil dene", dk: 15, biri: "wil.minh", etki: "b3 m2",
        olur: ["İki küçük zil birbirine çok yakın ses verdi. Minh gözünü kapattı, büyük olanı ilk çalışta ayırdı.", "Pirinç zili seçtin. Minh bir tur atıp kapının önünden geçerken zili çaldı."] },
      { id: "yol", ad: "Sergiusz’a geniş yolu sor", dk: 10, biri: "wil.sergiusz", etki: "b2 m2",
        olur: ["Kâğıdı açtı, Miasteczko’da bisiklet yoluna bağlanan sokakları işaretledi.", "Sergiusz haritanın köşesine bir bisiklet çizdi. Birbirine benzeyen bloklar arasında dönüş yerini o resimden buldun."] },
    ],
  },
  {
    id: "wil.cizgi", tur: "spor", ad: "Düz Çizgi", x: 33.5, y: 9.5, yer: "wil.spor", saat: [hm(7), hm(22)],
    karsila: ["Yedekler potanın altına dizilmiş. Ayakkabıların gıcırtısından topun kimin elinde olduğunu anlayabiliyorsun.", "Soyunma odasından çıkanlar masadaki çizelgeye isimlerini bırakıyor. Son satır iki kişilik."],
    isler: [
      { id: "pas", ad: "Luiza’yla hızlı pas çalış", dk: 25, enerji: 6, saat: [hm(12), hm(21)], biri: "wil.luiza", zar: ["beden", 4], etki: "m4 b4", olmazEtki: "b1",
        olur: ["Luiza omzuyla sağı gösterirken sola koştu. Topu önüne tam vaktinde bıraktın.", "İki kısa pastan sonra şaşırtmacayı gördün. Luiza ilk beşteki boş satırı işaret etti."],
        olmaz: ["Gözün potada kaldı. Luiza topu kenara yuvarlayıp adımları bir de yavaş gösterdi."] },
      { id: "bagcik", ad: "Çift bağcık dene", dk: 10, etki: "m2",
        olur: ["Aynı ayakkabıya iki ayrı renk bağcık taktın. Arkadaşını bekleyen bir oyuncu seninkileri görünce kendine de istedi.", "Uzun olan bağı bileğine bir kez doladın. İlk kez ayakkabının ucunu çiğnemeden çizgiye kadar koştun."] },
    ],
  },
  {
    id: "wil.mola", tur: "gazoz", ad: "Göl Molası", x: 89.5, y: 9.5, yer: "wil.kahve", saat: [hm(7), hm(23)],
    karsila: ["Masanın bir yanında dört açık defter, öbür yanında tek dilim elmalı kek. Kimin alacağını bekliyorlar.", "Kafenin camına birisi ördek resmi yapıştırmış. Rüzgârla oynadıkça arkasındaki su kuşu da başını çeviriyor."],
    isler: [
      { id: "kek", ad: "Sıcak szarlotka söyle", dk: 20, tl: 6, etki: "m4 t8",
        olur: ["Elmanın ekşi dilimleri çatala önce geldi. Tabaktaki tarçınlı kırıntıları da kaşığınla topladın.", "Pastanın kenarı hafifçe kızarmış. Masadan kalkmadan önce hangi elmayı kullandıklarını sordun."] },
      { id: "ders", ad: "Cemre’yle kelime çalış", dk: 20, saat: [hm(9), hm(22)], biri: "wil.cemre", etki: "m3 b4",
        olur: ["Gölden başlayıp fincana kadar gördüğünüz her şeyin iki dilde adını yazdınız. Kaşıkta ikiniz de durdunuz.", "Cemre menüyü kapattı. Kahveyle beraber söylediğiniz tatlının adını hatırlamak için peçeteye bir elma çizdin."] },
    ],
  },
  {
    id: "wil.kubbe", tur: "ziyaret", ad: "Świątynia Opatrzności Bożej", x: 36.5, y: 20.5, yer: "wil.swiatynia", saat: [hm(9), hm(17)],
    karsila: ["Geniş girişte bir adım yavaşladın. İçeride kubbenin altına doğru birkaç kişi sessizce ilerliyor.", "Kapıdan geçerken telefonunu sessize aldın. Boş sıraların gerisinde durdun."],
    isler: [
      { id: "sira", ad: "Arka sırada biraz otur", dk: 20, etki: "v3",
        olur: ["Ellerini dizinde birleştirip sessizce bekledin. Dışarıdaki adımlar kapı kapanınca duyulmaz oldu.", "Sıralara düşen aydınlığın yavaşça yer değiştirmesini izledin. Yanında oturana yol verip biraz daha kaldın."] },
      { id: "isik", ad: "Kubbenin altındaki ışığa bak", dk: 15, etki: "v2",
        olur: ["Başını kaldırdın. Yukarıdaki pencerelerden içeri düşen ışık geniş duvarlarda inceliyordu.", "Kapıya dönerken bir kez daha durdun. Yukarıdan gelen aydınlık zemine kadar ulaşıyordu."] },
    ],
  },
  {
    id: "wil.sazlik", tur: "manzara", ad: "Jezioro Wilanowskie", x: 112.5, y: 19.5, yer: "gol", saat: [hm(8), hm(20)],
    karsila: ["Ağaçların arası açılınca göl birden uzadı. Karşı kıyıdaki dallar suya kadar iniyor.", "Göl tarafına yürüdükçe sarayın önünden gelen sesler azaldı. Sazların arasından bir su kuşu çıktı."],
    isler: [
      { id: "kare", ad: "Julianna’yla kadraj seç", dk: 20, biri: "wil.julianna", etki: "b3 m3",
        olur: ["İki ağacı kadrajın kenarına yerleştirdin. Julianna cebinden geçen yılın baskısını çıkarıp yanına tuttu.", "Julianna gölgelerinize yer bırakmanı istedi. Fotoğrafın köşesinde iki çift ayak göle doğru uzandı."] },
      { id: "kus", ad: "Kuşların izini seyret", dk: 15, etki: "m3",
        olur: ["Suyun ortasında iki ayrı çizgi birbirine yaklaştı. Kuşlar yan yana gelince arkalarında tek bir iz kaldı.", "Suya dalan kuşu çıktığı yerde aradın. Az ötede sazlar oynayınca başını yeniden gördün."] },
    ],
  },
  {
    id: "wil.bahceler", tur: "koru", ad: "Wilanów saray bahçesi", x: 100.5, y: 18.5, yer: "parter", saat: [hm(9), hm(21)],
    karsila: ["Terasın kenarına geldin. İki yana ayrılan yollar alçak çitlerin çevresinde kıvrılıyor.", "Kapıdan sonra adımlar yavaşlıyor. Bahçe düzenini bir bütün olarak görebilmek için herkes birkaç adım geri çekiliyor."],
    isler: [
      { id: "sekil", ad: "Bahçenin desenini izle", dk: 20, etki: "m3",
        olur: ["Terasın başından beri izlediğin çizginin tam karşıda aynısını buldun. İki yolun arasında geniş bir desen çıktı.", "Çitlerin yanında yürürken gördüğün küçük kıvrımları terastan tek bir çiçek gibi gördün."] },
      { id: "kis", ad: "Kış ışıklarının altından geç", dk: 25, tl: 10, mevsim: "kis", saat: [hm(17), hm(21)], etki: "m6",
        olur: ["Üst üste uzanan ışıklı kemerlerin altından geçtin. Tünelin sonunda sıra sıra turuncu meyveler ışıldıyordu.", "Işıktan güllerin önünde biraz bekledin. Gölgelerin arkasından sarayın aydınlatılmış cephesi göründü."] },
      { id: "yaz", ad: "Yazın bahçe terasında soluklan", dk: 20, mevsim: "yaz", etki: "m4",
        olur: ["Güneşin altında ısınmış taş korkuluğa ellerini koydun. Çitlerin arasında bir bahçıvan yavaşça eldivenini çıkardı.", "Bulunduğun terasın altındaki çiçeklere bakarken sulama başladı. Serinlik ayaklarına kadar ulaştı."] },
    ],
  },
];
