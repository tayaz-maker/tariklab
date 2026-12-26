// A job that is thought over beforehand, and a till that is emptied in broad daylight: what there is to be told of either. How it goes is in
// sim/crime/caper.ts. Nothing here says how a thing is opened, carried or kept out of sight; it says who coughed. What each way leaves behind is
// written small: a noise (out of a hundred), l what is in the bag (out of a hundred), s seconds, m spirits, i the name one has, y somebody saw
// a face, h a knock. It comes after the first screen (core/late.ts).
import type { Attr } from "../../core/types.ts";

export type Fact = "giris" | "saat" | "icerisi";
export type Style = "sessiz" | "kilik" | "sert";
export type Target = {
  name: string; at: string; door: [number, number]; not: string;
  /** What it holds on its good night, and on any other. */
  pay: [number, number];
  best: string; bestNo: string;
  look: Record<Fact, { when: string; text: string }>;
  /** Whom it is taken from: the law, or somebody who does not ring the law. */
  from: "polis" | "ferdi";
  sabah: string[];
};
export const TARGETS: Record<string, Target> = {
  pasaj: {
    name: "Pasajın kasası", at: "Sahaf Pasajı", door: [17.5, 9.6], from: "polis",
    not: "Yönetim odasında bir kasa. On dört dükkânın aidatı, bir de yönetici Rüştü Bey'in kimseye söylemediği tost makinesi.",
    pay: [6200, 1500], best: "Aidat ayın beşinde toplanıyor, yedisinde bankaya gidiyor. Kasa o iki gece dolu.", bestNo: "Bu gece kasada makbuz ağırlıkta; aidat ayın beşiyle yedisi arasında duruyor.",
    look: {
      giris: { when: "gündüz", text: "Yan merdiven yönetim odasına çıkıyor. Kapıda \"itiniz\" yazıyor; çekiliyor." },
      saat: { when: "gece", text: "Bekçi Dursun her gece ikide çay koyuyor, üçe kadar kimse onu çaydan ayıramıyor." },
      icerisi: { when: "kapanışta", text: "Kasanın anahtarı takvimin arkasında. Takvim 2011'den; kimse çevirmediğine göre kimse bakmıyor." },
    },
    sabah: ["Pasajın kasası boşaltılmış. Yönetici toplantı yapacakmış, çay yokmuş; çay parası da kasadaymış.", "Pasajda on dört esnaf birbirine bakıyor. Eczane \"ben zaten ödememiştim\" demiş, en rahat o."],
  },
  galeri: {
    name: "Galerinin kasası", at: "Yokuş Oto Galeri", door: [117.5, 9.6], from: "polis",
    not: "Tahsin satışı peşin sever, bankayı sevmez. Yazıhanedeki kasa hafta sonunu pazartesiye kadar taşır.",
    pay: [8400, 2300], best: "Hafta sonunun kaporaları pazar gecesi hâlâ kasada; pazartesi öğlen bankaya gidiyor.", bestNo: "Bu gece kasada iki senet, bir tespih var; hafta sonunun parası pazar gecesi duruyor.",
    look: {
      giris: { when: "gündüz", text: "Yazıhanenin yan camı kapanmıyor. Tahsin üç yıldır \"yarın yaptırıyorum\" diyor." },
      saat: { when: "gece", text: "Köpek saat birde yediği kemikle uyuyor. Adı Alarm; tek alarm da o." },
      icerisi: { when: "kapanışta", text: "Tahsin kasayı kapatırken numarayı mırıldanıyor: oğlunun doğum günü. Oğlunun doğum gününü bütün cadde biliyor." },
    },
    sabah: ["Yokuş Oto Galeri'nin kasası boşalmış. Tahsin \"içinde bir şey yoktu\" diyor; kaç lira olduğunu da söylüyor.", "Tahsin sabah kasaya bakmış, sonra arabalara, sonra köpeğe. Köpek başka yere bakmış."],
  },
  ambar: {
    name: "Ferdi'nin deposu", at: "Selvili, halı sahanın arkası", door: [117.5, 16.6], from: "ferdi",
    not: "Bulut Ferdi'nin vergisiz malı burada bekler. Polise gidemez; ama gidecek başka yerleri vardır.",
    pay: [5600, 1700], best: "Mal perşembe gecesi geliyor, cumaya dağılıyor. O gece duvar görünmüyor.", bestNo: "Bu gece rafların yarısı boş; mal perşembe gecesi geliyor.",
    look: {
      giris: { when: "gündüz", text: "Tel örgünün arkasında bir kapı daha var. Üstünde \"kapı değildir\" yazıyor." },
      saat: { when: "gece", text: "İki nöbetçi on ikide maç özeti izliyor. Özet yirmi dakika, tartışması bir saat." },
      icerisi: { when: "kapanışta", text: "Pahalısı en arkada, \"eski fatura\" yazan kolilerde. Kimse eski faturaya dokunmaz." },
    },
    sabah: ["Ferdi'nin deposunda koliler eksilmiş. Ferdi kimseye bir şey sormuyor; asıl korkutan da bu.", "Selvili'de Ferdi'nin adamları tek tek ayakkabı altlarına bakıyormuş."],
  },
};
/** Fetched for one night, each from somebody who does not ask what for. */
export const KIT: Record<string, { name: string; price: number; svc: string; label: string; not: string; al: string }> = {
  yelek: { name: "Kurye yeleği", price: 95, svc: "giyim", label: "Kurye yeleği", not: "Yeleği olanın kimliği sorulmaz.", al: "Yelek üstüne oturdu. Aynaya baktın; içinden biri paket beklermiş gibi geldi." },
  telsiz: { name: "Telsiz", price: 140, svc: "keten", label: "Bir çift telsiz", not: "Biri dışarıda bakar, biri içeride duyar.", al: "Telsizler eski ama çalışıyor. İlk ses: bir taksi durağı, tost soruyor." },
  minibus: { name: "Minibüs", price: 340, svc: "kaporta", label: "Bir geceliğine minibüs", not: "Daha çok şey sığar, daha hızlı uzaklaşılır.", al: "Selami Usta anahtarı attı: \"Sabah yerinde olsun. İçinde ne olduğunu bana söyleme, ben de sormadım de.\"" },
};
export const STYLES: Record<Style, { name: string; not: string; when: string; attr: Attr }> = {
  sessiz: { name: "Gece, sessizce", not: "Levye ister. Az gürültü, çok sabır.", when: "gece 00:00 ile 04:30 arası", attr: "sokak" },
  kilik: { name: "Gündüz, bir kılıkla", not: "Yelek ister. Herkes görür, kimse bakmaz.", when: "gündüz 10:00 ile 17:00 arası", attr: "maske" },
  sert: { name: "Kapanışta, sesli", not: "Elinde gösterecek bir şey ister. Günün parası da kasadadır, adın da duyulur; siren de hızlı gelir.", when: "akşam 18:30 ile 21:00 arası", attr: "karizma" },
};

