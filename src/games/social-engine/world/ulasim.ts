// Network in passenger service, December 2026. A suffix after @ distinguishes namesakes and stays off the signs.
// Ankara: ego.gov.tr/tr/sayfa/1075/rayli-sistem-hizmetleri, m.ego.gov.tr/dosya/indir/27087.pdf p.103
// tcddtasimacilik.gov.tr/baskentray/tr/neredennereye (2027 weekday timetable, Kayaş–Sincan).
// İzmir: izmirmetro.com.tr/ulasim-ag-haritasi, tramizmir.com/ulasim-ag-haritasi, izban.com.tr/Sayfalar/Single.aspx?MenuId=17
// izmir.bel.tr/tr/Haberler/atasehir-kavsagi-tramvay-duragi-nin-adi-flamingo-oldu/57824/156
// izmir.bel.tr/tr/ulasim-hizmetleri/18 (red and blue loops, orange shuttle).
// izmirmetro.com.tr/UploadedFiles/Dosyalar/2020-2024%20STRATEJ%C4%B0K%20PLANI.pdf tables 6 and 7: separate tracks at Alsancak.
// The game keeps its own calendar and economy.
export type Hat = {
  ad: string;
  tur: "metro" | "tramvay" | "banliyo" | "funikuler";
  il: string;
  renk: string;
  tekYon?: true;
  ring?: true;
  /** Platforms on one side of a split alignment. */
  sadeceGidis?: string[];
  sadeceDonus?: string[];
  kisim: { duraklar: string }[];
};
// Station lists, interchanges and openings: metro.istanbul/Hatlarimiz/HatDetay?hat=M5 (also M1A–M9, T1, T3–T5, F1 and F4).
// IETT: iett.istanbul/RouteDetail?hkod=T2 and iett.istanbul/icerik/Tunnel. F3: Vadistanbul, youtube.com/watch?v=oKfTj5fSZFw.
// TCDD: tcddtasimacilik.gov.tr/marmaray/tr/neredennereye and adminapi.tcddtasimacilik.gov.tr/files/pdfs/Faaliyet%20Raporu%202025.pdf pp. 38–39.
// M11: sgb.uab.gov.tr/haberler/arnavutkoy-istanbul-havalimani-metrosu-bir-yildir-hizmette and the 19 June 2026 opening:
// iletisim.gov.tr/turkce/haberler/detay/cumhurbaskanierdogan-halkali-istanbul-havalimani-metro-hatti-acilis-toreninde-konustu
// B1: sgb.uab.gov.tr/haberler/cumhuriyetimizin-100-uncu-yilinda-marmaray-10-yasinda. T6: uab.gov.tr/haberler/tarihi-hat-3-7-milyon-yolcu-tasidi.

const ORTAK = "Yenikapı|Aksaray|Emniyet–Fatih|Topkapı–Ulubatlı|Bayrampaşa–Maltepe|Sağmalcılar|Kocatepe|Otogar";

