// A horse at the racecourse, by the name of Geç Kalan.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "buc.mulk", ad: "“Geç Kalan” adlı yarış atı", kisa: "yarış atı", x: 17.2, y: 20.5, yer: "ahir", fiyat: 115000, gelir: 640, bakan: "buc.ferdi",
  satilik: [
    "Üç yaşında, doru, adı “Geç Kalan”. Satıcı “Adına bakma,” dedi. At kapıya en son geldi.",
    "Ahır kapısında “Satılık” yazıyor. At kâğıdın yarısını yemiş, “Satı” kalmış.",
    "At sana baktı, sen ata. İlk göz kaçıran satıcı oldu.",
  ],
  tamir: [
    { ad: "Nalbanda ve veterinere göster", tl: 5000, gun: 6, oldu: "Nallar çakıldı, dişler törpülendi. Veteriner “Bu atın tek derdi sabahlar,” dedi. Bilmez miyim." },
    { ad: "Antrenör tut", tl: 9000, gun: 14, oldu: "Antrenör geldi. Kronometreye baktı, ata baktı, kronometreyi salladı. Umutluyuz." },
    { ad: "Jokeyi ve yarış kaydını ayarla", tl: 14000, gun: 10, oldu: "Kayıt tamam, jokey geldi. Kırk sekiz kilo, yarısı özgüven." },
  ],
  hafta: [
    "Cumartesi ikinci geldi. Birinciyle arasında burun farkı var. Uzun burun öbürününmüş.",
    "Dördüncü oldu ama en güzel o koştu. Tribün öyle dedi, sen de.",
    "Yarıştan sonra şekerini istedi. Kaçıncı olduğunu sormadı.",
  ],
  dertler: [
    { id: "keci", soz: "Geç Kalan ahırdan çıkmıyor. Yandaki keçiyi istiyor.", care: "Keçiyi de al", tl: 360, oldu: "Keçi geldi, at çıktı. Antrenör alışkanlıkla keçiye de süre tuttu.", boyle: "At küstü, üç yarış kaçtı. Keçinin fiyatı arttı." },
    { id: "nal", soz: "Sağ ön nalı düştü. Bulan, pazarda uğur diye satıyor.", care: "Nalbandı çağır", tl: 300, oldu: "Yeni nal çakıldı. Eskisini sana verdiler. Uğuru bilinmez, ağırlığı tamam.", boyle: "Nalsız koştu, sonuncu geldi. Nalı satan bu hafta kazançlı." },
    { id: "yem", soz: "Yem çuvalları karışmış. Koşacağına kilo alıyor, keyfi yerinde.", care: "Yemini ayarlat", tl: 280, oldu: "Yemi düzeldi. Bir hafta sana eskisi gibi bakmadı, sonra unuttu.", boyle: "Kolan iki delik ilerledi. Jokey merdivenle biniyor." },
  ],
  isler: [
    { id: "oksa", ad: "Boynunu okşa", dk: 15, etki: "m4 v1", olur: ["Burnunu avucuna koydu. Sıcak, yumuşak, şeker arıyor.", "Kulağını çevirdi, seni dinledi. Anlattığına hak verir gibi başını salladı."] },
    { id: "izle", ad: "Sabah koşusunu izle", dk: 30, saat: [hm(5, 30), hm(9)], etki: "m5 zi1", olur: ["Sisin içinden önce sesi geldi, sonra kendisi. Kronometre ondan sonra.", "Antrenör “Bugün iyi,” dedi. Dün de demişti. Bugün daha yavaş dedi."] },
    { id: "padok", ad: "Yarıştan önce yanında yürü", dk: 45, enerji: 8, saat: [hm(12), hm(19)], zar: ["karizma", 5], etki: "m7 i1 ka1", olmazEtki: "m1",
      olur: ["İpini sen tuttun. Tribünden biri atı alkışladı, biri seni.", "Son düzlükte açıldı. Adı Geç Kalan, kendisi tam zamanında."],
      olmaz: ["Kapılar açıldı, at tribüne baktı, tribün ona. Güzel bir andı. Öbürleri gitti."] },
  ],
  veda: "Geç Kalan römorka bindi, başını çevirip baktı. {tl} yattı. Keçi arkadaki yolcu koltuğunda.",
};
