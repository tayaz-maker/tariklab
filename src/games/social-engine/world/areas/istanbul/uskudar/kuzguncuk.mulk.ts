// A painted wooden house on the slope, with a strip of vegetable garden behind it that everybody has an opinion about.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "kzg.mulk", ad: "Bostanlı Ahşap Ev", kisa: "ahşap ev", x: 62.4, y: 9.5, yer: "kzg.mulk", fiyat: 540000, gelir: 2250,
  aylar: [0.6, 0.7, 0.95, 1.25, 1.3, 1.15, 1, 1, 1.2, 1.2, 0.95, 0.7], bakan: "kzg.baha", yatak: true,
  satilik: [
    "İki katlı, ahşap, vişneçürüğü. Baha Bey “Tarçın,” diye düzeltti. Komşusu “Kiremit,” dedi. Üç kuşaktır sürüyormuş.",
    "Merdiven her basamakta ayrı bir ses veriyor. Dördüncüsü adını söyledi sandın.",
    "Arkada iki karıklık bostan var. Satıcı evden az, marulun köşesinden çok bahsetti.",
  ],
  tamir: [
    { ad: "Cepheyi zımparala, boya", tl: 32000, gun: 13, oldu: "Cephe bitti. Renge kırk bir kişi karıştı, kırk ikincisi sordu: “Neden değiştirmediniz?”" },
    { ad: "Merdiveni ve sobayı yenile", tl: 36000, gun: 9, oldu: "Merdiven sağlam. Dördüncü basamak yine konuşuyor, ona dokundurmadım." },
    { ad: "Set için oda ve bahçe düzenle", tl: 62000, gun: 12, oldu: "Yapımcı geldi, evi gezdi, “Aynen kalsın,” dedi. Altmış iki bin lira harcadık, belli olmamış." },
  ],
  hafta: [
    "Bir dizi çekildi. Aynı kapıdan on dört kere girildi, on beşincide sen girdin, onu yayınladılar.",
    "Reklam ekibi salonu beyaza boyadı, çekti, geri tarçına boyadı. Duvar hatırlamıyor bile.",
    "Çekim yoktu. İki yazar kiraladı, biri yazdı, öbürü domates suladı. Domates iyi oldu.",
  ],
  dertler: [
    { id: "kablo", soz: "Set kabloları kapıyı kapattı. Postacı mektubu pencereden attı, sahneye girdi.", care: "Kablo köprüsü yaptır", tl: 480, oldu: "Köprü yapıldı. Postacı şimdi her gün geçiyor, mektup olmasa da.", boyle: "Komşu kabloya takıldı, bağırdı. Ses iyiymiş, izin istediler." },
    { id: "salyangoz", soz: "Salyangozlar marulu bitirdi. Yavaş dedikleri buymuş, bir gecede.", care: "Karığa kum ve kül döktür", tl: 260, mevsim: "yaz", oldu: "Kül döküldü. Salyangozlar yan bostana geçti. Yan bostan da bize kül önerdi.", boyle: "Marul kalmadı, sıra naneye geldi. Artık çaya salyangoz ortağız." },
    { id: "soba", soz: "Soba tüttü. Salon dizideki rüya sahnesine döndü, yönetmen “Durun!” dedi.", care: "Bacayı temizlet", tl: 420, mevsim: "kis", oldu: "Baca temizlendi. İçinden bir martı yuvası, bir de 1968 bilyesi çıktı.", boyle: "Evi havalandırmak için dört pencere açtık. Şimdi içerisi dışarıdan temiz ve soğuk." },
    { id: "tahta", soz: "Arka cephede iki tahta atmış. Rüzgâr eserken ev ıslık çalıyor, güzel de çalıyor.", care: "Marangoz çağır", tl: 760, mevsim: "kis", oldu: "Tahtalar çakıldı. Mahalle ıslığı sordu, bir tanesini gevşek bıraktık.", boyle: "Islık uzadı. Köpekler toplandı, kapıda oturup dinliyorlar." },
  ],
  isler: [
    { id: "cumba", ad: "Cumbada otur, sokağa bak", dk: 20, etki: "m5", olur: ["Karşı cumbada biri seni seyrediyordu. İkiniz de başınızı salladınız, perde kapandı.", "Bir çift evin önünde durdu, fotoğraf çekti. Karede sen de varsın, dantel gibi durmuşsun."] },
    { id: "bostan", ad: "Arka bostanı çapala", dk: 40, enerji: 9, acik: true, zar: ["beden", 4], etki: "m4 be1 v1", olmazEtki: "m1 be1",
      olur: ["Üç karık açtın. Komşu duvardan “Biraz yamuk,” dedi. Sonra gelip düzeltti, bir saat kaldı.", "Toprak nemliydi, bir solucan işini senden iyi biliyordu. Yolundan çekildin."],
      olmaz: ["Çapaladığın şey dereotuymuş. “Olsun,” dedi komşu, bir ay boyunca."] },
    { id: "figuran", ad: "Sette perdeyi çek", dk: 30, enerji: 4, saat: [hm(9), hm(20)], etki: "m4 ka1 i1", olur: ["“Doğal çekin,” dediler. Perdeyi on iki kez doğal çektin. On üçüncüde perde bozuldu, onu aldılar.", "Üç saniye göründün. Elin göründü yani. Baha Bey tanıdı: “Bizim el.”"] },
  ],
  veda: "Dördüncü basamak son kez konuştu. {tl} yattı. Baha Bey bir marul verdi, köklü. “Dik,” dedi, “nereye gidersen.”",
};
