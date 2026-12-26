// "Daramcık Postası", two leaves, once a week: İsmet Bey writes it, sets it, corrects it, and answers the letters he sends himself. What is in it
// happened, more or less; he gives everything a second sentence. How a number of it is put together is in sim/street/paper.ts.
// {ad} the player, {n} a number, {kim} somebody of the street. It comes after the first screen (core/late.ts).

/** What a week of one's own can be put on the first page for: what must have happened (sim/street/paper.ts: HABER), the headline, the text, and whether it is kind. */
export type Haber = { id: string; iyi: 1 | 0 | -1; bas: string; metin: string; /** What he gets wrong in it, now and then. */ yanlis?: string };
export const HABERLER: Haber[] = [
  { id: "is", iyi: 1, bas: "{ad} İŞE GİRDİ", metin: "Mahallemizin sakinlerinden {ad} yeni işine başladı. İşveren \"erken geldi\" dedi. Erken gelen ikinci gün de geldi.", yanlis: "işe müdür olarak başlamış" },
  { id: "terfi", iyi: 1, bas: "BİR BASAMAK YUKARI", metin: "{ad} terfi etti. Kendisine yeni bir sandalye verildi. Eski sandalye hakkında bilgi alınamadı.", yanlis: "genel müdür olmuş" },
  { id: "kovuldu", iyi: -1, bas: "BİR SANDALYE BOŞALDI", metin: "{ad} işinden ayrıldı. Ayrılmanın yönü konusunda iki görüş var.", yanlis: "kapıyı çarpıp çıkmış" },
  { id: "dukkan", iyi: 1, bas: "KEPENK AÇILDI", metin: "{ad} dükkân açtı. Kurdele makasla değil, dişle kesildi. İlk müşteri tuvaleti sordu.", yanlis: "ikinci şubesini de açmış" },
  { id: "battı", iyi: -1, bas: "BİR KEPENK İNDİ", metin: "{ad} dükkânını kapattı. Komşu esnaf üç dakika sustu, sonra vitrinini sordu.", yanlis: "dükkânı bir gecede batırmış" },
  { id: "dugun", iyi: 1, bas: "MAHALLE OYNADI", metin: "{ad} evlendi. Halayın sonu Çarşı Sokağı'nda, başı hâlâ aranıyor. Takılar sayıldı, ikinci kez sayıldı.", yanlis: "halay üç gün sürmüş" },
  { id: "bebek", iyi: 1, bas: "NÜFUSUMUZ ARTTI", metin: "{ad} ailesine bir kişi katıldı. Kişi konuşmadı; bağırdı. Uzunluğu elli santim, sesi iki sokak.", yanlis: "doğan ikizmiş" },
  { id: "kavga", iyi: -1, bas: "SOKAKTA SES YÜKSELDİ", metin: "{ad} ile bir şahıs arasında çıkan tartışma yumrukla noktalandı. Noktayı kimin koyduğu bilinmiyor; virgüller hâlâ sokakta.", yanlis: "üç kişiyi birden yere sermiş" },
  { id: "yakalandi", iyi: -1, bas: "KARAKOLDA BİR GECE", metin: "{ad} geceyi karakolda geçirdi. Çayın bizim ocaktan gittiğini yazmayı borç biliriz.", yanlis: "içeride iki gece kalmış" },
  { id: "mahkeme", iyi: -1, bas: "HÂKİM SORDU", metin: "{ad} hâkim karşısına çıktı. Hâkim sordu, {ad} cevapladı, daktilo dinledi.", yanlis: "hâkim karşısında ağlamış" },
  { id: "balik", iyi: 1, bas: "KOVA TAŞTI", metin: "{ad} rıhtımda bir günde {n} balık tuttu. Balıklar \"biz de şaşırdık\" demedi; diyemezlerdi.", yanlis: "kovadan bir de köpek balığı çıkmış" },
  { id: "tasindi", iyi: 1, bas: "BİR PENCERE YANDI", metin: "{ad} yeni evine taşındı. Koltuk üçüncü denemede girdi. Komşular perdesini beğendi, beğenmeyenler de baktı.", yanlis: "villaya taşınmış" },
  { id: "araba", iyi: 1, bas: "PARK SORUNUNA KATKI", metin: "{ad} araç sahibi oldu. Araç çalıştı, mahalle uyandı.", yanlis: "araç ithalmiş" },
  { id: "unlu", iyi: 1, bas: "BALKON'DA BİR KOMŞUMUZ", metin: "{ad} Balkon'da {n} kişiye ulaştı. Gazetemiz {n} kişiye ulaşamadı; aramız iyi.", yanlis: "bakan olmuş" },
  { id: "linc", iyi: -1, bas: "BALKON'DA RÜZGÂR", metin: "{ad} bir kare yüzünden konuşuldu. Kareyi göremedik; konuşmayı duyduk, iki sokak öteden.", yanlis: "ülkeyi terk etmiş" },
  { id: "hastane", iyi: 0, bas: "GEÇMİŞ OLSUN", metin: "{ad} hastaneden çıktı. Refakatçi koltuğunun rahatsızlığı ayrıca haberdir.", yanlis: "kalbini değiştirtmiş" },
  { id: "yardim", iyi: 1, bas: "BİR KOMŞULUK", metin: "{ad}, {kim} için elinden geleni yaptı. {kim} \"yazmayın\" dedi; yazdık.", yanlis: "bütün malını bağışlamış" },
  { id: "diploma", iyi: 1, bas: "BİR ÇERÇEVE DAHA", metin: "{ad} diplomasını aldı. Annesi kâğıdı öptü, mühür dağıldı.", yanlis: "profesör olmuş" },
  { id: "asker", iyi: 1, bas: "TERHİS", metin: "{ad} askerden döndü. Saçı beş gün sonra dönecek.", yanlis: "general olarak dönmüş" },
  { id: "zengin", iyi: 0, bas: "BİR CÜZDAN KABARDI", metin: "{ad} için \"işleri iyi\" deniyor. Kim diyor, sormadık; herkes diyor.", yanlis: "bahçesinde define bulmuş" },
  { id: "icra", iyi: -1, bas: "KAPIDA İKİ TAKIM ELBİSE", metin: "{ad} kapısında iki memur görüldü. Televizyonla birlikte çıktılar; televizyon açıktı.", yanlis: "evi de götürmüşler" },
];
/** When one's week was nothing to speak of. */
export const SAKIN = ["{ad} bu hafta da aramızdaydı. Yeter.", "Bu hafta {ad} hakkında haberimiz yok. Haber olmamak da bir meziyettir.", "{ad} salı günü ekmek aldı. Kaynağımız fırın."];
/** What happens anyway: the street's own news, by the season. */
export const SOKAK: { id: string; ay?: number[]; bas: string; metin: string }[] = [
  { id: "marti", bas: "MARTI SORUŞTURMASI", metin: "Simit kapan martının eşkâli belirlendi: beyaz, iki kanatlı, pişman değil. Tanık İlyas, \"hepsi oydu\" dedi." },
  { id: "cukur", bas: "ÇUKUR BÜYÜYOR", metin: "Çarşı Sokağı'ndaki çukur bir karışı geçti. Belediye geldi, baktı, bir de o ölçtü. Çukur kayda alındı; dolgu alınmadı." },
  { id: "lamba", bas: "DOKUZUNCU LAMBA", metin: "Keten Sokak'ın dokuzuncu lambası yandı. Sokak sakinleri alışamadı; perdeleri çektiler." },
  { id: "tavla", bas: "TAVLA NÖBETİ", metin: "Çay ocağında devam eden tavla serisinde Halil Bey öne geçti. Zarlar gazetemizce incelendi; altı yüzü de altı değil. Yazar bu konuda tarafsızdır; Halil Bey zar tutuyor." },
  { id: "tekir", bas: "TEKİR'DEN AÇIKLAMA YOK", metin: "Kedi evinin yeni boyası hakkında görüşünü sorduğumuz Tekir önce baktı, sonra arkasını döndü. Bunu olumlu yorumluyoruz." },
  { id: "asansor", bas: "ASANSÖR YİNE DÜŞÜNÜYOR", metin: "Çınar Apartmanı'nın asansörü ikinci katla üçüncü kat arasında üç saat durdu. İçindeki üç komşu bu sayede tanıştı; ikisi pazara birlikte gidiyor." },
  { id: "su", ay: [6, 7, 8], bas: "SULAR KESİLDİ, SONRA GELDİ", metin: "Salı günü sular dört saat kesildi. Geldiğinde kahverengiydi. Zeki Usta \"çorba değil, su\" açıklamasını yapmak zorunda kaldı." },
  { id: "sicak", ay: [6, 7, 8], bas: "SICAK", metin: "Sıcak. Haberin devamı gölgede." },
  { id: "lodos", ay: [9, 10, 11, 12, 1, 2], bas: "LODOS BAŞ AĞRITTI", metin: "Üç sefer iptal, on iki baş ağrısı, bir uçan şemsiye. Şemsiyeyi bulan Yusuf Reis'e müracaat etsin; Yusuf Reis de arıyor." },
  { id: "kar", ay: [12, 1, 2], bas: "KAR İHTİMALİ", metin: "Meteoroloji kar dedi, Yusuf Reis demedi. Gazetemiz Yusuf Reis'e bakar, sobasını da yakar." },
  { id: "erik", ay: [4, 5], bas: "ERİK ÇIKTI", metin: "Pazarda erik göründü. Bayram kilosunu söyledi, müşteriler tekrar sordu, Bayram tekrar söyledi. Tuz bedava." },
  { id: "ayva", ay: [10, 11], bas: "AYVA ÇOK OLDU", metin: "Bu yıl ayva çok. Eskiler \"kış sert geçer\" der. Eskiler geçen yıl da dedi; ayva o yıl azdı." },
  { id: "sinav", ay: [5, 6], bas: "SESSİZLİK RİCASI", metin: "Mahallemizde sınava hazırlananlar var. Martılara da duyurulur." },
  { id: "kayik", ay: [4, 5, 6, 7, 8, 9], bas: "KAYIK DENİZE İNDİ", metin: "Yusuf Reis kayığını boyadı, indirdi, yeniden boyadı. Rengi sorduk: \"Deniz mavisi.\" Hangi gün, demedi." },
  { id: "kedi", bas: "ALTI YENİ KOMŞU", metin: "Hamamın kazan dairesinde altı yavru görüldü. Gülsüm Abla kapıyı kapatmıyor; altısı da ıslanmıyor." },
  { id: "mektup", bas: "KAYIP: BİR ELDİVEN", metin: "Sol tek, gri, yün. Sağı bende. İkisi de üşüyor. — Çınar Apartmanı, zemin." },
];
/** "Bir okurumuz yazıyor", and what the editor says to himself. */
export const MEKTUP = [
  "\"Sayın editör, gazeteniz ince.\" — Bir okur. Cevap: Okurumuz da kalın değil.",
  "\"Tavla haberlerinde taraf tutuyorsunuz.\" — H. (Çay ocağı). Cevap: Zar tutmuyoruz ama.",
  "\"Bulmacadaki dört harfli kuş neydi?\" — Meraklı. Cevap: Martı beş harf, Tekir kuş değil. Biz de bilmiyoruz.",
  "\"Geçen hafta adımı yanlış yazdınız.\" — Adı bizde yanlış saklı okur. Cevap: Bu hafta hiç yazmadık.",
  "\"Fırının sesi beni üçte uyandırıyor, kokusu dörtte affettiriyor.\" — Uykusuz. Cevap: Beşte de yazınız çıkıyor.",
  "\"Köşe yazarınız kim?\" — Bir okur. Cevap: Soruyu soranla aynı kişi değil.",
];
/** Three lines at the foot of the last page. */
export const FAL = ["Koç: Bir kapı açılacak. Kapatın, cereyan yapıyor.", "Boğa: Paranız dönecek. Etrafınızda.", "İkizler: Biriniz haklı.", "Yengeç: Eve erken gidin; ev sizi değil, siz evi özlediniz.", "Aslan: Aynaya bakmayın, o da yoruldu.", "Başak: Liste yapın. İlk madde: listeyi bitirmek.",
  "Terazi: Karar verin. Ya da vermeyin. Hangisi?", "Akrep: Kimseye söylemeyin. Zaten biliyorlar.", "Yay: Yol görünüyor; kapının önündeki.", "Oğlak: Çalışmanızın karşılığını alacaksınız. Ayın on beşinde, eksik.", "Kova: Taşar.", "Balık: Rıhtımda dikkatli olun."];
