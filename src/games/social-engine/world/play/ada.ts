// The words of the islands: what one sees from the carriage, a horse called Boncuk who knows a pocket with a carrot in it, the winter the stables were
// shut, the quiet machines that came after; and of a night spent away from one's own bed, there or anywhere else (sim/play/ada.ts).

/** What goes by on the short round and on the long one. */
export const YOLDA: Record<"kucuk" | "buyuk", [string, string][]> = {
  kucuk: [
    ["Saatli meydan", "Saat on dakika geri. Adada kimse düzeltmemiş, kimse de geç kalmamış."],
    ["Beyaz kubbeli otel", "Kubbeler güneşi almış, vermiyor. Balkonda biri gazete okuyordu. Gazete de otel yaşındaydı."],
    ["Begonvilli sokak", "Begonviller yola taşmış. At başını eğip geçti, arabacı da. Sen çiçekle geldin."],
    ["Köşkler", "Bahçeler sıra sıra. Birinde üç kedi, bir piyano. Piyanonun kapağı kapalıydı, kedilerin değil."],
    ["Oymalı saçak", "Marangoz saçağa öyle işlemiş ki evin altı üstünden utanmış, hiç boyanmamış."],
    ["Bisikletçiler", "Bir aile dört bisiklet kiraladı. Üçü gidiyor, dördüncüsü düşünüyor."],
    ["İki kilise, bir cami", "Çan çaldı, ezan okundu, vapur öttü. Üçü de sırasını bildi."],
    ["Deniz aralığı", "İki köşkün arasından deniz bir göründü, bir kayboldu. Arabacı “Utangaçtır,” dedi."],
  ],
  buyuk: [
    ["Lunapark Meydanı", "Adı lunapark, dönme dolabı yok. Yokuşa bakan herkesin başı zaten dönüyor."],
    ["Aya Yorgi’nin altı", "Çalılara bin renk ip bağlanmış. Her ip bir dilek. Rüzgâr hepsini birden okuyor."],
    ["Dil Burnu", "Çamlar denize kadar inmiş, ayaklarını sokmuş. Koku ikisinin de."],
    ["Yörükali", "Yazın havlu serecek yer yok. Kışın havlu serecek kimse yok. Kum aynı kum."],
    ["Eski yetimhane", "Ahşap, koca, boş. Pencereleri saymaya başladın, bitmedi. At burada yavaşladı, kimse dehlemedi."],
    ["Viranbağ", "Bağ yok, viran var. Adının hakkını veren tek yer burası."],
    ["Âşıklar Yolu", "Bir çift kavga ediyordu. Faytonu görünce el ele tutuştular. Sen geçince bıraktılar."],
    ["Üç mezarlık", "Üç dinin mezarlığı yan yana. Adanın en sessiz komşuları, en az şikâyet edeni."],
    ["Karşı kıyı", "Karşıda bloklar dizili. Buradan bakınca kimse içinde trafik olduğuna inanmaz."],
    ["Küçük ada", "Karşıdaki küçük adada üç ışık, bir köpek sesi. Su ikisini de getirdi."],
    ["Çam tüneli", "Yolun üstü kapandı. Bir dakika kimse konuşmadı. At konuştu, o da kısa kesti."],
    ["Ahırların önü", "Boncuk evini gördü, hızlandı. Mesai bitimini o da biliyor."],
  ],
};
export const FAYTON = {
  not: "Tarife tahtada. Boncuk da okuyor, “büyük tur” denince bir kulağını çeviriyor.",
  bitti: "Adayı ezberledin. Arabacı arkaya oturdu: “Sen anlat, ben bakayım.”",
  defter: "Defter doldu. Arabacı dizgini bir dakika sana verdi. Boncuk fark etti, belli etmedi.",
  yuru: [
    "Yokuşta indin, yürüdün. Boncuk dönüp baktı, bir şeyi not etti.",
    "Yokuşta sen indin, arabacı da indi. Boş arabayı çeken at ikinizden önce çıktı, tepede bekledi.",
    "Yanında yürüdün. Nefesi seninkinden düzenliydi. Hangi birinizin yorulduğu tepede belli oldu.",
  ],
  pay: [
    "Arabayı bir balayı çiftiyle paylaştın. Fotoğraflarının hepsinde ortadasın.",
    "Karşına üç teyze oturdu. Tur bitene kadar sana üç kız gösterdiler, biri evliymiş.",
    "Bir turist aile bindi. Baba atın adını sordu, sen söyledin, bütün ada “Bondjuk” diye inledi.",
    "Yanına bir kedi atladı. Payına düşeni istemedin.",
  ],
  havuc: [
    ["Boncuk havucu aldı, seni almadı. Tanışma böyle başlar.", "Havucu verdin. Elini saydın, beş parmak. İyi anlaştınız."],
    ["Boncuk seni uzaktan tanıdı. Daha doğrusu cebini.", "Kulaklar öne geldi. Arabacı “Bana yapmaz,” dedi, biraz da kırgın."],
    ["Başını omzuna koydu. Ağırdı. Kıpırdamadın.", "Havucu ikiye böldün. Yarısını sana doğru itti. Belki düştü, sen öyle say."],
  ],
  // the winter of the stables
  dur: "Ahırlar karantinada, faytonlar durdu. Meydanda yalnız tekerlek izi var, o da yağmur bekliyor.",
  duyuru: "Adalarda ahırlar karantinaya alındı. Fayton seferleri durduruldu. Kediler yola yattı.",
  son: "Adalarda fayton devri kapandı. Atları belediye satın aldı, vapurla birer birer karşıya geçiyorlar.",
  vedaNot: "Arabacı yuları bırakmıyor. Boncuk’un sırası gelmemiş daha. Cebini kokladı, geldiğini anladı.",
  veda: "Alnını okşadın. Bir havucun vardı, hepsini verdin. Vapur kalkarken başını çevirdi. Belki rüzgârdan.",
  ciftlik: "Kamyonun kapağı açıldı, Boncuk bindi, dönüp baktı. Arabacı “Ağlamıyorum, rüzgâr,” dedi. Rüzgâr yoktu.",
  mektup: "Arabacı: Boncuk’un fotoğrafı geldi çiftlikten. Otluyor. Yokuş yok, tarife yok. Kilo da almış, yakışmış.",
  gitti: "Arabacı: Boncuk’u belediye aldı, iyi bakıyorlarmış. Nerede dedim, “kayıtlı” dediler. Yular bende kaldı.",
  bekle: "Elektrikli araçlar yolda diyorlar. Yol da burada, o da onları bekliyor.",
  geldi: "Adalarda elektrikli araçlar çalışmaya başladı. Sessizler. Karşıdan karşıya geçerken iki kere bakın.",
  yeniNot: "Yeni araçlar elektrikli, sessiz. Kediler alışamadı, her seferinde son anda kalkıyorlar.",
  yeni: [
    "Nal sesi yok. Arabacı ara sıra diliyle yapıyor, “Alışkanlık,” diyor.",
    "Yokuşta yavaşladı. “At yorulunca bakardı,” dedi şoför. “Bu yalnız ışık yakıyor.”",
    "Direksiyonun yanında eski bir yular asılı. Sormadın, o da anlatmadı.",
  ],
};

