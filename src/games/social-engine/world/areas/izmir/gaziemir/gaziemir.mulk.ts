// An airliner that has landed for good, beside the airport: forty seats, twenty tables.
import type { OzelMulk } from "../../mulk.ts";

export const MULK: OzelMulk = {
  id: "gaz.mulk", ad: "Emekli yolcu uçağı", kisa: "emekli uçak", x: 105.5, y: 26.5, yer: "emekli", fiyat: 230000, gelir: 1100, bakan: "gaz.zeliha",
  satilik: [
    "Çimlerin üstünde bir uçak. Kapısında “Satılık, uçmaz” yazıyor. Demek soran olmuş.",
    "Merdiveni dayalı, kapısı açık. İçeride kırk koltuk, hepsi dik konumda.",
    "Bekçi “Son inişini burada yaptı,” dedi. “Kamyonla.”",
  ],
  tamir: [
    { ad: "Gövdeyi yalıt, kapıyı onar", tl: 14000, gun: 8, oldu: "Gövde yalıtıldı, kapı kapanıyor. Kapanınca herkes kemerini arıyor." },
    { ad: "Mutfağı ve masaları kur", tl: 20000, gun: 9, oldu: "Kırk koltuk, yirmi masa. Arkadaki açılır tepsileri söktürmedim. Müşteri çayı oraya istiyor." },
    { ad: "Kokpiti ve ışıkları çalıştır", tl: 28000, gun: 11, oldu: "Kokpit yandı. Düğmelerin hiçbiri bir şey yapmıyor. Herkes hepsine basıyor." },
  ],
  hafta: [
    "Cam kenarı için tartışma çıktı. Dışarısı otopark.",
    "Uçmaktan korkan bir bey her gün geldi. Beşinci gün kemerini çözdü.",
    "Bir doğum günü kokpitte kutlandı. Mumlar üflendi, ışıklar söndü, alkış koptu. Arkadakiler iniş sandı.",
  ],
  dertler: [
    { id: "su", soz: "Kanadın dibinden su giriyor. 12F’de oturan şemsiye açtı.", care: "Gövdeyi mastikle", tl: 520, oldu: "Su kesildi. 12F şimdi en çok istenen yer. Hikâyesi var.", boyle: "Arka sıralar ıslandı. Müşteri öne toplandı, uçağın burnu ağırlaştı." },
    { id: "anons", soz: "Anons kendi kendine konuşuyor. “Sarsıntı bekliyoruz,” dedi, herkes çorbasını tuttu.", care: "Anonsu onart", tl: 430, oldu: "Anons düzeldi. Müşteri alışmış, “Kaptan bir şey demeyecek mi?” diyor.", boyle: "Anons durmadan iniş veriyor. Müşteri hesabı ödeyip iniyor." },
    { id: "kaydirak", soz: "Acil çıkış kaydırağı açıldı. Toplayamıyorum, kuyruk var.", care: "Kaydırağı toplat", tl: 560, oldu: "Kaydırak toplandı. Bir dilekçe geldi, altında kırk imza. En büyüğü elli iki yaşında.", boyle: "Kaydırak söndü, kapı açık kaldı. İçerisi rüzgârlı. Gerçekçi diyorlar." },
  ],
  isler: [
    { id: "cam", ad: "Cam kenarında otur", dk: 20, etki: "m4", olur: ["Dışarıda gerçek bir uçak kalktı. Senin pencerenden siz iniyormuşsunuz gibi göründü.", "Tepsiyi açtın, çayı koydun. Bir damla bile sallanmadı. Hayatının en iyi uçuşu."] },
    { id: "servis", ad: "Koridorda servis yap", dk: 40, enerji: 8, zar: ["karizma", 4], etki: "m5 ka2", olmazEtki: "m1 ka1",
      olur: ["“Çay mı, kahve mi?” dedin. Kırk kişi aynı anda kulaklığını çıkardı. Kulaklık yoktu.", "Koridor dar, tepsi geniş. Kimsenin dirseğine değmeden sona vardın."],
      olmaz: ["Tepsi baş üstü dolabına takıldı. İçinden yıllar öncesinden bir ceket düştü, üstüne de çay."] },
    { id: "kaptan", ad: "Kokpitten anons yap", dk: 15, etki: "m5 ka1", olur: ["“Sayın yolcular, irtifamız sıfır.” Bütün gövde güldü.", "“Sol tarafınızda otopark,” dedin. Herkes baktı. Biri arabasını gördü, sevindi."] },
  ],
  veda: "Merdivenden son kez indin, kimse karşılamadı. {tl} yattı. Kokpitin bir düğmesi cebinde kalmış. Basıyorsun, bir şey olmuyor.",
};
