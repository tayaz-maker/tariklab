// A hundred and eighty mandarin trees by the sea at İnciraltı.
import type { OzelMulk } from "../../mulk.ts";

export const MULK: OzelMulk = {
  id: "bal.mulk", ad: "İnciraltı’nda mandalina bahçesi", kisa: "mandalina bahçesi", x: 30.6, y: 20.5, yer: "mandalina", fiyat: 260000, gelir: 1180,
  aylar: [1.9, 1.1, 0.6, 0.6, 0.7, 0.6, 0.5, 0.5, 0.7, 1.2, 1.9, 2], bakan: "bal.yekta",
  satilik: [
    "Telin üstünden bir dal sarkmış, ucunda bir mandalina, mandalinada “Satılık” etiketi.",
    "Yüz seksen ağaç, bir kuyu, bir kulübe. Yekta Bey “Ağaçlar benden genç,” dedi, “ama daha ağırbaşlı.”",
    "Denizden gelen rüzgâr bahçeden geçince kokusunu değiştiriyor. Satıcı bunu da fiyata koymuş.",
  ],
  tamir: [
    { ad: "Kuyuyu ve sulamayı onar", tl: 12000, gun: 7, oldu: "Kuyu açıldı, su tatlı. İçinden bir kova çıktı, kovanın içinden bir kurbağa. O da işe başladı." },
    { ad: "Ağaçları budat, aşılat", tl: 18000, gun: 12, oldu: "Aşılar tuttu. Ağacın birinde hem mandalina hem limon var. Hangisi olacağına karar verememiş." },
    { ad: "Paketleme kulübesi kur", tl: 26000, gun: 10, oldu: "Kulübe bitti. İlk sandık Ankara’ya gitti. Üstüne “Güneş burada” yazdım." },
  ],
  hafta: [
    "Kırk sandık gitti. Kırk birincisi kulübede yendi, kabuklar kanıt.",
    "Dallar boşaldıkça ağaçlar doğruldu. Bahçe sabahleyin gerinmiş gibi duruyor.",
    "Reçelci hanımlar beş kasa aldı, üç kavanoz bıraktı. Kârlı taraf belli değil.",
  ],
  dertler: [
    { id: "don", soz: "Gece ayaz var diyorlar. Ağaçlar da duymuş, yapraklarını topluyor.", care: "Bahçeye ısıtıcı kur", tl: 820, mevsim: "kis", oldu: "Sabaha kadar soba yandı. Ağaçlar terledi. Komşu itfaiyeyi aradı, onlar da oturup mandalina yedi.", boyle: "Ayaz vurdu, alt sıra karardı. Kalanını sabuncuya verdik." },
    { id: "su", soz: "Kuyu çekildi. Kurbağa bavulunu topluyor.", care: "Kuyuyu derinleştir", tl: 760, mevsim: "yaz", oldu: "Su geldi. Kurbağa vazgeçti, geceleyin bütün bahçeye anlattı.", boyle: "Yapraklar kıvrıldı. Geçen her buluta selam veriyoruz." },
    { id: "sinek", soz: "Meyve sineği gelmiş. Mandalinanın en güzelini seçiyorlar. Zevkleri iyi.", care: "Tuzak astır", tl: 460, oldu: "Tuzaklar asıldı. Sinekler çitin öbür yanında toplandı, durum değerlendiriyorlar.", boyle: "Sandıkların yarısı döndü. Alıcı not yazmış: “İçinde biri oturuyor.”" },
    { id: "gece", soz: "Geceleri mandalina eksiliyor. Kabuklar düzgün bir sıra hâlinde denize gidiyor.", care: "Bekçi köpeği al", tl: 380, mevsim: "kis", oldu: "Köpek işe başladı. Hırsız da köpek çıktı. Şimdi ikisi birlikte bekliyor.", boyle: "İki sıra ağaç boşaldı. Kabukların izini sürdüm, kendi kulübeme çıktı." },
  ],
  isler: [
    { id: "gez", ad: "Ağaçların arasında gez", dk: 20, etki: "m4 v1", olur: ["Bir yaprağı ovdun, parmakların akşama kadar bahçe koktu.", "Ağaçlar sıra sıra, gölgeleri sıra sıra. Sen sırayı bozdun, kimse bir şey demedi."] },
    { id: "topla", ad: "Mandalina topla", dk: 40, enerji: 9, mevsim: "kis", acik: true, etki: "m4 be1 t6", olur: ["Bir sandığa, bir ağza. Sandık yine de doldu.", "Dalın ucundaki son taneyi bıraktın. “Kuşun payı,” dedi Yekta Bey, “bildin.”"] },
    { id: "capa", ad: "Kökleri çapala", dk: 40, enerji: 11, mevsim: "yaz", acik: true, zar: ["beden", 5], etki: "m3 be2", olmazEtki: "m1 be1",
      olur: ["Yirmi ağacın dibini açtın. Toprak nefes aldı, sen de verdin.", "Çapa bir taşa değmedi. Yekta Bey sayıyordu, şapkasını çıkardı."],
      olmaz: ["Çapa taşa vurdu, taş çapaya. Üçüncü ağaçta taşla tanış oldunuz."] },
  ],
  veda: "Bahçe kapısı gıcırdadı, bir mandalina düştü. {tl} yattı. Mandalinayı sana verdiler, kapıyı ona.",
};