/** Label; what it is rolled against; what comes of it and at what price; and, if it was rolled for, what comes of it otherwise. */
export type Turn = [string, [Attr, number] | null, string, string, string?, string?];
/** `bil`: what one can do only if one has looked beforehand. `el`: it needs somebody at one's side. */
export type Beat = { id: string; text: string[]; bil?: [Fact, Turn]; el?: true; ways: Turn[] };

/** The first thing that happens, by the way one goes in. */
export const DOOR: Record<Style, Beat[]> = {
  sessiz: [
    { id: "mentese", text: ["Kapı açıldı. Menteşe bunu herkese söylemek istiyor."], bil: ["giris", ["Öbür kapıdan geç", null, "Baktığın kapı oradaydı. İçeri giren son kişi 1998'de bir faturaymış.", "a0 s20"]], ways: [
      ["Yavaşça, ağır ağır it", ["sokak", 4], "Menteşe sustu. Sen de.", "a2 s25", "Menteşe konuştu; cümlesi uzundu.", "a18 s25"],
      ["Bir hamlede aç", null, "Kısa ve yüksek. Bir yara bandı gibi.", "a13 s5"]] },
    { id: "esik", text: ["Eşikte bir paspas: \"Hoş geldiniz\". Altında bir şey tıkırdıyor."], bil: ["giris", ["Paspasa basma, biliyorsun", null, "Paspasın üstünden geçtin. Hoş geldin sayılmazdın zaten.", "a0 s10"]], ways: [
      ["Üstünden atla", ["beden", 4], "Atladın, konduğun yer de sessizdi.", "a1 s8", "Atladın. Konduğun yer teneke bir çöp kutusuydu.", "a22 s8"],
      ["Kaldır, altına bak", null, "Altında bir gazoz kapağı. Yine de içine bir korku girdi.", "a4 s30"]] },
  ],
  kilik: [
    { id: "kime", text: ["Üstünde yelek, elinde boş bir koli. Kapıdaki adam koliye baktı: \"Kime bu?\""], bil: ["giris", ["Arka girişten geç", null, "Arka girişte kimse yoktu. Kapıya imza bile attın, alışkanlıktan.", "a0 s15"]], ways: [
      ["\"İmza lazım abi\"", ["maske", 4], "İmzaladı. Neyi imzaladığını kimse bilmiyor, o da sormadı.", "a2 s15", "\"Bu adreste öyle biri yok.\" Haklıydı; sen de yoktun.", "a20 s25 y"],
      ["Yaka kartındaki adı oku", ["zihin", 4], "\"Size, efendim.\" Adam koliye sevgiyle baktı, taşımana yardım etti.", "a0 s20", "Yaka kartı ters takılıydı. Adamın adını \"zemin kat\" sandın.", "a17 s20"],
      ["Kapıya bırak, uzaklaş", null, "\"Bırakıyorum abi.\" Koliyi aldı, açtı, boş. Sen o sırada içerideydin.", "a11 s12"]] },
    { id: "asansor", text: ["\"Asansör bozuk,\" dediler. Koli boş ama sen onu ağır taşıyorsun; merdiven üç kat."], ways: [
      ["Ağır ağır çık", null, "Her katta bir kişi \"kolay gelsin\" dedi. Üçüncü katta gerçekten yorulmuştun.", "a4 s60 m-1"],
      ["Koşarak çık", ["beden", 4], "Üç basamakta bir. Koli hafifmiş diyen olmadı.", "a2 s20", "Koli elinden kaydı, basamakları tek tek indi. Boş koli sesi başka oluyor.", "a19 s25"]] },
  ],
  sert: [
    { id: "elleryukari", text: ["Kapıdan girdin. İçerideki üç kişi aynı anda ellerine baktı, sonra kaldırdı."], ways: [
      ["Sakin konuş: \"Uzun sürmeyecek\"", ["karizma", 4], "Biri başını salladı. Dişçiden alışıkmış.", "a-6 s10", "Sesin çatladı. Birinin gözü yaşardı; seninki de.", "a12 s12"],
      ["Bağır", null, "Kendi sesinden ürktün. Onlar da.", "a9 s4 m-1"]] },
    { id: "kapikapa", text: ["İçeri girdin, kapıyı kapattın. Kapıda \"açık\" yazan bir tabela; çevirmek kimsenin aklına gelmedi, senin geldi."], ways: [
      ["Tabelayı çevir", null, "\"Kapalı.\" Dışarıda biri saatine baktı, omuz silkti, gitti.", "a-8 s10"],
      ["Vakit yok, geç", null, "Tabela sallanıp durdu. Sallanan her şey dikkat çeker.", "a5 s2"]] },
  ],
};

