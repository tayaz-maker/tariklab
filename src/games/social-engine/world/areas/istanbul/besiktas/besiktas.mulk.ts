// The breakfast place in the lane, where people wait for a table and quarrel about eggs.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "bes.mulk", ad: "Kahvaltıcılar Sokağı’nda İki Yumurta", kisa: "kahvaltıcı", x: 48.3, y: 9.5, yer: "bes.mulk", fiyat: 440000, gelir: 1850, bakan: "bes.nazli",
  satilik: [
    "Kapıdaki kâğıtta “Devren satılık, sıra dâhil” yazıyor. Sırada on dört kişi var, hiçbiri alıcı değil.",
    "Nazlı Usta tavayı bırakmadan konuştu: “Alacaksan al. Soğuyor.” Dükkân mı yumurta mı, sormadın.",
    "Menünün en altında “Dükkân” yazıyor, karşısında fiyatı. Domatesli menemenle aynı punto.",
  ],
  tamir: [
    { ad: "Ocakları ve bacayı yenile", tl: 20000, gun: 6, oldu: "Altı göz ocak birden yandı. Yan masadan “Günaydın,” diye bağırdılar. Saat ikiydi." },
    { ad: "Mutfağı büyüt", tl: 32000, gun: 9, oldu: "Mutfak büyüdü. Artık iki kişi yan yana durabiliyoruz. Yirmi yıldır ilk kez birinin arkasını değil yüzünü görüyorum." },
    { ad: "Sokağa masa ruhsatı al", tl: 46000, gun: 14, oldu: "Ruhsat geldi. Sekiz masa sokağa çıktı. Zabıta ölçtü, oturdu, serpme istedi." },
  ],
  hafta: [
    "Pazar sırası köşeyi döndü. Sıradakiler tanıştı, bir çift ikinci masayı birleştirdi, bizde evlenecekler.",
    "Maç günüydü. Bin iki yüz yumurta kırıldı, bir de kalp. Skor kötüydü.",
    "“Menemen soğanlı mı olur?” diye bir masa ikiye bölündü. İki tavaya iki menemen, hesap bir.",
  ],
  dertler: [
    { id: "sogan", soz: "Soğancı ile soğansızcı aynı saatte geliyor. Dün masalar birbirine laf attı.", care: "İki ayrı tava, iki ayrı köşe kur", tl: 420, oldu: "Köşeler kuruldu. Ortada bir masa boş, oraya kararsızlar oturuyor.", boyle: "Soğansızcılar karşı dükkâna geçti. Tabelaya “Soğansız” yazmışlar, kocaman." },
    { id: "baca", soz: "Üst kat sucuk kokusuna uyanıyormuş. Diyetteymiş. Dilekçesinde üç kere geçiyor.", care: "Bacayı uzat", tl: 860, oldu: "Baca çatıya çıktı. Üst kat diyeti bıraktı, sebebi artık yokmuş, aşağı indi.", boyle: "Belediye geldi, ocağın yarısını kapattı. Üst kat pencereden zafer işareti yaptı, elinde ekmek vardı." },
    { id: "cay", soz: "Çay bardakları eksiliyor. Bir müşterinin evinde altılı takım görmüşler, bizden.", care: "Altı düzine bardak al", tl: 340, oldu: "Bardaklar geldi, dibine isim yazdırıldı. Evlerdeki takımların da kime ait olduğu belli oldu.", boyle: "Çayı kavanozda verdik. Moda sandılar, fotoğrafını çektiler, kavanozları da götürdüler." },
  ],
  isler: [
    { id: "otur", ad: "Cam kenarında çay iç", dk: 15, etki: "m3 t2", olur: ["Sokakta herkes birinin tabağına bakarak yürüyor. Seninkine de baktılar, yalnız çaydı, üzüldüler.", "Bir çocuk değil, bir amca cama yüzünü dayadı. İçeride karısı el salladı: “Gel, sıra bizde.”"] },
    { id: "tava", ad: "Sabah tavanın başına geç", dk: 45, enerji: 10, saat: [hm(6), hm(14)], zar: ["beden", 5], etki: "m4 be1 ka1 i1", olmazEtki: "m-1 be1",
      olur: ["Kırk yumurta, bir kabuk bile yok. Nazlı Usta başını sallamadı ama tuzu sana bıraktı.", "Tavayı salladın, menemen döndü, yerine oturdu. İki masa alkışladı, biri bahşiş attı."],
      olmaz: ["Yumurta tavanın dışına kırıldı. Tava da şaşırdı. “Sahanda değil, sahada,” dedi Usta."] },
    { id: "sira", ad: "Kapıda sırayı yönet", dk: 30, enerji: 6, saat: [hm(8), hm(15)], etki: "m3 ka1 so1", olur: ["“Dört kişi?” “Üç buçuk.” Kucaktakine yastık buldun, sıra güldü.", "Listeye on sekiz isim yazdın. On sekizinci Ayşe’yi çağırınca dört kişi kalktı."] },
  ],
  veda: "Son tavayı sen yıkadın. {tl} yattı. Nazlı Usta önlüğü katladı, eline iki yumurta verdi. Çiğ. “Evde pişirirsin.”",
};
