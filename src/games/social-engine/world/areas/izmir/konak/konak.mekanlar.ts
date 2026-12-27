import { hm } from "../../../../core/time.ts";
import type { Mekan } from "../../mekan.ts";

export const MEKANLAR: Mekan[] = [
  {
    id: "kon.mercek", tur: "manzara", ad: "Tarihî Asansör", x: 5.5, y: 9.5, yer: "kon.asansor", saat: [hm(8), hm(23)],
    karsila: ["Kapı kapanıyor. Sokak seviyesindeki serin taş, yukarıda yerini tuzlu rüzgâra bırakıyor.", "Bir çift merdivenleri sayarak çıkmış. Kapıda sana bakıyorlar. “Sen ne ara geldin?”"],
    isler: [
      { id: "cik", ad: "Asansörle terasa çık", dk: 15, etki: "m5",
        olur: ["Körfez önce ince bir çizgi. İki adım daha, aşağıda çamaşırlar, yukarıda vapur dumanı.", "Yukarıdaki sokağın kedisi kapı açılınca içeri girdi. Aşağıda inen tek kişi oydu."] },
      { id: "terlik", ad: "Melike Hanım’la evini bul", dk: 20, biri: "kon.melike", saat: [hm(10), hm(19)], etki: "m4 b3 zi1",
        olur: ["“Saksılarımı şuradan seçerdim.” Biraz eğildiniz. Sardunyalar hâlâ orada, balkon kapanmış.", "Beyaz korkuluklu evi gösterdin. “O biziz. Bak, terlikleri de içeri almamışım.”"] },
    ],
  },
  {
    id: "kon.kahve", tur: "lezzet", ad: "Kızlarağası avlusu", x: 58.5, y: 9.5, yer: "kon.han", saat: [hm(7), hm(20)],
    karsila: ["Hanın kapısında önce kahvenin kokusu, ardından küçük fincanların sesi geliyor.", "Kumun üstünde yedi cezve var. En ufak olanın başında iki kişi bekliyor."],
    isler: [
      { id: "tepsi", ad: "Sadri’yle boyoz ve yumurta ye", dk: 20, tl: 6, biri: "kon.sadri", saat: [hm(7), hm(11)], etki: "m4 t32 b3",
        olur: ["Yumurtanın kabuğunu tek seferde soydu. “Marifet bu değil. Boyozun üstünde kırıntı bırakmayacaksın.”", "Sadri son lokmayı tuza dokundurdu. “Çayı getirene kadar birer gevrek daha yeriz.”"] },
      { id: "kum", ad: "Kumda kahve pişir", dk: 15, tl: 5, zar: ["irade",4], etki: "m5 zi1", olmazEtki: "m1 zi1",
        olur: ["Köpüğü fincanın kenarına kadar taşıdın. Usta gözünün ucuyla baktı. “Yarın da gel.”", "Taşacak diye korkarken tam vaktinde aldın. İki masa birden orta şekerli istedi."],
        olmaz: ["Kumun üstünde küçük bir kahverengi ada var. Usta kaşığı uzattı. “Topla bakalım.”"] },
      { id: "gevrek", ad: "Gevreği tulumla bölüş", dk: 10, tl: 4, etki: "t17 m3",
        olur: ["Peyniri kâğıdından kurtarırken susamlar boşluğa aktı. Avluda hemen bir halka güvercin oluştu.", "Paketin altından bir domates çıktı. “Bıçak isteme,” dedi satıcı. “Isır.”"] },
    ],
  },
  {
    id: "kon.kemer", tur: "muze", ad: "Smyrna Agorası", x: 82.5, y: 9.5, yer: "kon.agora", saat: [hm(9), hm(17)], giris: 10,
    karsila: ["Sütunların başında toz var. Birkaç basamak indin, su sesi.", "Bazilikanın kemerleri seni serine çağırıyor. Gişedeki görevli şapkasını yelpaze yapmış."],
    isler: [
      { id: "su", ad: "Kemerlerin altında suyu dinle", dk: 25, etki: "m4 e3",
        olur: ["Bir damlanın peşinden üç kemer yürüdün. Sonunda aşağıda, taşın içinden akan suya yetiştin.", "Suyun başına eğilince yukarıdaki çarşı sustu. Başını kaldırınca iki satıcı birden seslendi."] },
      { id: "gemi", ad: "Duvar çizimlerinde gemi ara", dk: 30, zar: ["zihin",5], etki: "zi3 m4", olmazEtki: "zi1",
        olur: ["Eğri bir çizgiden gövdeyi, ince bir çizgiden direği çıkardın. Şimdi yelkeni de görüyorsun.", "Görevli kendi defterini açtı. Senin bulduğun geminin burnunu o da yarım bırakmış."],
        olmaz: ["Bulduğun yelken duvardaki gölgeymiş. Güneş kayınca denize açıldı."] },
    ],
  },
  {
    id: "kon.tas", tur: "hamam", ad: "Buharlı Taş", x: 66.5, y: 20.5, yer: "kon.hamam", saat: [hm(8), hm(22)], giris: 22,
    karsila: ["Dışarıdaki kornaları son kez duydun. Kalın bir kapı daha var.", "Kapıdaki askıda bir telaşla çıkarılmış dört önlük. Çarşı paydos etmiş."],
    isler: [
      { id: "serin", ad: "Soğuklukta limonata iç", dk: 15, tl: 3, etki: "m3 e4",
        olur: ["Buz camın içinde çıtırdadı. Az önceki sıcağın sonu limon çekirdeğine bağlandı.", "Bardak altlığı peştemalin deseninden. Sen fark edince kapıdaki kadın güldü."] },
      { id: "tak", ad: "Takunyayla ritim tut", dk: 10, etki: "m5 ka1",
        olur: ["Yandaki kubbeden bir çift takunya karşılık verdi. Siz sustunuz, damlalar devam etti.", "Ayağını taşa iki kere vurdun. Kubbede üç kere duyuldu. Üçüncü kimdi acaba?"] },
    ],
  },
  {
    id: "kon.sergi", tur: "fuar", ad: "Kültürpark sergi salonu", x: 95.5, y: 9.5, yer: "kon.kultur", saat: [hm(10), hm(21)],
    karsila: ["Kapıda, geçmiş fuarların biletlerini tarih sırasıyla ipe asmışlar.", "Stantlar yeni kuruluyor. Çekicin sesi avlunun bir başından ötekine gidiyor."],
    isler: [
      { id: "pul", ad: "Eski fuar biletlerini sırala", dk: 25, zar: ["zihin",3], etki: "zi2 m4", olmazEtki: "zi1",
        olur: ["Köşesindeki zımba izinden aynı koçana döndün. Sonraki biletin sahibi yanında çıktı.", "Tarihleri kapatmışlar. Sen de üstündeki ağaçların boyundan gittin. Tuttu."],
        olmaz: ["Yıllardır saklanan bir otobüs bileti bütün sırayı bozdu."] },
      { id: "stant", ad: "Yalçın Abi’yle gemi standına uğra", dk: 25, biri: "kon.yalcin", etki: "m5 b4",
        olur: ["“Şunda üç kışım geçti.” Yalçın Abi parmağını maketin üstüne koyunca bütün güverteyi kapladı.", "Yalçın Abi kamarayı buldu. “Bende de bu kadar yer vardı,” dedi. Maket bir karış."] },
    ],
  },
  {
    id: "kon.isik", tur: "lunapark", ad: "Kültürpark Lunaparkı", x: 99.5, y: 9.5, yer: "kon.kultur", saat: [hm(15), hm(23)],
    karsila: ["Birinin cebinden bozuk para sesleri geliyor. Adım atınca anladın, senin cebin.", "Gişenin camında dönme dolabın renkleri bir yanıp bir sönüyor."],
    isler: [
      { id: "dolap", ad: "Dönme dolaba bin", dk: 15, tl: 5, acik: true, etki: "m6",
        olur: ["Tam en üstte durdunuz. Aşağıdaki kalabalıktan tek tek sesler seçmeye başladın.", "Körfez bir göründü, bir kayboldu. En son turda bir vapur yakaladın."] },
      { id: "araba", ad: "Çarpışan arabaya bin", dk: 10, tl: 4, etki: "m5 e-2",
        olur: ["Köşeye sıkışmış iki arabadan birini kurtardın. İlk işi sana çarpmak oldu.", "Geri gitmeye çalışırken pistin yarısını peşine taktın. Düdük çaldı, alkış koptu."] },
    ],
  },
  {
    id: "kon.ayva", tur: "meyhane", ad: "Ayvalı Kadeh", x: 89.5, y: 20.5, yer: "mezeKapi", saat: [hm(17), hm(1)],
    karsila: ["Ara sokağın başından deniz görünüyor. Masa örtüsünün köşesine bir limon konmuş.", "Masalardan birinde dört küçük tabak için altı çatal yarışıyor."],
    isler: [
      { id: "ot", ad: "Güliz’den otların adını öğren", dk: 20, tl: 9, biri: "kon.guliz", saat: [hm(17), hm(23)], etki: "m4 b4 t15",
        olur: ["“Bu radika, bu şevketibostan.” Sonuncusunu tekrarlarken ilkini unutmuşsun. Güliz tabağını yeniledi.", "Güliz gözünü kapattırdı. Arapsaçını kokusundan tanıdın, yan masadan aferin geldi."] },
      { id: "masa", ad: "Kaldırımda sofraya katıl", dk: 35, tl: 12, acik: true, etki: "m6 t16",
        olur: ["“Sen kimin arkadaşıydın?” Masanın iki ucundan iki ayrı ad geldi. İkisine de el salladın.", "Bir sandalye daha çektiler. İmbat başlayınca limonu kaldırmanın neye mal olduğunu gördün."] },
    ],
    dedikodu: ["{ad} dün akşam ot tabağının başında sözlüye kalkmış.", "Güliz, {ad} gelirse ayvalıyı ayırın demiş."],
  },
  {
    id: "kon.yedi", tur: "bar", ad: "Yedi Masa", x: 109.5, y: 20.5, yer: "barKapi", saat: [hm(17), hm(2)],
    karsila: ["Barın adı kapıda yazıyor. İçeride altı masa saydın. Yedinci kapının öte yanında.", "Dupduru bir gitar sesi geliyor. Sahnenin arkasından biri “Kabloyu şimdi tut!” dedi."],
    isler: [
      { id: "tek", ad: "Fatih’le yedinciyi kur", dk: 15, biri: "kon.fatih", etki: "b4 i1 m3",
        olur: ["Masa iki sokağın köşesinde tam dengede durdu. Fatih sol cebindeki kartonu çıkarıp çöpe attı.", "İki ayağı kaldırımda, ikisi yolda. “Burası bizim teras.”"] },
      { id: "eslik", ad: "Boş taburede ritim tut", dk: 20, zar: ["karizma",4], etki: "m5 ka2", olmazEtki: "m-1 ka1",
        olur: ["Sahnedeki davulcu işaret etti, sen bıraktın. “Yok,” dedi. “Ben bırakacağım.”", "Avuç içlerin kızardı. Şarkı bitince tabureye oturan adam birden kalktı. “Sıcak!”"],
        olmaz: ["Parça bitmiş. Arkadaki vantilatöre eşlik ediyormuşsun."] },
    ],
  },
  {
    id: "kon.marti", tur: "kulup", ad: "Martı Katı", x: 114.5, y: 20.5, yer: "geceKapi", saat: [hm(21), hm(4)], giris: 20, gunler: 126,
    karsila: ["Kapı açılınca mavi ışık ayakkabılarına kadar uzandı. Kapandı. Bir daha açıldı.", "Vestiyerdeki numarayı bileğine yazdın. İçeride ışık vurunca kocaman parladı."],
    isler: [
      { id: "yukari", ad: "Koray’la ışık masasına çık", dk: 20, biri: "kon.koray", saat: [hm(21), hm(2)], etki: "m5 b3 zi1",
        olur: ["Koray kırmızıyı biraz kıstı. Bir an herkes denizin altındaydı.", "“Şu sırayı sen aç.” Bir düğme, sonra bir tane daha. Tavanda yüzlerce küçük yıldız yandı."] },
      { id: "hava", ad: "Terasta imbatı bekle", dk: 15, acik: true, etki: "e4 m4",
        olur: ["Basın uğultusuna ince bir ıslık karıştı. Karşı masanın peçeteleri birden havalandı.", "Deniz karanlıkta görünmüyordu. Bir ara saçların aynı yöne uçuşundan yerini buldun."] },
    ],
    dedikodu: ["{ad} dün gece kulübün ışık masasındaymış. Bizim sokak bile mavi oldu.", "Vestiyerden {ad} için bir numara kalmış. Ne asmıştı acaba?"],
  },
];