/** What else may happen, by the way one went in. */
export const DECK: Record<Style, Beat[]> = {
  sessiz: [
    { id: "bekci", text: ["Koridorda bir el feneri. Işığın arkasında bir adam, adamın arkasında bir uyku.", "Ayak sesi. İki adım, bir duruş; iki adım, bir öksürük. Bekçinin de bir ritmi var."], bil: ["saat", ["Bekle: birazdan mola", null, "Dakikası dakikasına. Fener döndü, dinlenmek kazandı.", "a0 s30"]], ways: [
      ["Duvara yapış", ["sokak", 5], "Fener yüzünden geçti, seni bir afiş sandı.", "a4 s20", "Afişler öksürmez. Sen öksürdün.", "a26 s20"],
      ["Kedi sesi çıkar", ["maske", 5], "\"Pisi pisi,\" dedi, gitti. Kendini bir an kedi gibi hissettin; fena değildi.", "a2 s10", "Bekçi kediden korkarmış. Bağırdı.", "a29 s10"],
      ["Geri dön, bekle", null, "Bir köşede bekledin. Köşe soğuk, bekçi ağırdı.", "a6 s55"]] },
    { id: "telefon", text: ["Cebinde telefon titredi. Annen arıyor. Anneler bilir.", "Cebinde telefon titredi: \"Kampanyadan haberiniz var mı?\" Gece ikide de çalışıyorlar."], ways: [
      ["Kapat", null, "Kapattın. Yarın bunun da hesabı var.", "a3 s5"],
      ["Fısıltıyla aç", ["karizma", 5], "\"Toplantıdayım,\" dedin. \"Bu saatte?\" dedi, sonra \"Allah yardımcın olsun\". Tuhaf bir an.", "a2 s20 m2", "\"Duyamıyorum!\" dedi karşıdaki. Bütün kat duydu.", "a24 s15"]] },
    { id: "kopek", text: ["Karanlıkta iki göz. Köpek seni kokladı, bir karar vermeye çalışıyor."], bil: ["saat", ["Kemik saatini bekle", null, "Kemik geldi, köpek gitti. Köpeklerin de önceliği var.", "a0 s35"]], ways: [
      ["Otur, bekle", ["irade", 4], "Yanına oturdu. İkiniz de neden burada olduğunuzu düşündünüz.", "a2 s40 m1", "Kararını verdi: havladı.", "a22 s15"],
      ["Cebindeki simidi ver", null, "Simidi aldı, nöbeti sana devretti.", "a4 s10"]] },
    { id: "isik", text: ["Karşı apartmanda bir ışık yandı. Müzeyyen Teyze'nin uykusu hafif, gözlüğü kalındır.", "Karşı pencerede bir sigara ucu. Biri uyuyamamış, sokağa bakıyor; sokakta da sen varsın."], ways: [
      ["Kıpırdama", ["irade", 4], "Işık söndü. Perde biraz daha bekledi, sonra o da yattı.", "a2 s45", "Burnun kaşındı. Burnun kazandı.", "a17 s20 y"],
      ["Rafların arkasına geç", null, "Bir raf arkası buldun. Raf da tozluydu; hapşırmayı içine attın.", "a7 s15"]] },
    { id: "kirmizi", text: ["Duvarda küçük kırmızı bir ışık yanıp sönüyor. Belki alarm, belki çay makinesi."], bil: ["icerisi", ["Çay makinesi o", null, "Yanından geçerken bir bardak da koydun. Koymasaydın iyiydi, elin titriyordu.", "a1 s15 m1"]], ways: [
      ["Yavaşça geç", ["sokak", 5], "Işık yeşil oldu. Çay hazırmış.", "a2 s20", "Çay makinesi değilmiş.", "a38 s5"],
      ["Uzaktan dolan", null, "Bütün katı dolandın. Bir ara kendi izine rastladın.", "a6 s50"]] },
    { id: "ayakkabi", el: true, text: ["{ad} fısıldadı: \"Ayakkabım gıcırdıyor.\" Bunu söylerken ayakkabısı da söyledi."], ways: [
      ["\"Çıkar o zaman\"", null, "Çoraplı devam etti. Çorabı delikti, yine de daha sessizdi.", "a-5 s10"],
      ["\"Şimdi mi söylenir?\"", ["karizma", 4], "Güldünüz, sonra sustunuz, sonra yine güldünüz. İçinizden.", "a3 s15 m3", "Gülmeye başladı. Duramadı.", "a19 s15"]] },
    { id: "yanlis", el: true, text: ["{ad} bir kapıyı açtı: süpürge dolabı. Bir süre içinde ne arıyoruz diye düşündünüz."], ways: [
      ["Usulca kapat", null, "Dolap kapandı. Süpürge devrildi, ama içeride, kendi derdinde.", "a7 s15"],
      ["İçinde bekleyin", ["irade", 4], "Tam o sırada koridordan biri geçti. Süpürge sana ilk kez arkadaş gibi geldi.", "a-3 s40", "Üç kişilik değilmiş. Kapı açıldı, hepiniz döküldünüz.", "a24 s20"]] },
    { id: "saatkulesi", text: ["Duvardaki saat durmuş. Seninki de hızlı atıyor, ama o saat değil."], ways: [
      ["Bir nefes al", null, "Bir nefes aldın, sonra bir tane daha. Kimse bundan ücret istemedi.", "a0 s25 m1"],
      ["Hızlan", ["beden", 4], "Üç adımı bire indirdin.", "a4 s-15", "Üç adımı bire indirdin, dizini bir masaya.", "a16 s5 h3"]] },
  ],
  kilik: [
    { id: "cay", text: ["\"Bir çay iç, yorulmuşsun,\" dediler. Hayır demek şüpheli, evet demek yirmi dakika."], ways: [
      ["İç", null, "Çay iyiydi. İki kişi sana hayatını anlattı, biri ağladı. Teselli ettin.", "a-9 s80 m1"],
      ["\"Motor çalışıyor abla\"", ["karizma", 4], "Motoru çalışan adam durdurulmaz. Yazısız kanun.", "a1 s8", "\"Motor sesi gelmiyor ama?\" Üç kişi birden pencereye baktı.", "a19 s15"]] },
    { id: "tanidik", text: ["Koridorda bir tanıdık: \"Aa! Kuryeliğe mi başladın? Hayırlı olsun!\""], ways: [
      ["\"Geçici iş\"", ["karizma", 4], "\"Herkes öyle başladı,\" dedi, bir de kendi paketini sordu. Bakacağını söyledin.", "a3 s25", "\"Hangi firma?\" Üstündeki yazıyı okudun; ters duruyordu.", "a20 s20 y"],
      ["Koliyi yüzüne kaldır", null, "Koliyle selamlaştı. Koli de ona pek yüz vermedi.", "a12 s8"]] },
    { id: "kamera", text: ["Duvarda bir yazı: \"Gülümseyin, izleniyorsunuz.\" Altında bir kamera, altında bir örümcek."], bil: ["icerisi", ["O kamera fişe takılı değil", null, "Örümceğe selam verdin. Kamera da, örümcek de işine baktı.", "a0 s5"]], ways: [
      ["Gülümse, geç", ["maske", 5], "Gülümsedin. Kamera seni bir reklam sandı.", "a3 s8", "Gülüşün dondu. Kamera onu üç kere geri sardı.", "a16 s10 y"],
      ["Koliyi öne al", null, "Kayıtlarda yürüyen bir koli var. Ayakkabıları seninkine benziyor.", "a9 s10"]] },
    { id: "gercek", text: ["Gerçek bir kurye girdi. Aynı yelek, dolu bir koli, yorgun bir yüz. Birbirinize baktınız."], ways: [
      ["Baş selamı ver", ["maske", 4], "Selamı aldı. Meslek dayanışması; o da ne taşıdığını bilmiyormuş.", "a2 s12", "\"Bu bölge benim,\" dedi. Bölgesi varmış.", "a18 s20 y"],
      ["Kolisini sen al", null, "Teşekkür etti, gitti. Artık gerçekten bir teslimatın var: 304, Nermin Hanım.", "a5 s40 m1"]] },
    { id: "form", text: ["\"Ziyaretçi formu doldurulacak,\" dedi masadaki. Form dört sayfa. Üçüncü sayfada \"ziyaret amacı\" var."], ways: [
      ["Doldur", ["zihin", 4], "\"Amaç: teslim.\" Bir bakıma doğru.", "a1 s45", "Dördüncü sayfada kendi adını yazdın. Karalayınca daha çok belli oldu.", "a15 s45 y"],
      ["\"Kalemin var mı?\"", null, "Kalem aradı. Çekmecede, dolapta, kulağında. Sen o sırada geçtin.", "a6 s12"]] },
    { id: "mudur", text: ["Kapı açıldı: müdür. \"Sen kimsin?\" Bu soruyu herkes bir gün duyar."], bil: ["saat", ["Birazdan toplantısı var", null, "\"Toplantıya geç kalıyorsunuz efendim.\" Saatine baktı, sana teşekkür etti.", "a0 s10"]], ways: [
      ["\"Yeni başladım efendim\"", ["maske", 5], "\"Kravatsız olmaz,\" dedi, geçti. Bir an işe alınmış gibi oldun.", "a3 s15", "\"Ben kimseyi almadım.\" Alsaymış.", "a24 s15 y"],
      ["\"Asıl siz kimsiniz?\"", ["karizma", 6], "Durdu, düşündü. Uzun bir hafta geçirmiş olmalı.", "a4 s20 m2", "\"Müdürüm.\" Haklıydı.", "a22 s10 y"],
      ["Yanlış kapıymış gibi yap", null, "\"Pardon.\" Kapıyı kapattın, öbüründen girdin. O da pardonmuş.", "a11 s15"]] },
  ],
  sert: [
    { id: "zimba", text: ["Arkada biri kahraman olmaya hazırlanıyor. Elinde bir zımba var."], ways: [
      ["\"Zımbayı bırak\"", ["karizma", 5], "Zımba yere düştü. Çıkardığı ses herkesten büyüktü.", "a3 s8", "Zımbaladı. Kendi ceketini, sandalyeye.", "a11 s12"],
      ["Görmemiş ol", null, "Görülmeyince vazgeçti. Biraz da kırıldı.", "a7 s6"]] },
    { id: "siparis", text: ["Kapı tıklandı: \"İki lahmacun, bir ayran?\" Lahmacunlar sıcak, kurye soğuk."], ways: [
      ["Parasını öde", null, "Ödedin, bahşiş de verdin. İçerideki biri \"acılı mıydı?\" dedi.", "a2 s15 p-18 m1"],
      ["\"Yanlış adres\"", ["maske", 4], "Adrese baktı, sana baktı, gitti. Lahmacun kokusu kaldı.", "a3 s10", "\"Ama Hüseyin Bey yazıyor?\" Hüseyin Bey elini kaldırdı. İkinci elini.", "a20 s12 y"]] },
    { id: "bayildi", text: ["Biri bayıldı. Yanındaki de ona bakıp bayıldı."], ways: [
      ["Su ver", null, "İki bardak su, bir kolonya. İkisi de sana \"sağ ol evladım\" dedi; alışkanlık.", "a-4 s25 m1 i1"],
      ["Devam et", null, "Devam ettin. Aklın onlarda kaldı.", "a4 s5 m-3"]] },
    { id: "park", text: ["Tam kapının önünde biri park ediyor. Beceriksizce, uzun uzun; her hamlede içeri bakarak."], bil: ["saat", ["Bekle, birazdan vazgeçer", null, "Dördüncü hamlede vazgeçti. Bu saatte herkes vazgeçiyormuş; not etmiştin.", "a0 s20"]], ways: [
      ["Camdan yol göster", ["karizma", 5], "\"Gel, gel, sol yap.\" Park etti, teşekkür etti, öbür tarafa yürüdü.", "a-4 s25 m2", "\"Gel, gel…\" Geldi. Vitrine.", "a26 s10"],
      ["Perdeyi çek", null, "Perde indi. Dışarıdan artık yalnız gölgeler görünüyor; gölgelerin de elleri yukarıda.", "a9 s8"]] },
    { id: "telefoncaldi", text: ["Masadaki telefon çalıyor. Dördüncü çalışta herkes telefona, sonra sana baktı."], ways: [
      ["Aç: \"Buyurun?\"", ["maske", 5], "Biri çalışma saatlerini sordu. Söyledin; doğruydu.", "a-2 s20", "Karşıdaki patronun annesi. Sesini tanımadı, kapatıp polisi aradı.", "a27 s10"],
      ["Fişini çek", null, "Sessizlik. Sessizliğin de bir sesi varmış.", "a5 s4"]] },
    { id: "dugme", text: ["Kasiyerin dizi yavaş yavaş masanın altına kayıyor."], bil: ["icerisi", ["\"O düğme çalışmıyor, biliyorum\"", null, "Diz durdu. \"Nereden biliyorsun?\" dedi. İkiniz de biraz mahcup oldunuz.", "a0 s6"]], ways: [
      ["\"Eller yukarı, dizler dahil\"", ["karizma", 5], "Dizini kaldırdı. Tek ayak üstünde durmak kolay değil; durdu.", "a2 s6", "Diz senden hızlıydı.", "a30 s2"],
      ["Masadan uzaklaştır", null, "Sandalyesiyle birlikte kaydırdın. Tekerlekli sandalye seni çok yormadı.", "a7 s10"]] },
  ],
};