export const HATLAR: Hat[] = [
  { ad: "M1A", tur: "metro", il: "istanbul", renk: "#e0203a", kisim: [
    { duraklar: ORTAK + "|Terazidere|Davutpaşa–YTÜ|Merter|Zeytinburnu|Bakırköy–İncirli|Bahçelievler|Ataköy–Şirinevler|Yenibosna|DTM–İstanbul Fuar Merkezi|Atatürk Havalimanı" },
  ] },
  { ad: "M1B", tur: "metro", il: "istanbul", renk: "#e0203a", kisim: [
    { duraklar: ORTAK + "|Esenler|Menderes|Üçyüzlü|Bağcılar Meydan|Kirazlı–Bağcılar" },
  ] },
  { ad: "M2", tur: "metro", il: "istanbul", renk: "#2f9a4a", kisim: [
    { duraklar: "Yenikapı|Vezneciler|Haliç|Şişhane|Taksim|Osmanbey|Şişli–Mecidiyeköy|Gayrettepe|Levent|4. Levent|Sanayi Mahallesi|İTÜ–Ayazağa|Atatürk Oto Sanayi|Darüşşafaka|Hacıosman" },
  ] },
  { ad: "M2 Mekik", tur: "metro", il: "istanbul", renk: "#2f9a4a", kisim: [{ duraklar: "Sanayi Mahallesi|Seyrantepe" }] },
  { ad: "M3", tur: "metro", il: "istanbul", renk: "#29a7d6", kisim: [
    // The trains first called at Yıldıztepe on 8 October 2025.
    { duraklar: "Bakırköy Sahil|Özgürlük Meydanı|Bakırköy–İncirli|Haznedar|İlkyuva|Yıldıztepe|Molla Gürani|Kirazlı–Bağcılar" },
    { duraklar: "Kirazlı–Bağcılar|Yenimahalle@bagcilar|Mahmutbey|İSTOÇ|İkitelli Sanayi|Turgut Özal|Siteler|Başak Konutları|Başakşehir–Metrokent" },
    { duraklar: "Başakşehir–Metrokent|Onurkent|Şehir Hastanesi|Toplu Konutlar|Kayaşehir Merkez" },
  ] },
  { ad: "M4", tur: "metro", il: "istanbul", renk: "#e0407f", kisim: [
    { duraklar: "Kadıköy|Ayrılık Çeşmesi|Acıbadem|Ünalan|Göztepe|Yenisahra|Kozyatağı|Bostancı|Küçükyalı|Maltepe|Huzurevi|Gülsuyu|Esenkent|Hastane–Adliye|Soğanlık|Kartal|Yakacık–Adnan Kahveci|Pendik|Tavşantepe" },
    { duraklar: "Tavşantepe|Fevzi Çakmak–Hastane|Yayalar–Şeyhli|Kurtköy|Sabiha Gökçen Havalimanı" },
  ] },
  { ad: "M5", tur: "metro", il: "istanbul", renk: "#7a3a9a", kisim: [
    { duraklar: "Üsküdar|Fıstıkağacı|Bağlarbaşı|Altunizade|Kısıklı|Bulgurlu|Ümraniye|Çarşı|Yamanevler" },
    { duraklar: "Yamanevler|Çakmak|Ihlamurkuyu|Altınşehir|İmam Hatip Lisesi|Dudullu|Necip Fazıl|Çekmeköy" },
    // Sancaktepe Şehir Hastanesi started receiving passengers with the fourth stage on 22 May 2026.
    { duraklar: "Çekmeköy|Meclis|Sarıgazi|Sancaktepe Şehir Hastanesi|Sancaktepe|Samandıra Merkez" },
    { duraklar: "Samandıra Merkez|Veysel Karani|Hasanpaşa|Sultanbeyli" },
  ] },
  { ad: "M6", tur: "metro", il: "istanbul", renk: "#a87a4a", kisim: [{ duraklar: "Levent|Nispetiye|Etiler|Boğaziçi Üniversitesi" }] },
  { ad: "M7", tur: "metro", il: "istanbul", renk: "#e88ab0", kisim: [
    { duraklar: "Yıldız|Fulya|Şişli–Mecidiyeköy" },
    { duraklar: "Şişli–Mecidiyeköy|Çağlayan|Kağıthane|Nurtepe|Alibeyköy|Çırçır Mahallesi|Veysel Karani–Akşemsettin|Yeşilpınar|Kazım Karabekir|Yenimahalle@gop|Karadeniz Mahallesi|Giyimkent–Tekstilkent|Oruç Reis|Göztepe Mahallesi|Mahmutbey" },
  ] },
  { ad: "M8", tur: "metro", il: "istanbul", renk: "#3a6ac0", kisim: [
    { duraklar: "Bostancı@sahil|Emin Ali Paşa|Ayşekadın|Kozyatağı|Küçükbakkalköy|İçerenköy|Kayışdağı|Mevlana|İMES|MODOKO–KEYAP|Dudullu|Huzur|Parseller" },
  ] },
  { ad: "M9", tur: "metro", il: "istanbul", renk: "#edc336", kisim: [
    // Mimar Sinan opened on 30 August 2024. İkitelli Sanayi–Olimpiyat was served by the M3 shuttle before May 2021.
    { duraklar: "Ataköy|Yenibosna|Çobançeşme|29 Ekim Cumhuriyet|Doğu Sanayi|Mimar Sinan|15 Temmuz|Halkalı Caddesi|Atatürk Mahallesi|Bahariye" },
    { duraklar: "Bahariye|MASKO|İkitelli Sanayi" },
    { duraklar: "İkitelli Sanayi|Ziya Gökalp Mahallesi|Olimpiyat" },
  ] },
  { ad: "M11", tur: "metro", il: "istanbul", renk: "#aa55a2", kisim: [
    { duraklar: "Gayrettepe|Kağıthane" },
    { duraklar: "Kağıthane|Hasdal|Kemerburgaz|Göktürk|İhsaniye|İstanbul Havalimanı|Kargo Terminali" },
    { duraklar: "Kargo Terminali|Taşoluk|Arnavutköy Hastane" },
    { duraklar: "Arnavutköy Hastane|İbn Haldun Üniversitesi|Kayaşehir|Olimpiyatköy|Halkalı Stadı|Halkalı" },
  ] },
  // Metro İstanbul youtube.com/watch?v=17Ef-xjSTgA, www.kacdurak.com/duyurular/m12-goztepe-umraniye-acildi/ · Atakent and SBÜ Hastanesi still await passenger service.
  { ad: "M12", tur: "metro", il: "istanbul", renk: "#95624b", kisim: [
    { duraklar: "60. Yıl Parkı|Tütüncü Mehmet Efendi|Sahrayıcedit|Yenisahra|Ataşehir|Finans Merkezi|Site|Çarşı|Kazım Karabekir@umraniye" },
  ] },
  { ad: "T1", tur: "tramvay", il: "istanbul", renk: "#1f5ab0", kisim: [
    { duraklar: "Kabataş|Fındıklı|Tophane|Karaköy|Eminönü|Sirkeci|Gülhane|Sultanahmet|Çemberlitaş|Beyazıt–Kapalıçarşı|Laleli–Üniversite|Aksaray@tramvay|Yusufpaşa|Haseki|Fındıkzade|Çapa–Şehremini|Pazartekke|Topkapı|Cevizlibağ|Merkezefendi|Seyitnizam–Akşemsettin|Mithatpaşa|Zeytinburnu|Mehmet Akif|Merter Tekstil Merkezi|Güngören|Akıncılar|Soğanlı|Yavuzselim|Güneştepe|Bağcılar" },
  ] },
  { ad: "T2", tur: "tramvay", il: "istanbul", renk: "#c53542", kisim: [{ duraklar: "Taksim|Hüseyin Ağa Camii|Galatasaray Lisesi|Odakule|Beyoğlu Tünel" }] },
  { ad: "T3", tur: "tramvay", il: "istanbul", renk: "#aa433d", tekYon: true, ring: true, kisim: [
    { duraklar: "Kadıköy İDO|İskele Camii|Çarşı@kadikoy|Altıyol|Bahariye@kadikoy|Kilise|Moda İlkokulu|Moda|Rızapaşa|Mühürdar|Damga Sokak" },
  ] },
  { ad: "T4", tur: "tramvay", il: "istanbul", renk: "#f08a2a", kisim: [
    { duraklar: "Topkapı|Fetihkapı|Vatan|Edirnekapı|Şehitlik|Demirkapı|Topçular|Rami|Uluyol Bereç|Sağmalcılar@tramvay|Bosna Çukurçeşme|Ali Fuat Başgil|Taşköprü|Karadeniz|Kiptaş–Venezia|Cumhuriyet Mahallesi|50. Yıl–Baştabya|Hacı Şükrü|Yenimahalle@sultangazi|Sultançiftliği|Cebeci|Mescid-i Selam" },
  ] },
  { ad: "T5", tur: "tramvay", il: "istanbul", renk: "#8a6ac8", kisim: [
    { duraklar: "Eminönü|Küçükpazar|Cibali" },
    { duraklar: "Cibali|Fener|Balat|Ayvansaray|Feshane|Eyüpsultan Teleferik|Eyüpsultan Devlet Hastanesi|Silahtarağa Mahallesi|Üniversite|Alibeyköy Merkez|Alibeyköy|Alibeyköy Cep Otogarı" },
  ] },
  { ad: "T6", tur: "tramvay", il: "istanbul", renk: "#658342", kisim: [
    { duraklar: "Sirkeci|Cankurtaran|Kumkapı|Yenikapı@sahil|Cerrahpaşa|Kocamustafapaşa|Yedikule|Kazlıçeşme" },
  ] },
  { ad: "F1", tur: "funikuler", il: "istanbul", renk: "#767879", kisim: [{ duraklar: "Taksim|Kabataş" }] },
  { ad: "F2", tur: "funikuler", il: "istanbul", renk: "#764a38", kisim: [{ duraklar: "Karaköy|Beyoğlu Tünel" }] },
  { ad: "F3", tur: "funikuler", il: "istanbul", renk: "#757688", kisim: [{ duraklar: "Seyrantepe|Vadistanbul" }] },
  { ad: "F4", tur: "funikuler", il: "istanbul", renk: "#a65042", kisim: [{ duraklar: "Boğaziçi Üniversitesi|Aşiyan" }] },
  { ad: "Marmaray", tur: "banliyo", il: "istanbul", renk: "#177693", kisim: [
    { duraklar: "Halkalı|Mustafa Kemal|Küçükçekmece|Florya|Florya Akvaryum|Yeşilköy|Yeşilyurt|Ataköy|Bakırköy|Yenimahalle@bakirkoy|Zeytinburnu@sahil|Kazlıçeşme" },
    { duraklar: "Kazlıçeşme|Yenikapı|Sirkeci|Üsküdar|Ayrılık Çeşmesi" },
    { duraklar: "Ayrılık Çeşmesi|Söğütlüçeşme|Feneryolu|Göztepe@sahil|Erenköy|Suadiye|Bostancı@sahil|Küçükyalı@sahil|İdealtepe|Süreyya Plajı|Maltepe@sahil|Cevizli|Atalar|Başak|Kartal@sahil|Yunus|Pendik@sahil|Kaynarca|Tersane|Güzelyalı|Aydıntepe|İçmeler|Tuzla|Çayırova|Fatih|Osmangazi|Darıca|Gebze" },
  ] },
  { ad: "B2", tur: "banliyo", il: "istanbul", renk: "#427599", kisim: [
    { duraklar: "Halkalı|Konutbirlik|Altınşehir@avrupa|Ispartakule|Bahçeşehir" },
  ] },
  { ad: "Ankaray", tur: "metro", il: "ankara", renk: "#2f8a5a", kisim: [{ duraklar: "AŞTİ|Emek|Bahçelievler|Beşevler|Anadolu–Anıtkabir|Maltepe|Demirtepe|Kızılay|Kolej|Kurtuluş|Dikimevi" }] },
  { ad: "M1", tur: "metro", il: "ankara", renk: "#d8283a", kisim: [{ duraklar: "Kızılay|Sıhhiye|Ulus|Atatürk Kültür Merkezi|Akköprü|İvedik|Yenimahalle|Demetevler|Hastane|Macunköy|Ostim|Batıkent" }] },
  { ad: "M2", tur: "metro", il: "ankara", renk: "#e8b020", kisim: [{ duraklar: "Kızılay|Necatibey|Milli Kütüphane|Söğütözü|MTA|ODTÜ|Bilkent|Tarım Bakanlığı–Danıştay|Beytepe|Ümitköy|Çayyolu|Koru" }] },
  { ad: "M3", tur: "metro", il: "ankara", renk: "#2f6ac8", kisim: [{ duraklar: "Batıkent|Batı Merkezi|Mesa|Botanik|İstanbul Yolu|Eryaman 1-2|Eryaman 5|Devlet Mahallesi|Harikalar Diyarı|Fatih|GOP|OSB–Törekent" }] },
  { ad: "M4", tur: "metro", il: "ankara", renk: "#8a4aa8", kisim: [{ duraklar: "Atatürk Kültür Merkezi|ASKİ|Dışkapı|Meteoroloji|Belediye|Mecidiye|Kuyubaşı|Dutluk|Şehitler" }, { duraklar: "Kızılay|Adliye|Gar|Atatürk Kültür Merkezi" }] },
  { ad: "Başkentray", tur: "banliyo", il: "ankara", renk: "#3978ac", kisim: [{ duraklar: "Kayaş|Köstence|Üreğil|Bağderesi|Mamak|Saimekadın|Demirlibahçe|Cebeci|Kurtuluş|Yenişehir|Ankara|Hipodrom|Gazi Mahallesi|Gazi|Motor Durağı|Behiçbey|Yıldırım|Havadurağı|Etimesgut|Özgüneş|Eryaman YHT|Elvankent|Lale|Sincan" }] },
  { ad: "M1", tur: "metro", il: "izmir", renk: "#d8283a", kisim: [{ duraklar: "Fahrettin Altay|Poligon|Göztepe|Hatay|İzmirspor|Üçyol|Konak|Çankaya|Basmane|Hilal|Halkapınar|Stadyum|Sanayi|Bölge|Bornova|Ege Üniversitesi|Evka 3" }, { duraklar: "Narlıdere Kaymakamlık|100. Yıl Cumhuriyet Şehitlik|Narlıdere İtfaiye|Güzel Sanatlar|Dokuz Eylül Üniversitesi Hastanesi|Çağdaş|Balçova|Fahrettin Altay" }] },
  { ad: "T1", tur: "tramvay", il: "izmir", renk: "#2f9a8a", kisim: [{ duraklar: "Alaybey|Karşıyaka İskele|Nikâh Sarayı|Yunuslar|Bostanlı İskele|Çarşı|Vilayet Evi|Selçuk Yaşar|Atakent|Bilim Müzesi|Mustafa Kemal Atatürk Spor Salonu|Mavişehir@tramvay" }, { duraklar: "Mavişehir@tramvay|Flamingo" }] },
  { ad: "T1 Turuncu", tur: "tramvay", il: "izmir", renk: "#f08a2a", kisim: [{ duraklar: "Mavişehir@tramvay|Çevre Yolu|Ataşehir" }] },
  { ad: "T2", tur: "tramvay", il: "izmir", renk: "#e0407f", sadeceGidis: ["Havagazı"], sadeceDonus: ["Üniversite", "Alsancak Stadyumu"], kisim: [{ duraklar: "Halkapınar|Üniversite|Havagazı|Alsancak Stadyumu|Alsancak Gar|Atatürk Spor Salonu|Hocazade Camii|Kültürpark–Atatürk Lisesi|Gazi Bulvarı|Konak İskele|Karataş|Karantina|Köprü|Sadıkbey|Göztepe@sahil|Güzelyalı|Sanat Merkezi|Üçkuyular|Fahrettin Altay" }] },
  { ad: "T3", tur: "tramvay", il: "izmir", renk: "#3286cd", ring: true, sadeceGidis: ["Katip Çelebi Üniversitesi"], kisim: [{ duraklar: "Flamingo|Semra Aksu|Eski Havaalanı|Yenimahalle|Çiğli Bölge Hastanesi|Ata Sanayi@tramvay|Evka-5|Katip Çelebi Üniversitesi|İAOSB Nedim Uysal Lisesi|Mustafa Kemal Atatürk Bulvarı|İAOSB Müdürlüğü|Kemal Baysak|Nihat Karakartal|Nazım Hikmet Ran" }] },
  { ad: "İZBAN", tur: "banliyo", il: "izmir", renk: "#2467a5", kisim: [
    { duraklar: "Aliağa|Biçerova|Hatundere|Menemen|Egekent 2|Ulukent|Egekent|Ata Sanayi|Çiğli|Mavişehir|Şemikler|Demirköprü|Nergiz|Karşıyaka|Alaybey@tren|Naldöken|Turan|Bayraklı|Salhane|Halkapınar|Alsancak|Hilal|Kemer|Şirinyer|Koşu|İnkılap|Semt Garajı|ESBAŞ|Gaziemir|Sarnıç|Adnan Menderes Havalimanı|Cumaovası|Develi|Tekeli|Pancar|Kuşçuburun|Torbalı|Tepeköy" },
    { duraklar: "Tepeköy|Sağlık|Belevi|Selçuk" },
  ] },
  // Warsaw as it runs in 2027, the three stations towards Karolin included (en.wikipedia.org/wiki/M1_(Warsaw), …/M2_(Warsaw); the builders handed them over in
  // November 2026 and they are expected to open early in 2027: se.pl/warszawa/koniec-budowy-metra-kiedy-otwarcie-stacji-na-bemowie-aa-c5pE-q1mT-u8KR.html).
  { ad: "M1", tur: "metro", il: "varsova", renk: "#2f6fd0", kisim: [{ duraklar: "Kabaty|Natolin|Imielin|Stokłosy|Ursynów|Służew|Wilanowska|Wierzbno|Racławicka|Pole Mokotowskie|Politechnika|Centrum|Świętokrzyska|Ratusz Arsenał|Dworzec Gdański|Plac Wilsona|Marymont|Słodowiec|Stare Bielany|Wawrzyszew|Młociny" }] },
  { ad: "M2", tur: "metro", il: "varsova", renk: "#d8283a", kisim: [
    { duraklar: "Bemowo|Ulrychów|Księcia Janusza|Młynów|Płocka|Rondo Daszyńskiego|Rondo ONZ|Świętokrzyska|Nowy Świat–Uniwersytet|Centrum Nauki Kopernik|Stadion Narodowy|Dworzec Wileński|Szwedzka|Targówek Mieszkaniowy|Trocka|Zacisze|Kondratowicza|Bródno" },
    { duraklar: "Karolin|Chrzanów|Lazurowa|Bemowo" },
  ] },
];
/** The name on the wall. */
export const durakAdi = (s: string): string => s.replace(/@.*/, "");
/** From one station to the next; from one line to another. In minutes. A whole ride on the M4, eighteen stretches, takes 38½ (railwaygazette.com, 2016). */
export const ARA = 2.1;
export const AKTARMA = 6;

