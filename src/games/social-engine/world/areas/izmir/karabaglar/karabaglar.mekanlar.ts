import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "kbl.sonkat", tur: "atolye", ad: "Üç Ayak Marangoz", x: 96.5, y: 9.5, yer: "kbl.usta", saat: [hm(8), hm(19)],
    karsila: ["Refik Usta’nın önlüğü talaştan çizgili olmuş. Sandalyeyi sana doğru çevirdi.", "Tezgâhta bir yazı var. “Elini sür, öyle bak.”"],
    isler: [
      { id: "zimpara", ad: "Son zımparayı yap", dk: 35, biri: "kbl.refik", zar: ["beden",4], enerji: 4, etki: "m5 b4 be1", olmazEtki: "m1 b1",
        olur: ["Refik Usta koltuğa eski bir çorap geçirdi. Bir yere takılmadan kaydı gitti.", "Kolçağın ucuna avucunu koydun. Bir saat önceki kıymıklı köşeyi bulamadın."],
        olmaz: ["Işığa tutunca iki kılcal çizgi çıktı. Refik kâğıdı katlayıp sana geri verdi."] },
      { id: "oyuk", ad: "Oymaları say", dk: 15, etki: "m4",
        olur: ["Her sandalye sırtında bir yaprak azalmış. Sonuncusunda dalın ucunda koca bir kuş var.", "Aynı üzümü sekiz defa oymuş. Bir tek ilkinde tanenin biri eksik."] },
    ],
  },
  {
    id: "kbl.torna", tur: "sanayi", ad: "Mil Torna", x: 108.5, y: 9.5, yer: "kbl.sanayi", saat: [hm(8), hm(19)],
    karsila: ["Duvarda ufacık gözler. Her gözün içinde başka bir pul, pim, somun.", "Tamer penceredeki çay bardağını kaldırdı. Altında bir rulman izi çıktı."],
    isler: [
      { id: "dis", ad: "Tamer’le dişleri eşle", dk: 20, biri: "kbl.tamer", zar: ["zihin",4], etki: "m4 b4 zi1", olmazEtki: "b1",
        olur: ["Cıvatayı elinde bir döndürdün. Yıllardır açılmayan çekmecenin kolu da yerine oturdu.", "Biri sola açılıyor. Tamer “Bunu mutlaka sona bırakıyorlar,” dedi."],
        olmaz: ["Eş sandığın iki vida yan yana durunca birinin boynu kısa kaldı."] },
      { id: "bilen", ad: "Eski makasın sesini dinle", dk: 10, etki: "m3",
        olur: ["Tamer iki kat gazete kesti. Bıçağın sesi manşeti ortadan ayırdı.", "Sokağın başındaki terzi sesinden tanıdı. Elinde bir parça astarla koştu geldi."] },
    ],
  },
  {
    id: "kbl.file", tur: "pazar", ad: "Bozyaka Pazarı", x: 58.5, y: 15.5, yer: "pazar", saat: [hm(7), hm(19)],
    karsila: ["Kumaşçının tezgâhı biraz daha uzarsa öbür uçtan karpuza değecek.", "Melek bir kucağına pazıyı sıkıştırmış. Öbür kolu boş, daha yolu uzun."],
    isler: [
      { id: "parca", ad: "Parça kumaş seç", dk: 15, biri: "kbl.melek", tl: 3, etki: "m4 b3",
        olur: ["Melek’in elindeki kadifeyi güneşe çıkardın. “İyi ki bakmışız, bu bizim perdenin ta kendisi.”", "İki karış basmadan bir minder yüzü çıktı. Artanıyla Melek bir toka yaptı."] },
      { id: "incir", ad: "Bir kese incir al", dk: 10, tl: 2, etki: "m2 t7",
        olur: ["İlkini pazardan çıkmadan yedin. İkincisini ezilmesin diye elinde taşıdın.", "Kâğıt keseden süt sızmış. Manav alttan bir incir yaprağıyla sardı."] },
    ],
  },
  {
    id: "kbl.mac", tur: "halisaha", ad: "Sanayi halı sahası", x: 92.5, y: 17.5, yer: "saha", saat: [hm(16), hm(1)],
    karsila: ["İki iş tulumu kale direklerine asılı. Topu atana daha mesaisi bitmedi diyorlar.", "Uğur’un elinde bir alışveriş fişi. Kadroyu onun arkasına yazmış."],
    isler: [
      { id: "pas", ad: "Uğur’la duvar pası yap", dk: 30, biri: "kbl.ugur", enerji: 6, tl: 4, etki: "m6 b3 be1",
        olur: ["Uğur önüne bıraktı. Top o kadar güzel gitti ki iki kaleci birden alkışladı.", "Sahanın dibinden dönen topu aldın. Uğur’un öbür ayağında hâlâ iş ayakkabısı var."] },
      { id: "say", ad: "Skoru tut", dk: 15, etki: "m3",
        olur: ["Kâğıttaki beşinci çizgiyi çektin. İki takım da “O sonuncu bizimdi,” dedi.", "Saate değil sana bakıyorlar. Topu getirene kadar birer sayı daha yazdırmaya çalıştılar."] },
    ],
  },
  {
    id: "kbl.teras", tur: "manzara", ad: "Uzundere seyir yeri", x: 8.5, y: 25.5, yer: "seyir", saat: [hm(6), hm(23)],
    karsila: ["İki dam arasındaki ince maviyi buldun mu körfezin gerisi geliyor.", "İsmihan oradan buradan birer minder taşımış. Terasta duvar boyu yer var."],
    isler: [
      { id: "koy", ad: "İsmihan’la körfeze bak", dk: 20, biri: "kbl.ismihan", acik: true, etki: "m5 b3",
        olur: ["İsmihan mandalla iki çarşafı aynı yana çekti. Birden gördüğün deniz iki katına çıktı.", "Ufukta bir beyaz benek yürüdü. “Bak, şu geçen bizim kızın vapuru.”"] },
      { id: "merdiven", ad: "Basamakları sayarak çık", dk: 15, enerji: 4, etki: "m4 be1",
        olur: ["Kapı önünde bir kedi, saydığın son iki basamağa boylu boyunca uzanmış.", "Doksandan sonra ayağının sesine bıraktın. Geri dönünce bütün şehrin ışıkları yandı."] },
    ],
  },
  {
    id: "kbl.ince", tur: "lezzet", ad: "Çatal Söğüş", x: 71.5, y: 9.5, yer: "kbl.sogus", saat: [hm(17), hm(3)],
    karsila: ["Sokağın öteki ucundan bıçağın tahtaya vurduğunu duydun. Sinan maydanozu doğruyor.", "Servis minibüsü boşaldı. Sinan’ın önündeki tabureler birden doldu."],
    isler: [
      { id: "durum", ad: "Soğanı bol dürüm söyle", dk: 15, tl: 6, biri: "kbl.sinan", etki: "m4 t16",
        olur: ["Kimyonu az dedin. Sinan elini durdurdu, sonra ikinize de birer tutam ilave etti.", "İki ucundan da domates suyu damlıyor. Sinan peçeteni dürümden önce uzattı."] },
      { id: "kisa", ad: "Yarım lavaş iste", dk: 10, tl: 3, etki: "m2 t8",
        olur: ["Sinan cetveli çıkardı. “Tam ortası diyorsun yani.” İlk gülen kendi oldu.", "İçini ikiye bölmeyi unutmuş. Son lokmayı elinin içinde topladın."] },
    ],
  },
];