/** The box itself, by the way one went in. */
export const BOX: Record<Style, Beat> = {
  sessiz: { id: "kasa", text: ["Kasa karşında. Eski, ağır ve belli ki senden daha sabırlı."], bil: ["icerisi", ["Ne yapacağını biliyorsun", null, "Kapak iç geçirdi, açıldı. Üç günlük bakmak, üç dakikalık iş.", "l48 a2 s20"]], ways: [
    ["Sabırla uğraş", ["irade", 5], "Bir saat gibi gelen on dakika. Kapak sonunda razı oldu.", "l42 a5 s60", "Kapak razı olmadı. Yan çekmece ondan daha uyumluydu.", "l12 a9 s70"],
    ["Zorla", ["beden", 5], "Kapak teslim oldu. Gürültüsü de.", "l45 a21 s20", "Ses çıktı, kapak çıkmadı.", "l5 a28 s15"],
    ["Açık duran çekmeceyi al", null, "Kasa ağır, çekmece hafif. Herkes gücünün yettiğini açar.", "l16 a4 s12"]] },
  kilik: { id: "oda", text: ["Oda boş. Sandalyede bir ceket, ceketin cebinde bir anahtar, duvarda \"işini severek yap\"."], bil: ["icerisi", ["Doğru dolaba git", null, "Dolap baktığın dolaptı. Koliyi doldurdun; koli ilk kez gerçekten ağırlaştı.", "l44 a3 s15"]], ways: [
    ["Anahtarı dene", ["maske", 5], "Anahtar uydu. Ceketi de düzelttin, buruşmuştu.", "l40 a5 s20", "Anahtar bisikletinmiş. Zil çaldı. Bisikletin zili.", "l12 a18 s25"],
    ["Masanın üstündekini al", null, "Masada ne varsa. Bir de fotoğraf çıktı arasından; geri koydun.", "l26 a7 s12"]] },
  sert: { id: "cekmece", text: ["Kasa açıldı: para, fişler, bir de yarım kalmış sakız."], bil: ["icerisi", ["\"Alttaki göz, o da\"", null, "Alttaki göz de açıldı. \"Onu eşim bile bilmiyor,\" dedi.", "l50 a4 s15"]], ways: [
    ["Hepsini torbaya doldurt", ["karizma", 5], "Doldurdu. Paraları yüzü sana bakacak şekilde dizdi; titiz biriymiş.", "l44 a6 s20", "Ağır ağır doldurdu. Her kâğıdı tek tek, iki kere saydı.", "l30 a18 s40"],
    ["Üsttekini kap", null, "Bir avuç. Avucun büyükmüş.", "l24 a3 s5"]] },
};
/** What only this place has. */
export const OWN_BEAT: Record<string, Beat> = {
  pasaj: { id: "zarflar", text: ["On dört zarf, üstlerinde on dört dükkân adı. Sahafınkinde \"iki aylık, kusura bakmayın\" yazıyor."], ways: [
    ["Sahafınkini bırak", null, "On üç zarf aldın. Biri yerinde kaldı; senin de bir yerin.", "l20 a2 s8 m4 i1"],
    ["Hepsini al", null, "On dört zarf. Sahafınki en incesiydi, en ağırı da o geldi.", "l28 a2 s6 m-3"]] },
  galeri: { id: "cerceve", text: ["Kasanın üstünde bir çerçeve: Tahsin ile ilk arabası. İkisi de çok genç, ikisi de çizik içinde."], ways: [
    ["Çerçeveyi düzelt", null, "Düzelttin. Ertesi gün Tahsin en çok buna şaşıracak.", "l20 a2 s12 m2"],
    ["Arkasına bak", ["zihin", 5], "Arkasında bir zarf: \"zor gün\". Zor gün bugünmüş.", "l32 a2 s15 m-2", "Arkasında bir çivi. Çerçeve düştü.", "l16 a19 s10"]] },
  ambar: { id: "koliler", text: ["Koliler duvara kadar. Üstlerinde \"kırılır\", altlarında \"kırıldı\" yazıyor."], bil: ["icerisi", ["\"Eski fatura\" yazanları al", null, "Eski faturalar ne kadar da parfüm kokuyor.", "l34 a2 s20"]], ways: [
    ["En hafifini seç", ["zihin", 4], "Hafif ve pahalı. Boş da olabilirdi; değildi.", "l28 a3 s20", "Hafifti, çünkü içi boştu.", "l8 a5 s25"],
    ["En ağırını sırtla", ["beden", 5], "Sırtladın. Belin bunu yazdı.", "l30 a7 s25 h2", "Koli delindi. Arkanda ince bir çay izi.", "l14 a16 s20"],
    ["Kapıya yakın olanı al", null, "Kapıya en yakın koli. En iyi koli değildi; en iyi yeri olan koliydi.", "l15 a3 s12"]] },
};
/** And whether that is enough. */
export const GREED: Beat = { id: "yeter", text: ["Çanta dolu gibi. \"Gibi\" kelimesi seni düşündürüyor.", "Buraya kadar iyi geldi. İyi gelen şeylerin ardından hep \"bir tane daha\" denir."], ways: [
  ["Yeter, çık", null, "\"Yeter\" dedin. Bunu diyebilen azdır.", "a0 s4 m1"],
  ["Bir raf daha", ["sokak", 6], "Bir raf daha. En iyisi oradaymış.", "l26 a9 s35", "Bir raf daha. Raf da bunu bekliyormuş.", "l8 a34 s25"]] };

