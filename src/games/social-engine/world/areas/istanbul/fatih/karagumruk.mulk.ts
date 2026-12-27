// The coffee house in which the quarter settles its affairs: whoever owns it pours for both sides, and mends the chairs of both.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "kgm.mulk", ad: "Pas Kahvesi’nin tapusu", kisa: "eski kahve", x: 56.3, y: 9.5, yer: "kgm.mulk", fiyat: 340000, gelir: 1450,
  aylar: [1.15, 1.15, 1.1, 1, 0.9, 0.8, 0.8, 0.8, 1, 1.1, 1.15, 1.1], bakan: "kgm.fikri",
  satilik: [
    "On iki masa, elli sandalye, bir soba. Fikri Abi “Bir de sessizlik var,” dedi, “o demirbaş.”",
    "Duvarda “Kumar oynanmaz” yazıyor. Altında bir çivi izi, onun altında bir çivi izi daha. Levha çok inip çıkmış.",
    "Satan adam kapıda bekliyor, içeri girmiyor. “Girersem kalırım,” dedi. “Otuz yıl önce de öyle oldu.”",
  ],
  tamir: [
    { ad: "Sandalyeleri ve camı yenile", tl: 18000, gun: 6, oldu: "Elli sandalye sağlam. Fikri Abi ikisini kırık bıraktı: “Acelesi olan orada oturur, işi çabuk biter.”" },
    { ad: "Ocağı ve havalandırmayı yap", tl: 24000, gun: 8, oldu: "Duman gitti. Otuz yıllık müşteri karşısındakini ilk kez gördü, elini uzattı, tanıştılar." },
    { ad: "Arka salonu ve bahçeyi aç", tl: 38000, gun: 11, oldu: "Bahçe açıldı. İki taraf iki ayrı masada, ortada bir incir. İncir ikisine de meyve veriyor." },
  ],
  hafta: [
    "Dört yüz çay gitti. İki yüzü konuşulurken, iki yüzü susulurken. Susulanlar daha koyu istendi.",
    "Bir nişan bozuldu, iki ortaklık kuruldu, bir borç silindi. Hepsi aynı masada, aynı muşambada.",
    "Bir akşam herkes erken kalktı. Kimse sebebini söylemedi. Kaşıkları saydık, tamamdı.",
  ],
  dertler: [
    { id: "cam", soz: "Gece cam inmiş. Taşın üstünde not yok, demek ki yanlış cam.", care: "Camı taktır, kepenk yaptır", tl: 780, oldu: "Cam takıldı. Ertesi sabah kapıda bir kutu baklava vardı, notlu: “Yanlış cam.”", boyle: "Naylon gerdik. Rüzgâr çıkınca naylon konuşuyor, herkes ona kulak veriyor." },
    { id: "veresiye", soz: "Veresiye defteri doldu. Kapağın içine de yazdım, masaya geçtim.", care: "Defteri kapat, yarısını sil", tl: 520, oldu: "Yarısını sildin. Silinenler de geldi, silinmeyenler de. Bu hafta herkes peşin içti.", boyle: "Deftere “sonra” yazan yeni bir sayfa açıldı. İlk satır benim." },
    { id: "ruhsat", soz: "Zabıta geldi. Levha küçükmüş, yangın tüpü büyükmüş, kedi kayıtsızmış.", care: "Eksikleri tamamla", tl: 640, oldu: "Levha büyüdü, tüp küçüldü. Kedi kayda geçti: “Bekçi, tekir.”", boyle: "Üç gün kapandık. Müşteri kapının önünde oturdu, çayını evden getirdi." },
    { id: "soba", soz: "Soba çekmiyor. Herkes paltoyla oturuyor, kimin cebinde ne var belli olmuyor.", care: "Sobayı ve boruyu yenile", tl: 460, mevsim: "kis", oldu: "Soba yandı, paltolar asıldı. Kahve iki derece ısındı, sohbet beş.", boyle: "Bu hafta çay ısınmak için içildi. İçen elini bardaktan çekmedi, bardak da şikâyetçi değil." },
  ],
  isler: [
    { id: "kose", ad: "Soba başında otur", dk: 20, etki: "m3 zi1", olur: ["Kimse sana bakmadı. Burada bu bir iltifattır, ikinci çay da geldi.", "İki adam bir saat sustu. Biri kalkarken “Anlaştık,” dedi. Neyde, sormadın."] },
    { id: "ocak", ad: "Ocağa geç, çayları sen koy", dk: 40, enerji: 7, saat: [hm(16), hm(24)], zar: ["karizma", 5], etki: "m4 ka1 so1 i1", olmazEtki: "m-1 so1",
      olur: ["İki tarafa da aynı dakikada, aynı renk çay verdin. Fikri Abi derin bir nefes aldı.", "“Demli mi olsun?” dedin. “Sen bilirsin,” dediler. İkisine de güvenmişler, sana da."],
      olmaz: ["Bir masaya önce verdin. Öbür masa çayı değil, sırayı konuştu yarım saat."] },
    { id: "defter", ad: "Veresiye defterine bak", dk: 25, enerji: 3, etki: "m3 zi1 v1", olur: ["Bir sayfada tek satır: “Rahmetli, kapandı.” Yanına bir çay çizmişler.", "Çocukluğunun bakkal defteri gibi. Rakamlar küçük, isimler büyük."] },
  ],
  veda: "Bardakları son kez dizdin, sayı tamdı. {tl} yattı. Fikri Abi elini sıktı, uzun: “Kapı açık. Otur demem, oturursun.”",
};