// Approximate minutes on foot between separate entrances, not a second train ride.
const IST_GECIT: [string, string, number][] = [
  ["Kayaşehir", "Kayaşehir Merkez", 5], ["Olimpiyatköy", "Olimpiyat", 5],
  ["Tütüncü Mehmet Efendi", "Göztepe@sahil", 5],
  ["Vezneciler", "Laleli–Üniversite", 6], ["Yusufpaşa", "Aksaray", 5], ["Aksaray@tramvay", "Yenikapı", 9],
  ["Topkapı–Ulubatlı", "Vatan", 4], ["Bağcılar Meydan", "Bağcılar", 4], ["Karadeniz Mahallesi", "Kiptaş–Venezia", 5],
  ["Şişhane", "Beyoğlu Tünel", 4], ["Bakırköy", "Özgürlük Meydanı", 5], ["Yenikapı", "Yenikapı@sahil", 8],
  ["Kadıköy", "Kadıköy İDO", 4], ["Kadıköy", "İskele Camii", 3],
];

const GECIT: Record<string, [string, string, number][]> = {
  istanbul: IST_GECIT,
  ankara: [["Gar", "Ankara", 5], ["Yenişehir", "Sıhhiye", 5], ["Adliye", "Yenişehir", 5]],
  izmir: [["Konak", "Konak İskele", 4], ["Alsancak", "Alsancak Gar", 3], ["Alaybey", "Alaybey@tren", 5],
    ["Karşıyaka", "Karşıyaka İskele", 8], ["Çiğli", "Semra Aksu", 4], ["Mavişehir", "Ataşehir", 6]],
};
type Kenar = { to: string; hat: Hat | null; dk: number };
const AG: Record<string, Map<string, Kenar[]>> = Object.create(null);
function ag(il: string): Map<string, Kenar[]> {
  if (AG[il]) return AG[il];
  const g = (AG[il] = new Map<string, Kenar[]>());
  function ekle(a: string, b: string, hat: Hat | null, dk: number, ikiYon = true) {
    g.set(a, [...(g.get(a) ?? []), { to: b, hat, dk }]);
    if (ikiYon) g.set(b, [...(g.get(b) ?? []), { to: a, hat, dk }]);
  }
  for (const hat of HATLAR) if (hat.il === il) for (const k of hat.kisim) {
    const d = k.duraklar.split("|");
    if (hat.ring) d.push(d[0]);
    const gidis = d.filter(s => !hat.sadeceDonus?.includes(s));
    for (let i = 1; i < gidis.length; i++) ekle(gidis[i - 1], gidis[i], hat, ARA, false);
    if (!hat.tekYon) {
      const geri = d.filter(s => !hat.sadeceGidis?.includes(s));
      for (let i = 1; i < geri.length; i++) ekle(geri[i], geri[i - 1], hat, ARA, false);
    }
  }
  for (const [a, b, dk] of GECIT[il] ?? []) if (g.has(a) && g.has(b)) ekle(a, b, null, dk);
  return g;
}
export const istasyonVar = (il: string, ad: string): boolean => ag(il).has(ad);
export type RayYolu = { dk: number; bin: number; hatlar: Hat[]; duraklar: string[]; gun: number };
const devam = (a: Hat | null, b: Hat | null) =>
  !!a && !!b && a.il === "ankara" && /^M[123]$/.test(a.ad) && /^M[123]$/.test(b.ad);