/** A night away from home: the room, one's own place there, a bench at the stop. */
export const YATI = {
  baslik: "Geceyi burada geçir",
  vapur: "Son vapur gitti. Işıkları daha görünüyor. Sen de ona görünüyorsun, dönmüyor.",
  not: "Ev uzak, gece yakın.",
  oda: [
    "Anahtarın ucunda koca bir tahta var, kaybolmasın diye. Tahtayı taşıyan yorgun düşüyor, iyi uyuyor.",
    "Oda küçük, çarşaf sabun kokuyor. Duvarda bir deniz resmi, altında deniz: “Asıl manzara dışarıda.”",
    "Resepsiyondaki deftere adını yazdın. Üstteki satırda da bir Yılmaz varmış. Hep bir Yılmaz varmış.",
  ],
  kendi: ["Kendi kapını açtın. Kendi yastığın, kendi tavanın. Başka bir semtte ev gibi olan tek yer.", "Anahtar bu sefer döndü. Işığı yaktın, ışık da seni bekliyormuş."],
  bank: ["Banka kıvrıldın. Bank buna göre yapılmamış. Bir kedi geldi, o alışkın.", "Çantanı başının altına koydun. Şehir sesini biraz kıstı, tam kapatmadı."],
  sabah: {
    oda: ["Pencereyi açtın, başka bir yerin sabahı girdi. Simit burada da simit.", "Kahvaltı dâhilmiş. Zeytini saydılar, sen de saydın, tuttu.", "Yan odadaki horlama tam altıda durdu. Sen de tam altıda uyandın, merakından."],
    kendi: ["Kendi yerinde uyandın. Ses başka, ışık başka, çay aynı.", "Perdeyi açtın. Burası da seninmiş, bir an unutmuşsun."],
    bank: ["Bankta uyandın. Sırtında üç çizgi, yanında bir gazete. Biri üstünü örtmüş, sağ olsun.", "İlk sefer geldi, şoför baktı: “Sen dünden mi kaldın?” Evet dedin, öyleydi."],
  },
};