/** How it ends. */
export const ENDS = {
  sessiz: ["Kapı arkandan kapandı. Menteşe bu sefer hiçbir şey demedi.", "Sokağa çıktın. Sokak her zamanki gibiydi; sen değildin."],
  gurultu: ["Arkanda bir düdük, önünde bir köşe. Siren üçüncü sırada.", "Çıktığında ilk ışık yanmıştı, ikincisi yanıyordu."],
  alarm: ["Alarm bütün sokağa senden önce haber verdi.", "Kırmızı ışık, ince bir ses, sonra kalın bir ses. Kalın olan Komiser Kenan'ın."],
  bos: ["Eli boş çıktın. Elin boşken ne kadar hızlı yürüdüğüne şaştın.", "Çantan hafif, kafan ağır. Ters olacaktı."],
  pay: "Paylaştınız: {ad} {tl} aldı, saymadan cebine koydu. Sonra saydı.",
  elkondu: "Çanta emanete alındı. Memur içindekileri iki kere saydı; ikincisinde biraz eksik çıktı.",
  konustu: ["{ad} içeride biraz konuşmuş. Biraz, çok demekmiş.", "Dosyana yeni bir sayfa eklenmiş. El yazısı {ad} gibi: bütün a'lar kapalı."],
  ferdi: ["Bulut Ferdi'den haber: \"Mal yerini şaşırmış. Yerini şaşıranı severim, bulurum.\"", "Ferdi seni sormuş. Kibarca. Kötü olan da bu."],
};