type Adim = { dk: number; at: string; hat: Hat | null; from: Adim | null; bin: number };
/** Keep the incoming line in the state. A walk between platforms counts towards the usual transfer time. */
export function rayla(il: string, a: string, b: string, _gun: number): RayYolu | null {
  const g = ag(il);
  if (a === b || !g.has(a) || !g.has(b)) return null;
  const open = new Map<string, Adim>([[a + "|", { dk: 0, at: a, hat: null, from: null, bin: 0 }]]);
  const done = new Set<string>();
  while (open.size) {
    let key = "", v = Infinity;
    for (const [k, q] of open) if (q.dk < v) [key, v] = [k, q.dk];
    const q = open.get(key)!;
    open.delete(key);
    done.add(key);
    if (q.at === b) {
      if (!q.bin) return null;
      const duraklar: string[] = [], hatlar: Hat[] = [];
      for (let s: Adim | null = q; s; s = s.from) {
        duraklar.unshift(s.at);
        if (s.hat && s.hat !== s.from?.hat) hatlar.unshift(s.hat);
      }
      return { dk: q.dk, bin: q.bin, hatlar, duraklar, gun: 0 };
    }
    for (const e of g.get(q.at) ?? []) {
      // Walking connects platforms. A walk alone is never offered as a train journey.
      if (!e.hat && q.from && !q.hat) continue;
      const k = e.to + "|" + (e.hat?.ad ?? "");
      if (done.has(k)) continue;
      const through = e.hat !== q.hat && devam(e.hat, q.hat);
      const board = e.hat && e.hat !== q.hat && !through;
      const walked = !q.hat && q.from ? q.dk - q.from.dk : 0;
      const dk = q.dk + e.dk + (board && q.bin ? Math.max(0, AKTARMA - walked) : 0);
      if (dk < (open.get(k)?.dk ?? Infinity)) open.set(k, {
        dk, at: e.to, hat: e.hat, from: q, bin: q.bin + (board ? 1 : 0),
      });
    }
  }
  return null;
}
/** Compatibility with the calendar-based registry. Every connected pair is served on day zero. */
export function ilkGun(il: string, a: string, b: string): number | null {
  return rayla(il, a, b, 0)?.gun ?? null;
}

