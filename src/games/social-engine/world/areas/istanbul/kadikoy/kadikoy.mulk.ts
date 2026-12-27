// The rehearsal rooms on the corner of the lane: what a quarter with four bands to a staircase cannot do without.
import type { OzelMulk } from "../../mulk.ts";

export const MULK: OzelMulk = {
  id: "kad.mulk", ad: "Prova Stüdyosu", kisa: "prova stüdyosu", x: 85.5, y: 20.5, yer: "kad.prova", fiyat: 310000, gelir: 1300, bakan: "kad.serkan",
  satilik: [
    "Kapıda “Satılık stüdyo, komşular dâhil değil” yazıyor. Telefonun son hanesini davul titreşimi düşürmüş.",
    "İçeriden aynı şarkının girişi geliyor. On dakikada dört kere başladı, hiç bitmedi.",
    "Basamakta bir gitarist oturuyor. “Sen mi alacaksın? Saatini ucuzlat,” dedi, daha almadan.",
  ],
  tamir: [
    { ad: "Duvarlara ses yalıtımı yaptır", tl: 16000, gun: 7, oldu: "Duvarlar kaplandı. Üst kattaki teyze kapıya geldi: “İyi misiniz? Sesiniz çıkmıyor.”" },
    { ad: "Davulu ve anfileri yenile", tl: 22000, gun: 5, oldu: "Yeni davul geldi. Denemek için dört saat çaldım. Deneme bitti, sonra dört saat daha çaldım." },
    { ad: "Kayıt odası kur", tl: 34000, gun: 14, oldu: "Kayıt odası hazır. İlk kayıtta en güzel çıkan ses, çaycının “Boşları alayım,” demesi." },
  ],
  hafta: [
    "Üç grup kuruldu, dört grup dağıldı. Dağılanların solisti aynı.",
    "Cuma gecesi iki grup aynı saate yazılmış. Birlikte çaldılar, şimdi beş kişi fazla bir grup var.",
    "Bir düğün orkestrası üç gün kapandı. Çıkarken metalci olmuşlardı.",
  ],
  dertler: [
    { id: "komsu", soz: "Üst komşu süpürge sapıyla eşlik ediyor. Ritmi bozuk, gruplar şikâyetçi.", care: "Tavanı bir kat daha kaplat", tl: 900, oldu: "Tavan kaplandı. Komşu bir hafta sonra süpürgesiyle kapıda belirdi: “Ben alışmıştım.”", boyle: "Komşu dilekçe vermiş. Akşam dokuzdan sonra yalnız fısıltıyla metal çalınıyor." },
    { id: "zil", soz: "Zillerden biri çatladı. Her vuruşta tencere kapağı düşmüş gibi.", care: "Zili değiştir", tl: 420, oldu: "Yeni zil takıldı. Eskisini lokanta istedi, pilavın üstüne tam oturuyor.", boyle: "Çatlak zili bir grup sevdi, adına “Kadıköy tınısı” dediler. Öbürleri başka stüdyoya geçti." },
    { id: "priz", soz: "Üç anfi, bir ısıtıcı, bir çaydanlık aynı prizde. Çay kaynayınca solo kesiliyor.", care: "Elektrikçi çağır", tl: 540, oldu: "Hat ayrıldı. Artık çay da solo da yarım kalmıyor.", boyle: "Sigorta attı. Konserden önceki son provayı mumla yaptılar. Romantik çıktı, metal grubuydu." },
  ],
  isler: [
    { id: "dinle", ad: "Kapının dibinde dinle", dk: 20, etki: "m4", olur: ["Giriş, giriş, giriş, kavga, giriş. Kavganın ritmi daha iyiydi.", "Bir an her şey yerine oturdu. İçeridekiler de şaşırdı, durdular."] },
    { id: "davul", ad: "Boş saatte davula otur", dk: 30, enerji: 8, zar: ["beden", 5], etki: "m6 be1 ka1", olmazEtki: "m1",
      olur: ["İki dakika aynı vuruşu tuttun. Serkan kapıdan başını uzattı, bir şey demedi. Davulcu için bu alkıştır.", "Kollar başka, ayaklar başka çaldı. Dördüncü ölçüde sokağın köşesinde buluştular."],
      olmaz: ["Baget elinden fırladı, çaydanlığı buldu. Serkan: “O da bir ses.”"] },
    { id: "ilan", ad: "Grupların ilanını as", dk: 15, etki: "m2 so1 i1", olur: ["“Basçı aranıyor” yazan kâğıdı astın. Altından geçen yılın aynı kâğıdı çıktı, onun altından öncekinin.", "Asarken iki kişi sordu. İkisi de davulcu. Kimse davulcu aramıyor."] },
  ],
  veda: "Anahtarı verdin, {tl} yattı. Serkan bir kere zile vurdu, ses sönene kadar kimse konuşmadı.",
};