/** What it says when it was asked to put something right. */
export const TASHIH = "TASHİH: Geçen sayımızda {ad} için \"{yanlis}\" yazmışız. Yazmamalıymışız. Düzeltir, çayını ısmarlarız.";
/** An advertisement of one's own. */
export const ILAN: [string, string, string][] = [["dukkan", "Dükkânın için küçük ilan", "\"Yeri belli, sırası olur.\" — {ad}"], ["elden", "Elden sattıkların için ilan", "\"Az kullanılmış, çok sevilmiş.\" — {ad}"], ["arkadas", "\"Tavla arkadaşı aranıyor\"", "\"Zar tutmayan tavla arkadaşı aranıyor. Yenilmeyi bilen tercih edilir.\" — {ad}"]];
/** A column of one's own: what it is about, whom it pleases and whom it does not. */
export const KOSE: { id: string; ad: string; said: string; fx: string }[] = [
  { id: "cukur", ad: "Çukur üzerine", said: "Çukuru yazdın. Ertesi hafta belediye geldi, bir kürek attı, seni sordu.", fx: "i4 n3 t2" },
  { id: "komsuluk", ad: "Komşuluk üzerine", said: "\"Eskiden kapılar açıktı\" diye başladın. Eskiler ağladı, yeniler kapısını kontrol etti.", fx: "i5 y3 t1" },
  { id: "kira", ad: "Kiralar üzerine", said: "Kiraları yazdın. Kiracılar kesip buzdolabına astı; ev sahipleri buzdolabını da saydı.", fx: "i3 t3 m2" },
  { id: "kedi", ad: "Kediler üzerine", said: "Tekir'in portresini yazdın. Tekir yazıyı üstüne oturarak onayladı.", fx: "m4 t2 i2" },
];