// Minutes from the same meeting point to a second entrance, where there is a choice of stations.
const DIGER: Record<string, [string, number]> = {
  "ankara|Eryaman 1-2": ["Etimesgut", 3],
  "ankara|Sincan": ["OSB–Törekent", 40],
  "izmir|Bayraklı": ["Salhane", 6],
};
type Durak = { istasyon?: string; yuru?: number };
function girisler(il: string, s: Durak): [string, number][] {
  if (!s.istasyon) return [];
  const diger = DIGER[il + "|" + s.istasyon];
  return [[s.istasyon, s.yuru ?? 4], ...(diger ? [diger] : [])];
}
/** Compare complete trips including the walks, keeping platform names and boarding count for the ticket. */
const yollar = new Map<string, RayYolu | null>();
export function semtRayi(il: string, a: Durak, b: Durak, kalkis?: string): RayYolu | null {
  let yol: RayYolu | null = null;
  for (const [x, u] of girisler(il, a)) for (const [y, v] of girisler(il, b)) {
    if (kalkis && x !== kalkis) continue;
    const key = [il, x, y].join("|");
    if (!yollar.has(key)) yollar.set(key, rayla(il, x, y, 0));
    const t = yollar.get(key);
    if (t && (!yol || t.dk + u + v < yol.dk)) yol = { ...t, dk: t.dk + u + v };
  }
  return yol;
}
