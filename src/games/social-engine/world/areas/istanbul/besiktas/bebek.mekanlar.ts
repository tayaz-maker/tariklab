import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "beb.davet", tur: "vapurturu", ad: "Sedef’te davet", x: 74.5, y: 20.5, yer: "beb.mulk", saat: [hm(13), hm(23)],
    karsila: ["Cem tahtayı kıyıya uzattı. “Biriniz şu çiçeği alsın, iki elim dolu.”", "Beyaz tabanlı ayakkabı sırası. İçeride herkes birbirini bir yerden çıkarıyor."],
    isler: [
      { id: "giris", ad: "Aysu’ya davetliyi tarif et", dk: 20, biri: "beb.aysu", zar: ["karizma",4], etki: "b4 ka1", olmazEtki: "m-1",
        olur: ["“Hep denize sırtını veren mi?” Aysu güldü. Listede iki satır arasına sığdın.", "Kâğıdın arkasında senin adın duruyor. Kaptan son anda eklemiş."],
        olmaz: ["Aynı gömleği giyen üç kişi iskeleye indi. Senin tanıdığın aralarında yok."] },
      { id: "tur", ad: "Koyda gezintiye çık", dk: 55, tl: 15, acik: true, etki: "m6",
        olur: ["Yalıların arka arkaya açılan pencerelerinde el sallayan bir sürü sen gördün.", "Tekne burnunu akıntıya verdi. Masanın öteki ucundaki limon sana geldi."] },
      { id: "direk", ad: "Cem’le sancakları topla", dk: 15, biri: "beb.cem", etki: "b3 m4",
        olur: ["Son ipi indirince koyun bütün takırtısı bir anda kesildi.", "Bayrağı düzgün katlayıp çantaya soktun. Cem ilk koyda sana dümen sözü verdi."] },
    ],
  },
  {
    id: "beb.masa", tur: "gazoz", ad: "Köpüklü’nün ön sırası", x: 58.5, y: 20.5, yer: "beb.kahve", saat: [hm(8), hm(23)],
    karsila: ["Deniz tarafında yer çok. Herkes caddeyi gören üç masanın peşinde.", "Duru masaya bir bardak su bıraktı. Çantaların da ayrı sandalyesi var."],
    isler: [
      { id: "filtre", ad: "Kahveni al, vitrine otur", dk: 20, tl: 6, etki: "m3",
        olur: ["Seni görsün diye beklediğin tek kişi gözünü telefondan kaldırmadı.", "Daha yudum almadan kaldırımdan iki selam geldi."] },
      { id: "yer", ad: "Duru’yla masaları denk getir", dk: 20, biri: "beb.duru", zar: ["karizma",3], etki: "b4 m4", olmazEtki: "m-1",
        olur: ["Bir sandalyeyi çapraz koydun. Artık iki taraf da geleni gideni görüyor.", "Çantaya tabure verdin. Açılan yere Duru’nun en eski müşterisi oturdu."],
        olmaz: ["Boş sandığın sandalyede bir fincanla iki güneş gözlüğü oturuyordu."] },
    ],
  },
  {
    id: "beb.kiyi", tur: "koru", ad: "Bebek Parkı", x: 40.5, y: 16.5, yer: "park", saat: [hm(6), hm(23)],
    karsila: ["Üç tasma tek bir düğüm olmuş. Orhan elinde dördüncüsüyle bekliyor.", "Kıyıda çimenin denize kadar uzandığı son parça burası."],
    isler: [
      { id: "dolas", ad: "Orhan’la köpekleri gezdir", dk: 25, biri: "beb.orhan", etki: "b3 m4",
        olur: ["Sen sokağın ucuna bakarken üçü de bir bankın altında eski toplarını buldu.", "En küçüğü öne geçti. Hepiniz onun bildiği ağaca kadar yürüdünüz."] },
      { id: "gazete", ad: "Çimlerde gazeteyi aç", dk: 15, acik: true, etki: "m4",
        olur: ["Spor sayfasını rüzgâr götürdü. Az ötede iki kişi tutup okumaya başladı.", "Önce gazeteyi, sonra da seni kocaman bir çınarın gölgesi örttü."] },
    ],
  },
  {
    id: "beb.olta", tur: "balik", ad: "Akıntıburnu feneri", x: 18.5, y: 26.5, yer: "burun", saat: [hm(5), hm(22)],
    karsila: ["Düz duran suda iki ters ok. Naime misinayı koyu renkli olanın başına bırakıyor.", "Yem kovasının ağzında bir mandal, üstünde martının bakışı."],
    isler: [
      { id: "bekle", ad: "Naime’yle suyu oku", dk: 25, biri: "beb.naime", etki: "b4 m3",
        olur: ["“Bak hele, suda kırışıklık.” Naime senin göremediğin sürüyü tarif etti.", "Yüzeyde bir çırpıntı gördün. Naime avucuna biraz yem bıraktı."] },
      { id: "at", ad: "Akıntının önüne at", dk: 35, zar: ["zihin",5], acik: true, etki: "zi1 m5", olmazEtki: "m-1",
        olur: ["İki dalga arasında misina bir an düzeldi. Gümüş parıltıyı ucunda gördün.", "Tam kayanın dibinde bir istavrit oltayı çekiştirdi."],
        olmaz: ["Bir tutam yosun da sana geldi. Kovanın dibinde pek yalnız durdu."] },
    ],
  },
  {
    id: "beb.ezme", tur: "lezzet", ad: "Çağla Ezmesi", x: 66.5, y: 20.5, yer: "beb.badem", saat: [hm(8), hm(20)],
    karsila: ["Tezgâhta gümüş bir bıçak, bıçağın ucunda küçücük bir tadımlık.", "Badem kokusu kapıdan çıkmış, sıradakilere yer göstermiş."],
    isler: [
      { id: "paket", ad: "Küçük kutudan al", dk: 15, tl: 8, etki: "t14 m4",
        olur: ["Eve götürecektin. Kapağı kapatırken bir sıra eksilmiş.", "Üstündeki kâğıtta tatlıdan çok pudra şekeri kaldı."] },
      { id: "tart", ad: "Sadık Usta’yla kutu diz", dk: 15, biri: "beb.sadik", etki: "b3 m3",
        olur: ["Her birini aynı yana çevirdin. Usta sonuncuyu ters koydu. “İmzam.”", "Kapağı ilk denemede kapattın. Usta kurdeleyi sana uzattı."] },
    ],
  },
  {
    id: "beb.muze", tur: "muze", ad: "Aşiyan Müzesi", x: 115.5, y: 9.5, yer: "beb.asiyan", saat: [hm(9), hm(17)], gunler: 126,
    karsila: ["Basamakların bittiği yerde küçük bir ev. Penceresinde kocaman bir Boğaz var.", "Döşemenin bir tahtası her ziyaretçinin gelişini haber veriyor."],
    isler: [
      { id: "oda", ad: "Ahmet’le çalışma odasına çık", dk: 35, biri: "beb.ahmet", etki: "b4 zi1",
        olur: ["Masadan bakınca deniz görünmüyor. Ayağa kalktın, kıyılar açıldı.", "Ahmet önce küçük pencereyi açtı. Perdelerin sesi bütün kata yayıldı."] },
      { id: "bahce", ad: "Bahçede eskiz çiz", dk: 20, acik: true, etki: "m4",
        olur: ["Kâğıda bir kıvrım çizdin. Boğazı gören ilk kişi neresi olduğunu bildi.", "Çizim bitene kadar ağacın gölgesi sayfayı boydan boya geçti."] },
    ],
  },
  {
    id: "beb.pencere", tur: "manzara", ad: "Arnavutköy cumbaları", x: 7.5, y: 20.5, yer: "beb.yali", saat: [hm(7), hm(22)],
    karsila: ["Üç evin çıkması üç ayrı renkte. Birinde henüz kahvaltı bitmemiş.", "Balkon saksılarından aşağıya sıra sıra su damlıyor."],
    isler: [
      { id: "sor", ad: "Tahir’e eski boyayı sor", dk: 20, biri: "beb.tahir", etki: "b4 m3",
        olur: ["Tahir kanadı bir karış açtı. Menteşenin orada eski mavi hâlâ duruyor.", "“Rengini denizden tutturdular.” Kapıdan geçerken göz kırptı."] },
      { id: "say", ad: "Cumbaları sudan say", dk: 15, etki: "m3",
        olur: ["Vapurun izi geçince saydığın evler iki katına çıktı.", "Yeşil panjurlu olan suya düşünce nedense sarı göründü."] },
    ],
  },
  {
    id: "beb.masaiki", tur: "meyhane", ad: "Bir Dilim", x: 23.5, y: 20.5, yer: "beb.meyhane", saat: [hm(17), hm(1)], gunler: 126,
    karsila: ["Koray masadaki tuzluğu kaldırdı. Kayarak öbür uca gidiyormuş.", "“Burası dolu. Şu pencerenin dibini sana çekeriz.”"],
    isler: [
      { id: "sofra", ad: "Kavunla peynir söyle", dk: 40, tl: 11, etki: "t21 m5",
        olur: ["Peynir kavunun ucundan bir parmak taşmış. Hesabı peçeteye yazdılar.", "Kavunun en tatlı yerini sona saklayınca karşındaki izin istedi."] },
      { id: "ayak", ad: "Koray’la masayı sabitle", dk: 15, biri: "beb.koray", etki: "b4 m3",
        olur: ["İki eski kartvizit bir masa etti. Üstündeki isimleri kimse hatırlamadı.", "Masaya bir bardak su koydunuz. Kımıldamayınca yan masa alkışladı."] },
    ],
  },
  {
    id: "beb.pus", tur: "bar", ad: "Pus", x: 88.5, y: 20.5, yer: "beb.bar", saat: [hm(18), hm(3)],
    karsila: ["Barın camına bir sandal çizmişler. İçerisi ısındıkça siliniyor.", "Simge boş tabureyi ayağıyla yaklaştırdı."],
    isler: [
      { id: "buz", ad: "Buzlu limonata al", dk: 15, tl: 6, etki: "m3",
        olur: ["Bardağın bıraktığı halkaya çizilmiş bir yelken ekledin.", "İki yaprak nane yüzünden bütün masanın siparişi değişti."] },
      { id: "plak", ad: "Simge’yle plak ayıkla", dk: 25, biri: "beb.simge", etki: "b3 m4",
        olur: ["Kapağı kaybolan plağa eski bir deniz haritası buldunuz.", "İkiniz de aynı kapağa uzandınız. Simge çevirip arkasındaki tarihi okudu."] },
    ],
  },
];
