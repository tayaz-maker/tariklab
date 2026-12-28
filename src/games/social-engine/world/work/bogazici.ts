// The words of Boğaziçi: what a lesson of each department begins and ends with, those who sit nearby, the tables of the clubs, three days in May.
// It comes after the first screen, with the rules of the school (sim/work/bogazici.ts).

/** `giris` goes on after the name of the department and a colon; `cikis` is said at the door. */
export const DERSTE: Record<string, { giris: string[]; cikis: string[] }> = {
  "bgz.isletme": {
    giris: ["bugünkü vaka: bir limonatacı. Sınıf yarım saatte onu halka açtı", "grup ödevi dağıtıldı, dört kişisiniz, üçü şimdiden meşgul"],
    cikis: ["Limonatacı batmış. Vakanın son sayfasında yazıyormuş, kimse çevirmemiş", "Sunumda “sinerji” sekiz kere geçti. Dokuzuncusunu hoca söyledi, zil çaldı"],
  },
  "bgz.ekonomi": {
    giris: ["hoca tahtaya iki çizgi çizdi, çimdekiler camdan geçti, arz sınıfta, talep çimde kaldı", "“Diğer her şey sabitken,” dedi hoca. Dışarıda hiçbir şey sabit değildi"],
    cikis: ["Fırsat maliyetini öğrendin: bu ders, güneşli bir çim", "Hoca enflasyonu anlattı. Kantinde tost o sırada zamlandı"],
  },
  "bgz.bilgisayar": {
    giris: ["program çalıştı. Neden çalıştığını iki saattir arıyorsunuz", "laboratuvarda otuz ekran, otuz ayrı hata, tek bir çay"],
    cikis: ["Hata bir noktalı virgülmüş. Dört kişi bir noktalı virgüle sarıldı", "Teslim bu gece on ikide. Kütüphane bunu biliyor, ışıkları açık bıraktı"],
  },
  "bgz.fizik": {
    giris: ["sarkaç sallandı, sınıf da onunla sallandı, üç kişi uyudu", "hoca “sürtünmeyi ihmal edin,” dedi. Yokuşu çıkarken bunu denedin, olmadı"],
    cikis: ["Kuantumu anladığını sandın. Hoca bunun kötü bir işaret olduğunu söyledi", "Ders bitti, tebeşir tozu havada asılı kaldı. O da bir deney sayılırmış"],
  },
  "bgz.psikoloji": {
    giris: ["bugün deney var: kim deneyci, kim denek, sonuna kadar söylemediler", "hoca “rüyanı anlat” dedi, sınıf sıraya girdi"],
    cikis: ["Deney seninle ilgiliymiş. Bütün sınıf not tutmuş, güzel şeyler yazmışlar", "Herkes herkese teşhis koymak istedi. Hoca yasakladı, bu da bir teşhismiş"],
  },
  "bgz.tarih": {
    giris: ["bugünkü belge 1839’dan, kenarında bir çay lekesi, leke de tarihî", "hoca üç padişahı aynı cümlede yan yana getirdi, sınıf tuttu nefesini"],
    cikis: ["Ödev: kendi sokağının tarihi. Bakkal dedesini anlatmaya başladı, hâlâ anlatıyor", "“Tarih tekerrür eder mi?” Hoca aynı soruyu geçen hafta da sormuştu"],
  },
  "bgz.edebiyat": {
    giris: ["bir beyit, iki saat. İkinci saatte beyit size bakmaya başladı", "romanın sonunu biri söyledi, sınıf ikiye bölündü: okuyanlar ve küsenler"],
    cikis: ["Şair burada aslında yağmuru demiş. Yalnız yağmuru. Sınıf bunu kabul etmedi", "Aruzu parmakla sayarak çimden geçtin. Frizbi oynayanlar tempo tuttu sandı"],
  },
  "bgz.ceviri": {
    giris: ["bugün tek cümle çevriliyor: “Gönlüm sende kaldı.” On yedi ayrı gönül çıktı", "kabinde kulaklık taktın, hoca hızlandı, sen de. Kimin önde olduğu belli değil"],
    cikis: ["“Kolay gelsin” çevrilemedi. Ders kolay gelsin diye bitti", "Bir şakayı çevirdiniz. Türkçesinde güldüler, İngilizcesinde not aldılar"],
  },
};
/** Undergraduates of the quarter, all of them grown up (world/areas/istanbul/sariyer). */
export const SINIF = ["sar.elif", "sar.doruk", "sar.oguz", "sar.seda", "sar.defne", "sar.selcuk", "sar.baran", "sar.mine", "sar.pinar"];
export const TANISMA = [
  "Ben, arka sıradaki. Numaranı yoklama kâğıdından aldım, sayılır mı? Çimdeyiz, gel",
  "Notların çok düzgünmüş, fotokopicide gördüm. Bir kahve karşılığı aslına bakabilir miyim?",
  "Yarınki derse giriyor musun? Girmiyorsan ben de girmiyorum. Giriyorsan bana da yer tut",
  "Grup ödevine birini arıyoruz. Üç kişiyiz, ikisi hiç cevap vermiyor. Yani ikimiziz",
];
export const KAMPUS = {
  kayit: "Kimliğin hazır, fotoğrafında gözün kapalı. İlk gün kampüse uğra: metrodan in, sağda Güney Kapı.",
  gezmedin: "Derse girip çıkıyorsun, kampüse uğramadın daha. Çim seni sordu. Köpekler de.",
  puan: "puanın yetmiyor; zihin 8 ister",
  hak: "Galatasaray Lisesi’nden geldin, kapı açık. Harç yok, dört yıl.",
  kapali: "Puan ister: zihin 8. Galatasaray Lisesi mezununa kapı açık.",
};
export type Kulup = { id: string; ad: string; not: string; toplanti: string[]; gece: string; olur: string; olmaz: string };
/** Four tables at the South Gate. Every fourth meeting is an evening of its own. */
export const KULUPLER: (Kulup & { nitelik: "beden" | "karizma" | "irade" | "zihin" })[] = [
  { id: "dag", ad: "Dağcılık", nitelik: "beden", not: "Masada ip, karabina, bir de termos. Dağ şimdilik yok.",
    toplanti: ["Aşiyan yokuşunu sırt çantasıyla üç kere çıktınız. Dördüncüde herkes manzarayı bahane etti.", "Düğüm dersi: sekizli, kazık, bir de kimsenin çözemediği. Üçüncüsü senin eserin.", "Çadırı çimde kurdunuz. İki köpek yerleşti, siz dışarıda kaldınız."],
    gece: "Uludağ kampı", olur: "Zirvede rüzgâr konuştu, siz sustunuz. İnişte çay herkese yetti, kimse nasıl olduğunu anlamadı.", olmaz: "Sis indi, zirveyi elli metreden gördünüz. “Zaten oradaydı,” dedi biri. Çay yine de güzeldi." },
  { id: "tiyatro", ad: "Tiyatro", nitelik: "karizma", not: "Masada iki maske: biri gülüyor, öbürü final haftasında.",
    toplanti: ["Doğaçlama: sen kapı oldun. Üç kişi seni çaldı, biri zil aradı.", "Aynı cümleyi on iki kere söyledin. On üçüncüde doğru oldu, kimse kayda almamış.", "Prova uzadı, dekor kısa kaldı. Kralın sarayı iki sandalye, bir perde."],
    gece: "Sahne gecesi", olur: "Işık yandı, yüz kişi karanlıkta nefesini tuttu. Repliğin sonunda biri alkışa erken başladı, herkes ona uydu.", olmaz: "Repliği unuttun, sustun. Seyirci bunu dram sandı. En çok orada alkışladılar." },
  { id: "koro", ad: "Caz Korosu", nitelik: "irade", not: "Masada bir metronom. Önünden geçen herkes farkında olmadan ona uyuyor.",
    toplanti: ["Altolar girdi, baslar bekledi, sen arada kaldın. Hoca “Güzel ses, yanlış ölçü,” dedi.", "Bir akoru bulmanız kırk dakika sürdü. Bulunca kimse nefes almak istemedi.", "Nefes egzersizi yaptınız. Yan salondaki ders sizi klima sandı."],
    gece: "Saatli Bina konseri", olur: "Son akor tavana çıktı, orada biraz oturdu. İnince salon ayağa kalktı.", olmaz: "Bir ölçü erken girdin, on kişi sana güvenip geldi. Yeni bir düzenleme sayıldı." },
  { id: "munazara", ad: "Münazara", nitelik: "zihin", not: "Masada iki sandalye karşılıklı. Boş olana oturan hemen karşı çıkıyor.",
    toplanti: ["Konu: “Ananas pizzaya girer.” Savundun. Kendine inanmadın, jüri inandı.", "Üç dakikan vardı, iki dakikasını selamlamaya verdin. Selamın çok beğenildi.", "Karşı takım haklıydı. Yine de kazandınız. Dönüşte bunu konuştunuz, kimse kazanamadı."],
    gece: "Üniversiteler arası final", olur: "Son sözü sen aldın: “Sayın jüri, haklıyız ve acıktık.” İkisi de kabul edildi.", olmaz: "Karşı takımın son cümlesi güzeldi. Not aldın. Kaybetmenin en iyi yanı bu." },
];
/** On the grass: tea with somebody, a table shared, a walk down to the water, and a night of which nothing more is told. */
export const CIM = {
  otur: [
    "{n} ile çime oturdunuz. Çay bitti, konu bitmedi. Kalktığınızda çimde iki kişilik bir iz kaldı.",
    "{n} hocanın taklidini yaptı. Hoca arkadaydı. Geçer not verdi.",
    "Köpek ikinizin ortasına yattı. {n} bunu “tarafsız bölge” ilan etti.",
    "{n} hayatını anlattı, sen seninkini. Seninki daha uzun sürdü, simit de sendeydi.",
  ],
  ders: [
    "{n} soruyu sesli okudu, üçüncü okuyuşta soru kendini açıkladı.",
    "Notları birleştirdiniz. {n} seninkinden bir cümleyi çerçeveye alacakmış, yanlış ama güzelmiş.",
    "Bir saat, dört konu, iki çay. {n} “Bunu sınavda hatırla,” dedi, çayı kastetti.",
  ],
  yuru: [
    "{n} ile Aşiyan’dan suya indiniz. Yokuş aşağı konuştunuz, yukarı sustunuz. İkisi de güzeldi.",
    "Hisarın dibinde durdunuz. {n} omzuna yaslandı, bir gemi geçti, ikiniz de saymadınız.",
    "{n} elini cebine soktu, seninkine. Mart rüzgârı bahaneydi, takvim başka ay gösteriyordu.",
  ],
  gece: [
    "{n} kapıyı kapattı, ışığı sen kapattın. Prezervatif çekmecedeydi, acele ikinizde. Sabah sekizde çaydanlık öttü, ikiniz de duymazlıktan geldiniz.",
    "Bir film açtınız. Jenerikte öpüştünüz, filmin adını ikiniz de bilmiyorsunuz. Sabah {n} senin tişörtünü giymişti.",
    "Tek kişilik yatak, iki kişilik gece. Sabah {n} yorganın tamamındaydı, sen gülümsemenin.",
  ],
};
export const SENLIK = {
  haber: "Bahar şenliği bugün başladı, üç gün. Orta Saha, dörtten sonra. Dersler var, giren yok.",
  baslik: "Bahar şenliği", not: "Üç gün, çimde sahne, tepede uçurtma. Dersler var, giren yok.",
  olur: [
    "Güneş battı, sahne açıldı, bütün çim ayağa kalktı. Tanımadığın biri omzuna tutundu, tanıdığın biri elini uzattı.",
    "Sucuk ekmek kuyruğunda bir grup kuruldu, adı bulundu, dağıldı. On beş dakika sürdü. En iyi albümleriydi.",
    "Son şarkıda herkes telefonunun ışığını açtı. Boğaz’dan geçen bir gemi de düdük çaldı, tonunda.",
  ],
};
/** What a university has besides its lessons (sim/work/bogazici.ts). `k` is put before what is remembered of it, so that a life can have had two of them. */
export type Kampus = {
  k: string; okul: string; semt: string; on: string; sinif: string[]; /** Others who lie about on the grass. */ cimde: string[];
  kulupler: typeof KULUPLER; senlik: { /** The first of its three days, in May. */ gun: number; baslik: string; not: string; olur: string[] };
  cim: (m: number) => { baslik: string; not: string; bos: string; yer: string; otur: string[] };
  ders: string[]; yuru: string; yuruyus: string[]; gece: string[];
};
export const BOUN: Kampus = {
  k: "", okul: "bgz.", semt: "sariyer", on: "sar.", sinif: SINIF, cimde: ["sar.duru"], kulupler: KULUPLER, senlik: { gun: 18, ...SENLIK },
  cim: () => ({ baslik: "Çimde", not: "Kim müsaitse yanına çök. Çay senden.", bos: "Tanıdığın kimse yok daha. Bir öğrenciyle tanış ya da derse gir; çim kalabalıklaşır.", yer: "Çimde yanındaki yeri ceketiyle tutmuş.", otur: CIM.otur }),
  ders: CIM.ders, yuru: "Boğaz’a kadar yürüyün · bir saat", yuruyus: CIM.yuru, gece: CIM.gece,
};
