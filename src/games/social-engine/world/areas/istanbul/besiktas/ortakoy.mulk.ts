// A potato stand by the mosque and the bridge, where nobody has ever said that that was enough.
import type { OzelMulk } from "../../mulk.ts";
import { hm } from "../../../../core/time.ts";

export const MULK: OzelMulk = {
  id: "ort.mulk", ad: "Köz Patates", kisa: "kumpirci", x: 57.2, y: 9.5, yer: "ort.mulk", fiyat: 380000, gelir: 1650,
  aylar: [0.7, 0.75, 0.9, 1.1, 1.2, 1.2, 1.2, 1.2, 1.1, 1, 0.85, 0.8], bakan: "ort.yusuf",
  satilik: [
    "Yan yana sekiz kumpirci, sekizi de sana aynı anda “Buyur abi,” dedi. Satılık olan susandı.",
    "Kâğıtta “Fırınıyla, kabıyla, sırasıyla” yazıyor. Sırası yandakine kaymış, onu da geri vereceklermiş.",
    "Yusuf Usta bir patatesi avucunda tarttı. “Üç yüz elli gram. Dükkân da bunun kadar bir şey işte.”",
  ],
  tamir: [
    { ad: "Köz fırınını yenile", tl: 17000, gun: 5, oldu: "Fırın geldi. İlk patates içi pamuk, dışı kâğıt. Ağlayacaktım, tereyağı koydum." },
    { ad: "Soğutmalı tezgâh al", tl: 26000, gun: 6, oldu: "Tezgâh kuruldu, yirmi iki çeşit yan yana. Bir müşteri yirmi ikisini de istedi. Patates görünmüyor, varlığını biliyoruz." },
    { ad: "Önüne deniz tarafında masa koy", tl: 40000, gun: 11, oldu: "Masalar kondu. Köprü, cami, kumpir. Fotoğraf çekmeyen kalmadı, yiyen de arada çıkıyor." },
  ],
  hafta: [
    "Dört yüz kumpir gitti. Üç yüz doksanı “Az mısır olsun,” dedi, hepsine çok koyduk.",
    "Bir düğün alayı iskeleden indi. Gelin duvağıyla kumpir yedi. Duvakta hâlâ bir zeytin var.",
    "Yan tezgâhla yarış yapıldı, kim daha yüksek dolduracak diye. Martı hakemlik etti, ikisini de aldı.",
  ],
  dertler: [
    { id: "patates", soz: "Bu hafta patates küçük geldi. Malzeme sığmıyor, kaşık dik durmuyor.", care: "Başka toptancıdan iri patates al", tl: 480, oldu: "İri patates geldi. Birini iki kişi yedi, üçüncüsüne yer ayırdılar.", boyle: "Müşteri iki tane istiyor, bir para veriyor. “Küçüktü,” diyor, haklı." },
    { id: "marti", soz: "Bir martı müşteriyi ezberledi. Fotoğraf çekerken geliyor, o an kimse kumpire bakmıyor.", care: "Masalara gölgelik koydur", tl: 540, mevsim: "yaz", oldu: "Gölgelik kondu. Martı şimdi masanın altından yürüyerek geliyor, terbiyeli.", boyle: "Sekiz kumpir havalandı. Martı uçamıyor artık, iskelede yatıyor, mutlu." },
    { id: "ses", soz: "Yandaki yeni birini tutmuş, sesi köprüden dönüyor. Müşteri sesin geldiği yere gidiyor.", care: "Hoparlör al, sen de seslen", tl: 390, oldu: "İki ses üst üste binince ezgi çıktı ortaya. İki tezgâhın önü de doldu.", boyle: "Bu hafta bizim müşteri “Karşı kıyıdan duyduk,” diye ona gitti." },
    { id: "ayaz", soz: "Kıyıda ayaz var. Tereyağı erimiyor, müşteri de.", care: "Masalara ısıtıcı al", tl: 760, mevsim: "kis", oldu: "Isıtıcılar yandı. Müşteri kumpiri bitirdi, kalkmadı. Kediler de sıraya girdi.", boyle: "Hafta boyunca on bir kumpir. Dokuzunu biz yedik." },
  ],
  isler: [
    { id: "kiyi", ad: "Köprüye karşı bir kumpir ye", dk: 20, etki: "m4 t12", olur: ["Kaşık ortada dik durdu. Köprüyle yan yana baktın, ikisi de ayakta.", "Son lokmada patatesi buldun. Oradaymış, sabırla beklemiş."] },
    { id: "doldur", ad: "Tezgâhta kumpir doldur", dk: 40, enerji: 7, saat: [hm(11), hm(24)], zar: ["karizma", 4], etki: "m4 ka2 i1", olmazEtki: "m1 ka1",
      olur: ["“Ne olsun?” dedin. “Sen bilirsin,” dediler. Bu işin en zor siparişini tutturdun.", "Mısırı, zeytini, sosisi tek harekette. Yusuf Usta “Elin alışmış,” dedi, on birincisinde."],
      olmaz: ["Üstüne üstlük, onun da üstüne. Kumpir devrildi, ortaya salata çıktı. Salata diye sattılar."] },
    { id: "seslen", ad: "Yoldan müşteri çağır", dk: 25, enerji: 4, etki: "m3 ka1 so1", olur: ["“Aç mısınız?” dedin. “Değiliz,” dediler. “Olursunuz,” dedin. Dönüşte geldiler.", "Sekiz tezgâhın önünden geçen aileyi sen durdurdun. Baba “Pes,” dedi, dört tane istedi."] },
  ],
  veda: "Fırının kapağını son kez kapattın, elin sıcak kaldı. {tl} yattı. Yandaki tezgâhlar ilk defa bir ağızdan sustu.",
};