// ---- in broad daylight ------------------------------------------------------------------------------------------------------------------------
export type Nature = "donar" | "bagirir" | "uzanir" | "pazarlik" | "tanir" | "anlatir";
/** How whoever stands behind the counter takes it. {t} is their name. */
export const NATURE: Record<Nature, Beat[]> = {
  donar: [
    { id: "donar1", text: ["{t} dondu. Elindeki poşet havada, gözleri poşette. Nefes alıyor; galiba."], ways: [
      ["Alçak sesle: \"Kasa\"", ["karizma", 4], "Kasa açıldı. {t} hâlâ poşete bakıyor.", "l48 s12", "\"Kese mi, kasa mı?\" dedi. İkisi de olurdu.", "l22 s26"],
      ["Kendin al", null, "Tezgâhın arkasına geçtin. Dükkânı buradan ilk kez gördün; daha küçükmüş.", "l42 s22"],
      ["Bir nefes alsın", null, "Bekledin. Poşeti bıraktı, kasayı açtı, \"fiş ister misiniz?\" dedi.", "l54 s32 m1"]] },
  ],
  bagirir: [
    { id: "bagirir1", text: ["{t} bağırmaya başladı. Önce sana, sonra dükkâna, sonra genel olarak hayata."], ways: [
      ["\"Haklısın\" de", ["karizma", 5], "Şaşırdı. Kimse ona haklısın dememiş. Kasayı bağırmadan açtı.", "l46 s16", "\"Haklıyım tabii!\" Daha yüksek sesle devam etti.", "l20 s22 y"],
      ["Sen de bağır", ["beden", 4], "İki kişilik bir opera. O önce sustu.", "l44 s10", "Senin sesin çatladı. Onunki yılların sesi.", "l18 s18 y"],
      ["Kasaya yönel", null, "O bağırdı, sen doldurdun. Ritmi güzeldi.", "l36 s14 y"]] },
  ],
  uzanir: [
    { id: "uzanir1", text: ["{t} gözünü senden ayırmadan elini tezgâhın altına uzatıyor. Ağır ağır, yaprak sarar gibi."], ways: [
      ["\"Elin görünsün\"", ["karizma", 5], "Eli göründü: bir gazoz açacağı. İkiniz de rahatladınız.", "l44 s8", "Eli göründü: bir sopa. Omzun da onu gördü.", "l16 s14 h7"],
      ["Geri çekil", null, "Bir adım geri. O da bir adım geri. Dans gibi, ama kasa açık kaldı.", "l28 s14"],
      ["Tezgâhı iki elinle tut", ["beden", 5], "Eli sıkıştı, gözü yumuşadı. \"Tamam,\" dedi.", "l46 s10", "Tezgâh ağırmış. Sopa hafifmiş.", "l14 s12 h9"]] },
  ],
  pazarlik: [
    { id: "pazarlik1", text: ["{t} ellerini kaldırdı: \"Yarısı olur mu?\" Kırk yıllık alışkanlık."], ways: [
      ["\"Hepsi\"", ["karizma", 4], "\"Son fiyat mı?\" dedi. Son fiyattı.", "l52 s14", "\"Ayıp ediyorsun ama,\" dedi, yarısını uzattı.", "l28 s18"],
      ["\"Olur\"", null, "Yarısını saydı, üstüne bir sakız koydu. El sıkışacaktı, vazgeçti.", "l30 s10 m2 i1"],
      ["Kasayı çevir, kendin say", null, "Saydın. O da seninle birlikte saydı, yüksek sesle.", "l46 s24"]] },
  ],
  tanir: [
    { id: "tanir1", text: ["{t} sana uzun uzun baktı. \"Ben senin yüzünü biliyorum,\" dedi. Sesinde kızgınlık yok; bu daha kötü."], ways: [
      ["\"Karıştırdınız\"", ["maske", 5], "\"Herhâlde,\" dedi. Kasayı uzattı, gözünü uzatmadı.", "l44 s14", "\"Yok,\" dedi. \"Kulağından tanıdım.\"", "l34 s14 y"],
      ["Bir şey deme", null, "Sen sustun, o sustu. Kasa konuştu.", "l40 s12 y m-3"],
      ["Vazgeç, özür dile", null, "\"Hadi git,\" dedi, \"ben görmedim.\" Gördü. İkiniz de biliyorsunuz.", "x m2 i-1"]] },
  ],
  anlatir: [
    { id: "anlatir1", text: ["{t} oturdu, sandalyeyi sana da çekti. \"Bak evladım,\" dedi, \"ben de bir zamanlar…\""], ways: [
      ["Dinle", null, "Uzun hikâyeydi. Sonunda kasayı kendi açtı: \"Sıkıştıysan söyleseydin.\" Bunu duymasan daha iyiydi.", "l46 s60 m-4"],
      ["\"Sonra anlatırsın\"", ["karizma", 5], "\"Sonrası olur mu ki?\" dedi, kasayı açtı.", "l46 s14 m-1", "\"Sonra yok, şimdi var,\" dedi, devam etti. Bir de çay koydu.", "l26 s38"],
      ["Oturma, kasaya geç", null, "O anlattı, sen doldurdun. Hikâyenin sonunu merak ettin; soramadın.", "l42 s18 m-2"]] },
  ],
};
/** Whoever else is in there. {k} is how many. */
export const CROWD: Beat[] = [
  { id: "ters", text: ["Kapının yanında biri telefonunu ters tutuyor. Ya çekiyor ya da korkudan elinde öyle kaldı."], ways: [
    ["\"Telefon yere\"", ["karizma", 4], "Yere koydu, ekranı aşağı. Kılıfında bir kedi vardı, o da korkmuştu.", "s8", "\"Canlı yayındayım,\" dedi. Beş kişi izliyormuş; biri annesi.", "s12 y y"],
    ["Yüzünü çevir", null, "Yüzünü yoğurtlara çevirdin. Yoğurtlar seni ele vermedi.", "s6"]] },
  { id: "sira", text: ["Sıradaki teyze eline baktı, sonra kasaya: \"Ben önceydim.\""], ways: [
    ["Teyzeye yol ver", null, "Teyze yoğurdunun parasını ödedi, sana da \"acelen varmış, hadi\" dedi.", "l3 s22 m2 i1"],
    ["\"Teyze, kenara\"", ["karizma", 5], "Kenara çekildi, ama gözünü ayırmadı. \"Annen bilse,\" dedi.", "s8 m-2", "Çekilmedi. Çantasıyla koluna vurdu; çantasında patates vardı.", "s14 h4 y"]] },
  { id: "kahkaha", text: ["Arkada biri gülmeye başladı. Sinirden. Durduramıyor, yanındakine de geçti."], ways: [
    ["Bekle, geçer", null, "Geçmedi. Üç kişi gülüyor, sen de tutuyorsun.", "s18 m1"],
    ["\"Komik mi?\"", ["karizma", 5], "Sustular. Biri \"biraz,\" dedi.", "s7", "\"Çok,\" dediler. Haklıydılar.", "s20 y"]] },
  { id: "bebek", text: ["Raf arkasından bir bebek sesi. Annesi iki eliyle arabayı tutuyor, sana bakmıyor."], ways: [
    ["Kapıyı aç, çıksınlar", null, "Çıktılar. Kapı bir süre açık kaldı; içeri biraz sokak girdi.", "s10 m3 i1"],
    ["Sesini alçalt", null, "Fısıltıyla devam ettin. Bebek uyudu. Bunu başaran ilk kişi olabilirsin.", "s16 m1"]] },
];
/** Something more than the till. */
export const EXTRA: Beat[] = [
  { id: "bagis", text: ["Tezgâhın ucunda bir kutu: \"Kedi maması için\". İçi dolu, ağzı açık."], ways: [
    ["Dokunma", null, "Dokunmadın. Hatta bir an cebinden atacaktın.", "s2 m2 i1"],
    ["Onu da al", null, "Aldın. Kapının önündeki kedi seni çok iyi gördü.", "l9 s5 m-6 y"]] },
  { id: "arkaoda", text: ["Arka odanın kapısı aralık. İçeride bir masa, masada bir çekmece, çekmecede bir umut."], ways: [
    ["Bir bak", ["sokak", 5], "Çekmecede haftanın hasılatı, bir de diş macunu.", "l34 s18", "Çekmecede fatura, fatura, fatura. En üsttekinin son günü dünmüş.", "l4 s24"],
    ["Vakit yok", null, "Kapı aralık kaldı. Aklın da.", "s1"]] },
  { id: "veresiye", text: ["Kasanın altında veresiye defteri. Senin adın da var: dokuz lira."], ways: [
    ["Dokuz lirayı öde", null, "Dokuz lirayı defterin arasına koydun. Mahkemede bunu kimse anlamayacak.", "s6 p-9 m3"],
    ["Sayfayı kopar", null, "Kopardın. Artık borcun yok, bir de sayfa eksik; hangi sayfa olduğu belli.", "s7 y"]] },
  { id: "para-ustu", text: ["{t} alışkanlıkla para üstü uzattı. Yirmi beş kuruş."], ways: [
    ["Al", null, "Aldın. \"İyi günler\" de dedi. Ağzından kaçtı.", "s3 m1"],
    ["\"Kalsın\"", ["karizma", 3], "\"Eyvallah,\" dedi. Bir an her şey normaldi.", "s3 i1", "\"Bahşişin sırası mı?\" dedi. Değildi.", "s6"]] },
];
/** And the way out. */
export const WAYOUT: Beat[] = [
  { id: "cekiniz", text: ["Kapı açılmıyor. Üstünde \"çekiniz\" yazıyor; itiyorsun."], ways: [
    ["Çek", null, "Çektin, açıldı. Bunu kimseye anlatmayacaksın.", "s4"],
    ["Omuz at", ["beden", 4], "Kapı da, yazı da dışarı çıktı.", "s3", "Kapı durdu, omzun durmadı.", "s12 h4"]] },
  { id: "polissimit", text: ["Karşı kaldırımda bir memur simit alıyor. Simitçi para üstü arıyor; sen de bir sebep."], ways: [
    ["Yavaş yürü", ["maske", 5], "Yürüdün. Islık da çaldın, doğru melodiyi bile buldun.", "s14", "Yavaş yürüdün. Fazla yavaş. Memur \"iyi misiniz?\" dedi.", "s6 y!"],
    ["Koş", null, "Koştun. Koşan herkes bir şeye geç kalmıştır; sen erken kalmıştın.", "s2 !"]] },
  { id: "tanidikcikti", text: ["Kapıda komşun: \"Aa, ekmek var mı içeride?\""], ways: [
    ["\"Bitti\"", ["maske", 4], "Döndü, gitti. Ekmek bitmişti gerçekten, yarım saat sonra.", "s5", "\"Bitti mi?\" Omzunun üstünden içeri baktı. İçeridekiler el salladı, iki elle.", "s8 y!"],
    ["Yanından geç", null, "\"Selamsız,\" dedi arkandan. Doğru.", "s2 y"]] },
];
export const KASA = {
  title: "Güpegündüz", kapanis: ["Dışarı çıktın. Güneş her şeyi görüyordu, bir şey demedi.", "Köşeyi döndün. Kalbin bir önceki köşede kaldı."],
  siren: ["Siren kapıya senden önce geldi.", "Fren sesi, kapı sesi, \"Dur!\" sesi. Üçünün arasında bir saniye bile yoktu."],
  bos: "Eli boş çıktın. Dükkânda herkes rahatladı, en çok sen.",
  sabah: ["{t} dükkânı güpegündüz soyulmuş. {t} üç kişiye üç ayrı boy tarif etmiş.", "{t} soygunu anlatıyor; her anlatışta soyguncu biraz uzuyor."],
  yasak: "{t} seni görünce kepenge uzandı: \"Sen… Çık dışarı.\"",
};
