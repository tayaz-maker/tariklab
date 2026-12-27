import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "blt.mezat", tur: "carsi", ad: "Balat eskici mezadı", x: 35.5, y: 18.5, yer: "mezat", saat: [hm(12), hm(21)],
    karsila: ["“Benden bir, senden kaç?” Cemil kapağı araladı. Sandıktan bir sandık daha çıktı.", "Münadi bir fincanı havaya kaldırdı. Sokak birden işitmeye başladı."],
    isler: [
      { id: "paha", ad: "Takımın eksiğini bul", dk: 25, zar: ["zihin",5], etki: "zi1 m4", olmazEtki: "m-1",
        olur: ["“Sütlük!” dedin. Cemil eğildi, kürsünün altında kalmış. “İyi ki bağırdın.”", "Altı kaşık saydın, yedinci parça şeker maşasıydı. Göz göze gelip güldünüz."],
        olmaz: ["Tokmak senden önce indi. Eksik kapağı alan adamın elinde gördün."] },
      { id: "kutu", ad: "Cemil’e sıradakini uzat", dk: 20, biri: "blt.cemil", etki: "m3 b4",
        olur: ["Bir eski radyo, bir de kulpu. Cemil ikisini aynı nefeste sattı.", "Tokmağı bıraktı. “Şu gelin aynası ağır, iki ucundan tutalım.”"] },
    ],
  },
  {
    id: "blt.carsi", tur: "pazar", ad: "Balat Çarşısı", x: 32.5, y: 9.5, yer: "blt.han", saat: [hm(8), hm(19)],
    karsila: ["Hırdavatçının gölgesinde sekiz ayrı çekmece kulpu dizili.", "Arka sokağı sorana iki dükkân birden kapısını açtı."],
    isler: [
      { id: "es", ad: "Esin’le kulp ara", dk: 30, biri: "blt.esin", etki: "m4 b3",
        olur: ["“Bu artık çıkmıyor.” Esin cebini yokladı. “Çıktı.”", "Esin bütün çekmeceleri boşalttı. Eşini tezgâhın kendi çekmecesinde buldun."] },
      { id: "hasir", ad: "Tezgâhı gölgeye çek", dk: 20, enerji: 2, etki: "m4",
        olur: ["Esnafın gözünden güneş çekildi, terazinin kefeleri bir an sallandı.", "Yeni yerinden sokağın öbür başı görünüyor. Esin eliyle seslendi."] },
    ],
  },
  {
    id: "blt.ip", tur: "dernek", ad: "Yokuşun ortak ipi", x: 61.5, y: 16.5, yer: "ip", saat: [hm(8), hm(20)],
    karsila: ["“Beyazlar önce!” Bekleyen üç sepet de beyaz dolu.", "Üçüncü kattan boş bir sepet indi. İçinde tek mandal var."],
    isler: [
      { id: "carsaf", ad: "Rita’yla çarşaf ger", dk: 25, biri: "blt.rita", acik: true, etki: "m4 b4",
        olur: ["İki ucunu gergin tuttunuz. Rüzgâr vurunca bir an bütün yokuş gölgede kaldı.", "Rita öbür ucu bıraktı, karşı kapıdan biri tuttu. Sokağın ütüsü böyleymiş."] },
      { id: "topla", ad: "Düşenleri kapılara götür", dk: 15, etki: "m3 v1",
        olur: ["Çiçekli yastık kılıfını doğru eve verdin. Yastık zaten pencere önündeydi.", "Mavi gömlek iki ev dolaştı. En son onu giyen çıktı karşına."] },
    ],
  },
  {
    id: "blt.basamak", tur: "manzara", ad: "Merdivenli Yokuş", x: 59.5, y: 19.5, yer: "basamak", saat: [hm(7), hm(23)],
    karsila: ["Her sahanlıkta bir başka cumbanın gölgesi var.", "En üst basamakta bir tekir, alttakinde bir çift boş terlik."],
    isler: [
      { id: "nefes", ad: "Sahanlığa kadar çık", dk: 20, enerji: 3, etki: "m5",
        olur: ["Kapı aralığından önce yemek kokusu, sonra bir çift meraklı göz geldi.", "Haliç iki ev arasına tam bir kartpostal kadar sığdı."] },
      { id: "kare", ad: "Komşuları aynı kareye çağır", dk: 25, zar: ["karizma",4], etki: "m3 ka1", olmazEtki: "m-1",
        olur: ["Biri karşı evdeydi. Makineyi biraz çevirince o da sığdı.", "Fotoğrafa girmeyen tek kişi deklanşöre basan oldu. Sıra değiştirdiniz."],
        olmaz: ["Perdeler birer birer kapandı. Manzara sana kaldı."] },
    ],
  },
  {
    id: "blt.kahve", tur: "lezzet", ad: "Köz’de sıra", x: 83.5, y: 9.5, yer: "blt.kahve", saat: [hm(8), hm(23)],
    karsila: ["Sıranın başını ararken sonuna geldin. En azından yerin belli.", "Bir fincanlık boşluk açıldı. Tabureyi kimse bırakmıyor."],
    isler: [
      { id: "kopuk", ad: "Dibek kahvesi iç", dk: 30, tl: 4, etki: "m5 e3",
        olur: ["Köpüğü ilk yudumda bıyık gibi dudağında kaldı.", "Dar masaya bir fincan da karşı dükkândan kondu. Laf uzadı."] },
      { id: "servis", ad: "Samet’le sıra tut", dk: 20, biri: "blt.samet", etki: "m3 b4",
        olur: ["Samet şekerli isteyenleri sana saydırdı. İçlerinden biri adını da söyledi.", "“Sade kimindi?” İki el aynı fincana gitti. Samet çoktan ikincisini koymuş."] },
    ],
  },
  {
    id: "blt.ayna", tur: "atolye", ad: "Pervaz’ın arka tezgâhı", x: 39.5, y: 9.5, yer: "blt.cerceve", saat: [hm(9), hm(19)],
    karsila: ["Duvarda çerçevesinden geniş bir ayna izi kalmış.", "Usta resmin kenarına ince bir kâğıt yatırdı. “Bu kadar pay.”"],
    isler: [
      { id: "olcu", ad: "Paspartuyu ortala", dk: 35, zar: ["zihin",4], etki: "m4 zi1", olmazEtki: "m-1",
        olur: ["Dört kenarı bir daha ölçtün. Usta ilk defa cetveli elinden bıraktı.", "Aralığı bir parmak daraltınca fotoğraftaki iskele tam karşıya geldi."],
        olmaz: ["Geminin burnu kartonun altında kaldı. Baştan ölçtünüz."] },
      { id: "yazi", ad: "İlay’la arkadaki yazıyı oku", dk: 20, biri: "blt.ilay", etki: "m3 b3",
        olur: ["İki tarih arasında bir vapur çizilmiş. İlay küçük bir büyüteç uzattı.", "Sarı kâğıttan çıkan adresi İlay hemen tanıdı. “Bizim eski ev.”"] },
    ],
  },
  {
    id: "blt.avlu", tur: "ziyaret", ad: "Aya Yorgi avlusu", x: 103.5, y: 20.5, yer: "blt.patrik", saat: [hm(9), hm(16)],
    karsila: ["Avluda konuşmalar alçaldı. İçeriden başka bir dilde dua geliyor.", "Yandan geçtin. Taş döşeli avluya öğle güneşi vurmuş."],
    isler: [
      { id: "kemer", ad: "Kemerlerin altında bekle", dk: 20, etki: "m4 v1",
        olur: ["İçeri girenlere yol açtın. Birisi sana başıyla selam verdi.", "Yan yana duran iki ziyaretçi sokağa çıkınca konuşmaya başladı."] },
      { id: "yol", ad: "Fener’e çıkan kapıya dön", dk: 15, etki: "m3",
        olur: ["Avludaki serinlik taş basamakların sonuna kadar sürdü.", "Dışarıda üst üste üç vapur sesi. Avludan yalnız birini duymuştun."] },
    ],
  },
  {
    id: "blt.pul", tur: "balik", ad: "Pul’un kıyı tezgâhı", x: 111.5, y: 20.5, yer: "blt.balik", saat: [hm(11), hm(22)],
    karsila: ["Balıkçı kâğıdı iki kat açtı. “Limonu sen sık.”", "Tezgâhın önünde üç kedi, duvarın üstünde bir yedek."],
    isler: [
      { id: "ekmek", ad: "Yarım ekmek al", dk: 20, tl: 8, etki: "t19 m4",
        olur: ["Ekmeğin bir ucuna soğan, öbür ucuna balığın çıtır kuyruğu denk geldi.", "Tezgâhın arkasında bir sandal geçti. Lokman soğumadan kıyıya vardın."] },
      { id: "sandal", ad: "Kıyıdan sandalları say", dk: 15, etki: "m3",
        olur: ["İskele direğinin arkasına saklananı da sayınca yedi etti.", "Sandalların biri kıyıya yanaştı. Balıkçı seni tanıyıp el salladı."] },
    ],
  },
  {
    id: "blt.halic", tur: "vapurturu", ad: "Haliç’te kısa tur", x: 33.5, y: 27.5, yer: "iskele", saat: [hm(8), hm(19)],
    karsila: ["Dar iskelede birbirine değen iki halat gıcırdıyor.", "Karşı kıyının camları suyun üstüne tek sıra ışık düşürmüş."],
    isler: [
      { id: "pruva", ad: "Ön sıraya otur", dk: 45, tl: 6, acik: true, etki: "m6",
        olur: ["Vapur döndükçe renkli evlerin arkasından kırmızı mektep yükseldi.", "Az önce çıktığın yokuş denizden bakınca avuç içine sığdı."] },
      { id: "bilal", ad: "Bilal’den kıyıyı dinle", dk: 20, biri: "blt.bilal", etki: "m4 b3",
        olur: ["Bilal üç eski iskele yerini anlattı. Üçü de çocukluğunun aynı sabahına çıkıyor.", "“Şurada su bile başka kokardı.” Bilal cümlesini martılara bıraktı."] },
    ],
  },
];
