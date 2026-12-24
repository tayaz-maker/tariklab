// Apartman · season goals and the year-end report card.
//
// The card is a Turkish school report: subjects, marks out of five, and a note
// from Nuran, who taught for thirty years and still grades everything. After it
// comes what became of each neighbour. [tr, en, pl]

const p = (s, id) => s.building.parts.find((x) => x.id === id)?.condition ?? 0;
const guven = (s) => s.residents.reduce((n, r) => n + r.trust, 0) / Math.max(1, s.residents.length);
const borc = (s) => Object.values(s.apt?.borc || {}).reduce((n, v) => n + v, 0);
const yuk = (s) => s.site?.serviceLoad || 1;
const acik = (s) => s.issues.filter((i) => i.status === "acik").length;

const sistem = (id, hedef, ad) => ({
  id: `sistem-${id}`, ad, sart: (s) => p(s, id) < hedef - 3, kur: () => ({ n: hedef }), bak: (s, h) => p(s, id) >= h.n, simdi: (s) => Math.round(p(s, id)), birim: "%",
});

export const HEDEFLER = [
  sistem("asansor", 70, ["Asansör 70'i geçsin", "Get the lift above 70", "Winda powyżej 70"]),
  { ...sistem("cati", 70, ["Çatı kışa 70'le girsin", "Roof above 70 before winter", "Dach powyżej 70 przed zimą"]), sart: (s, t) => t.mevsim === 0 && p(s, "cati") < 67 },
  { ...sistem("isitma", 68, ["Kazan 68'i geçsin", "Boiler above 68", "Kocioł powyżej 68"]), sart: (s, t) => t.mevsim <= 1 && p(s, "isitma") < 65 },
  sistem("su", 68, ["Tesisat 68'i geçsin", "Plumbing above 68", "Instalacja wodna powyżej 68"]),
  sistem("temizlik", 72, ["Merdiven pırıl pırıl: temizlik 72", "Sparkling stairs: cleaning at 72", "Lśniące schody: czystość 72"]),
  sistem("guvenlik", 68, ["Kapılar kilitli: güvenlik 68", "Doors locked: security at 68", "Zamknięte drzwi: bezpieczeństwo 68"]),
  { id: "borc", ad: ["Aidat borcu yarıya insin", "Halve the unpaid dues", "Zaległości o połowę w dół"], sart: (s) => borc(s) > 700 * yuk(s), kur: (s) => ({ n: Math.round(borc(s) / 2) }), bak: (s, h) => borc(s) <= h.n, simdi: (s) => Math.round(borc(s)), birim: "₺", ters: true },
  { id: "kasa", ad: ["Kasa dolsun", "Fill the cash box", "Napełnić kasę"], kur: (s) => ({ n: Math.round((Math.max(s.finance.cash, 6000 * yuk(s)) + 4500 * yuk(s)) / 500) * 500 }), bak: (s, h) => s.finance.cash >= h.n, simdi: (s) => Math.round(s.finance.cash), birim: "₺" },
  { id: "zamsiz", ad: ["Dönem boyunca zam yok", "No dues rise this season", "Bez podwyżki w tym sezonie"], kur: (s) => ({ n: s.finance.dues }), bak: (s, h) => s.finance.dues <= h.n, simdi: (s, h) => (s.finance.dues <= h.n ? 1 : 0), tek: true },
  { id: "mesele", ad: ["Dönem sonunda en çok 2 açık mesele", "At most 2 open matters at season's end", "Najwyżej 2 otwarte sprawy na koniec sezonu"], kur: () => ({ n: 2 }), bak: (s, h) => acik(s) <= h.n, simdi: (s) => acik(s), ters: true },
  { id: "guven", ad: ["Ortalama güven 60'ı geçsin", "Average trust above 60", "Średnie zaufanie powyżej 60"], sart: (s) => guven(s) < 58, kur: () => ({ n: 60 }), bak: (s, h) => guven(s) >= h.n, simdi: (s) => Math.round(guven(s)), birim: "%" },
  { id: "tur", ad: ["Dört gece turu", "Four night rounds", "Cztery nocne obchody"], kur: (s) => ({ n: 4, b: s.apt?.istat?.tur || 0 }), bak: (s, h) => (s.apt?.istat?.tur || 0) - h.b >= h.n, simdi: (s, h) => (s.apt?.istat?.tur || 0) - h.b },
  { id: "cay", ad: ["Altı kapıda çay", "Tea at six doors", "Herbata pod sześcioma drzwiami"], kur: (s) => ({ n: 6, b: s.apt?.istat?.cay || 0 }), bak: (s, h) => (s.apt?.istat?.cay || 0) - h.b >= h.n, simdi: (s, h) => (s.apt?.istat?.cay || 0) - h.b },
  { id: "soz", ad: ["İki söz tut, hiç bozma", "Keep two promises, break none", "Dotrzymaj dwóch obietnic, żadnej nie złam"], kur: (s) => ({ n: 2, b: s.apt?.istat?.sozTuttu || 0, c: s.apt?.istat?.sozBozdu || 0 }), bak: (s, h) => (s.apt?.istat?.sozTuttu || 0) - h.b >= h.n && (s.apt?.istat?.sozBozdu || 0) <= h.c, simdi: (s, h) => (s.apt?.istat?.sozTuttu || 0) - h.b },
  { id: "kriz", ad: ["Hiçbir mesele krize dönmesin", "Let no matter turn into a crisis", "Żadna sprawa nie może się stać kryzysem"], kur: (s) => ({ n: 0, b: s.apt?.istat?.kriz || 0 }), bak: (s, h) => (s.apt?.istat?.kriz || 0) <= h.b, simdi: (s, h) => ((s.apt?.istat?.kriz || 0) <= h.b ? 1 : 0), tek: true },
  { id: "baris", ad: ["Okan ile Nuran barışsın", "Make peace between Okan and Nuran", "Pogodzić Okana z Nuran"], sart: (s) => (s.residents.find((r) => r.id === "r7")?.relations?.r6 ?? 0) < -10, kur: () => ({ n: 0 }), bak: (s, h) => (s.residents.find((r) => r.id === "r7")?.relations?.r6 ?? -99) >= h.n, simdi: (s) => Math.round(s.residents.find((r) => r.id === "r7")?.relations?.r6 ?? 0) },
];

/** 0..1 towards the goal, for the little bar next to it. */
export function hedefYol(s, h) {
  const t = HEDEFLER.find((x) => x.id === h.id);
  if (!t) return 0;
  const n = t.simdi(s, h);
  if (t.tek) return n ? 1 : 0;
  if (t.id === "baris") return Math.max(0, Math.min(1, (n + 50) / 50));
  if (t.ters) return n <= h.n ? 1 : Math.max(0, Math.min(0.95, h.n / Math.max(1, n)));
  return Math.max(0, Math.min(1, n / Math.max(1, h.n)));
}

// ---- the report card -------------------------------------------------------------

const kis = (n) => Math.max(0, Math.min(100, Math.round(n)));
export const DERSLER = [
  { id: "bina", agir: 25, ad: ["Bina Bilgisi", "Building Studies", "Wiedza o budynku"] },
  { id: "kasa", agir: 20, ad: ["Hesap", "Arithmetic", "Rachunki"] },
  { id: "borc", agir: 10, ad: ["Aidat Toplama", "Collecting Dues", "Zbieranie opłat"] },
  { id: "guven", agir: 25, ad: ["Komşuluk", "Neighbourliness", "Sąsiedztwo"] },
  { id: "soz", agir: 10, ad: ["Sözünde Durma", "Keeping Your Word", "Dotrzymywanie słowa"] },
  { id: "hedef", agir: 10, ad: ["Ev Ödevi", "Homework", "Praca domowa"] },
];
export const NOTLAR = [
  ["Zayıf", "Fail", "Niedostateczny"], ["Geçer", "Pass", "Dopuszczający"], ["Orta", "Fair", "Dostateczny"], ["İyi", "Good", "Dobry"], ["Pekiyi", "Excellent", "Bardzo dobry"],
];
export const notu = (puan) => (puan >= 80 ? 5 : puan >= 62 ? 4 : puan >= 45 ? 3 : puan >= 28 ? 2 : 1);

const UNVAN = [
  { id: "efsane", bak: (_i, _s, p) => p >= 82, ad: ["Apartman Efsanesi", "Legend of the Building", "Legenda kamienicy"], alt: ["Bir gün bu merdivene adın verilecek.", "One day they'll name the staircase after you.", "Kiedyś nazwą tak klatkę schodową."] },
  { id: "sandiksiz", bak: (i) => i.acil >= 5, ad: ["Sandıksız Yönetici", "Manager Without a Ballot", "Zarządzanie bez głosowania"], alt: ["Yarın oylarız, dedi. Beş kere dedi.", "“We'll vote tomorrow.” Five times.", "„Jutro zagłosujemy.” Pięć razy."] },
  { id: "bant", bak: (_i, _s, _p, yama) => yama >= 8, ad: ["Bant Kralı", "Duct Tape Royalty", "Mistrzostwo taśmy klejącej"], alt: ["Bu bina ayakta, çünkü bant da ayakta.", "The building stands because the tape does.", "Budynek stoi, bo taśma trzyma."] },
  { id: "zam", bak: (i) => i.zam >= 5, ad: ["Zam Şampiyonu", "Champion of Rises", "Rekord podwyżek"], alt: ["Aidat çıktı, yönetici inmedi.", "The dues went up; the manager didn't come down.", "Opłaty w górę, zarządca w miejscu."] },
  { id: "soz", bak: (i) => i.sozTuttu >= 8 && i.sozBozdu <= 1, ad: ["Sözü Senet", "Word Like a Contract", "Słowo jak umowa"], alt: ["Bu apartmanda noter işsiz kaldı.", "The notary went out of business.", "Notariusz stracił pracę."] },
  { id: "fener", bak: (i) => i.tur >= 16, ad: ["El Fenerli", "Keeper of the Torch", "Z latarką przez noc"], alt: ["Kediler bile bu ayak sesini tanıyor.", "Even the cats know those footsteps.", "Nawet koty znają te kroki."] },
  { id: "cay", bak: (i) => i.cay >= 22, ad: ["Demli Yönetici", "Strongly Brewed", "Mocno zaparzona władza"], alt: ["Yılda 22 kapı, 44 bardak, bir mide.", "22 doors, 44 glasses, one stomach.", "22 drzwi, 44 szklanki, jeden żołądek."] },
  { id: "onlem", bak: (i) => i.onlenen >= 7, ad: ["Olmadan Önce", "Before It Happens", "Zanim się stanie"], alt: ["En iyi arıza, kimsenin duymadığıdır.", "The best breakdown is one nobody hears about.", "Najlepsza awaria to ta, o której nikt nie słyszał."] },
  { id: "sevilen", bak: (_i, _s, p) => p >= 68, ad: ["Kapıcıdan Sonra En Sevilen", "Second Only to the Caretaker", "Tuż za dozorcą w rankingu"], alt: ["Kapıcı on yıldır yok. Yine de ikinci oldun.", "There's been no caretaker for ten years. You still came second.", "Dozorcy nie ma od dziesięciu lat. I tak drugie miejsce."] },
  { id: "idare", bak: (_i, _s, p) => p >= 52, ad: ["İdareci", "The One Who Gets By", "Jakoś to będzie"], alt: ["Bina ayakta, sen ayakta. Buna yönetim denir.", "The building's standing and so are you. That's management.", "Budynek stoi, ty też. To się nazywa zarządzanie."] },
  { id: "aidat", bak: (_i, _s, p) => p >= 36, ad: ["Aidatı Topladı, Sevgiyi Toplayamadı", "Collected Dues, Not Love", "Opłaty zebrane, sympatia nie"], alt: ["Makbuzlar tam. Selamlar eksik.", "All receipts accounted for. Greetings missing.", "Pokwitowania się zgadzają. Pozdrowień brak."] },
  { id: "anahtar", bak: () => true, ad: ["Anahtarı Teslim Eden", "Handed Back the Keys", "Klucze oddane"], alt: ["Merdiven boşluğunda hâlâ adın yankılanıyor. İyi manada değil.", "Your name still echoes in the stairwell. Not in a good way.", "Twoje imię wciąż niesie się po klatce. Nie w dobrym sensie."] },
];
export const unvan = (id) => UNVAN.find((x) => x.id === id) || UNVAN.at(-1);

export const HOCA_NOTU = [
  ["Öğrenci sınıfta mevcut, derste yok. Velisi görüşmeye gelsin. Velisi yoksa Fatma Hanım gelsin.", "Present in class, absent in spirit. I'd like to see the parents. Failing that, Fatma.", "Obecność na lekcjach jest, uwagi brak. Proszę o kontakt rodziców. Jeśli brak rodziców, to Fatma."],
  ["Çaba var, yöntem yok. Saat 22.00'den sonra karar almayı bıraksın.", "Effort, yes. Method, no. Should stop making decisions after 10 p.m.", "Wysiłek jest, metody brak. Proszę nie podejmować decyzji po 22:00."],
  ["Orta karar bir öğrenci. Defteri düzenli, asansörü değil.", "A middling pupil. The notebook is tidy; the lift is not.", "Średnio. Zeszyt porządny, winda nie."],
  ["Derse katılıyor, parmak kaldırıyor, çayı demli getiriyor. Gürültü konusunda biraz daha gayret.", "Takes part, raises a hand and brings strong tea. Could try harder on the noise.", "Aktywność na lekcjach, ręka w górze, mocna herbata. Nad hałasem trzeba popracować."],
  ["Otuz yıllık öğretmenlik hayatımda ikinci kez yıldız veriyorum. Birincisi bendim.", "In thirty years of teaching this is my second gold star. The first was mine.", "W ciągu trzydziestu lat nauczania to moja druga złota gwiazda. Pierwsza była dla mnie."],
];

/** What became of them: [if things went well, if they did not]. */
export const SONRASI = {
  r0: [["Ihlamurun altına bir bank koydu. Üstünde “Oturmak serbest” yazıyor.", "Put a bench under the linden. It says “Sitting allowed”.", "Ustawił ławkę pod lipą. Z napisem „Można siadać”."], ["Merdivende artık yalnız kendi kendine konuşuyor. Kendine de katılmıyor.", "Now talks only to himself on the stairs, and disagrees.", "Na schodach rozmawia już tylko ze sobą. I się nie zgadza."]],
  r1: [["Kedi sayısı altı oldu. Yedincisinin adı seninki.", "She has six cats now. The seventh has your name.", "Kotów jest już sześć. Siódmy nosi twoje imię."], ["Kapısını araladı, kediyi içeri aldı, seni almadı.", "She opened the door a crack, let the cat in, and not you.", "Uchyliła drzwi, wpuściła kota, ciebie nie."]],
  r2: [["Son taksiti bozuk parayla ödedi. Çocuklar sayarak getirdi.", "Paid the last instalment in coins. The children had counted them.", "Ostatnią ratę zapłacił bilonem. Dzieci same policzyły."], ["Taşındı. Kovaları bıraktı.", "He moved out. He left the buckets.", "Wyprowadził się. Wiadra zostawił."]],
  r3: [["Binanın bakım tablosunu üniversitede örnek ders diye anlatıyor.", "Uses the building's maintenance table as a case study at the university.", "Omawia tabelę konserwacji budynku na uczelni jako przykład."], ["Tablonun başlığını değiştirdi: “Nasıl yapılmaz.”", "Renamed the table: “How not to”.", "Zmieniła tytuł tabeli na „Jak tego nie robić”."]],
  r4: [["Dairesinin değeri arttı. Satmadı. “Komşuluk da değer,” dedi, sonra inkâr etti.", "His flat went up in value. He didn't sell. “Neighbours are an asset too,” he said, then denied it.", "Mieszkanie zyskało na wartości. Nie sprzedał. „Sąsiedzi to też wartość” – powiedział, po czym się wyparł."], ["Satılık ilanı astı: “Yönetici hariç her şey dahil.”", "Put up a sign: “For sale. Everything included except the manager.”", "Wywiesił ogłoszenie: „Sprzedam. W cenie wszystko prócz zarządcy.”"]],
  r5: [["Kızı okuma yazmayı panodaki kararlarla öğrendi. İlk cümlesi: “Kabul edildi.”", "Her daughter learned to read from the notice board. First sentence: “Motion carried.”", "Córka nauczyła się czytać z tablicy ogłoszeń. Pierwsze zdanie: „Przyjęto”."], ["Kızı ilk cümlesini yazdı: “Bozuktur, binmeyiniz.”", "Her daughter wrote her first sentence: “Out of order.”", "Córka napisała pierwsze zdanie: „Nieczynne”."]],
  r6: [["Nuran Hoca'ya sessiz bir raf yaptı. Vidasız. Bir gün sürdü, düştü.", "Built Nuran a silent shelf. No screws. It lasted a day.", "Zrobił Nuran cichą półkę. Bez śrub. Wytrzymała dzień."], ["Bir duvar daha yıktı. Kendi duvarı mıydı, hâlâ tartışılıyor.", "Knocked down another wall. Whether it was his is still debated.", "Zburzył kolejną ścianę. Czy własną, to kwestia sporna."]],
  r7: [["Desibel ölçeri çekmeceye kaldırdı. Pillerini çıkarmadı.", "Put the decibel meter in a drawer. She left the batteries in.", "Schowała decybelomierz do szuflady. Baterii nie wyjęła."], ["Yönetmeliğin 14. baskısını sana imzalayıp verdi.", "Gave you a signed copy of the regulations, fourteenth edition.", "Podarowała ci podpisany regulamin, wydanie czternaste."]],
  r8: [["“Ben burada uzun durmam,” dedi. Dördüncü yıl.", "“I'm not staying here long,” he said. Fourth year.", "„Długo tu nie zostanę” – powiedział. Czwarty rok."], ["Gitti. Motorunun yeri hâlâ onun.", "He left. The parking spot is still his.", "Wyjechał. Miejsce na motor nadal jest jego."]],
  r9: [["Oğlu Almanya'dan geldi, asansöre binip “Bizim burası değişmiş,” dedi.", "Her son came from Germany, took the lift and said “This place has changed.”", "Syn przyjechał z Niemiec, wsiadł do windy i powiedział: „Tu się zmieniło.”"], ["Defterini kapattı. İçinde ne yazdığını yalnız sen merak ediyorsun.", "She closed her notebook. You're the only one wondering what's in it.", "Zamknęła zeszyt. Tylko ty się zastanawiasz, co w nim jest."]],
  r10: [["Menüye “Yönetici Lahmacunu” ekledi. Acılı, ama adil.", "Added the “Manager's Lahmacun” to the menu. Spicy but fair.", "Dodał do menu „lahmacun zarządcy”. Ostry, ale sprawiedliwy."], ["Kepengi indirdi. Merdiven artık hiçbir şey kokmuyor. Herkes özledi.", "Pulled down the shutter. The stairs smell of nothing now. Everyone misses it.", "Opuścił roletę. Na klatce nic już nie pachnie. Wszyscy tęsknią."]],
  r11: [["Borcu bitti. Makbuzu çerçeveletti, çocuklarına göstermedi.", "The debt is gone. She framed the receipt and never showed the children.", "Długu już nie ma. Oprawiła pokwitowanie, dzieciom nie pokazała."], ["Başka mahalleye taşındı. Posta kutusundaki adı kimse sökmedi.", "She moved to another neighbourhood. Nobody took her name off the mailbox.", "Przeprowadziła się do innej dzielnicy. Nazwiska ze skrzynki nikt nie zdjął."]],
  r12: [["Duvar gazetesi ikinci yılına girdi. Abone sayısı: on altı kapı, bir kedi.", "The wall newspaper entered its second year. Subscribers: sixteen doors and a cat.", "Gazetka ścienna wchodzi w drugi rok. Prenumeratorzy: szesnaście drzwi i kot."], ["Son sayının manşeti boştu. Altında “Söyleyecek bir şey kalmadı” yazıyordu.", "The last issue's headline was blank. Below it: “Nothing left to say.”", "Ostatni numer miał pustą czołówkę. Pod spodem: „Nie ma już nic do powiedzenia”."]],
  r13: [["Çatıya çıktı, uzun uzun baktı, indi. “Sağlam,” dedi. Bu bir övgüydü.", "He went up on the roof, looked for a long time and came down. “Solid,” he said. It was praise.", "Wszedł na dach, długo patrzył, zszedł. „Solidny” – powiedział. To była pochwała."], ["Yağmur defterinin yeni cildine başladı.", "He started a new volume of his rain diary.", "Zaczął nowy tom dziennika deszczów."]],
  r14: [["İlk kez toplantıya geldi. Avukatı da geldi, o da sevdi.", "Came to a meeting for the first time. So did her lawyer, who enjoyed it.", "Pierwszy raz przyszła na zebranie. Adwokat też. Spodobało mu się."], ["Avukatından bir mektup geldi. İçinde yalnız “Geçmiş olsun” yazıyordu.", "A letter came from her lawyer. All it said was “Get well soon.”", "Przyszło pismo od jej adwokata. Było w nim tylko „Współczuję”."]],
  r15: [["Dükkânının camına yazdı: “Bu binaya vida beleş.”", "Wrote on his shop window: “Free screws for this building.”", "Napisał na witrynie: „Dla tego budynku śruby gratis”."], ["Bant satışından yeni araba aldı.", "Bought a new car with the profits from duct tape.", "Za zysk z taśmy klejącej kupił nowe auto."]],
};

/** Everything the card needs, computed once when the year closes. */
export function karneYaz(s, gecti) {
  // A later year is marked on its own work, not on everything since the first October.
  const bas = s.apt.yilBasi || {};
  const i = Object.fromEntries(Object.entries(s.apt.istat).map(([k, n]) => [k, n - (bas.istat?.[k] || 0)]));
  const yama = (s.flags?.cheapCount || 0) - (bas.yama || 0);
  const y = yuk(s);
  const kasaNot = s.finance.cash <= 0 ? 8 : 22 + (s.finance.cash / (19000 * y)) * 78;
  const soz = i.sozTuttu + i.sozBozdu;
  const hedef = s.apt.hedefSonuc.slice(-8);
  const puanlar = {
    bina: kis(((s.building.condition - 34) / 48) * 100),
    kasa: kis(kasaNot),
    borc: kis(100 - (borc(s) / (3600 * y)) * 100),
    guven: kis(((guven(s) - 36) / 42) * 100),
    soz: soz ? kis((i.sozTuttu / soz) * 100 - (soz < 3 ? 12 : 0)) : 50,
    hedef: hedef.length ? kis((hedef.filter((h) => h.oldu).length / hedef.length) * 100) : 40,
  };
  const toplam = Math.round(DERSLER.reduce((n, d) => n + puanlar[d.id] * d.agir, 0) / 100) - (gecti ? 0 : 8);
  const puan = Math.max(0, toplam);
  const u = gecti || puan >= 52 ? UNVAN.find((x) => x.bak(i, s, puan, yama)) : UNVAN.at(-1);
  return {
    hafta: s.week - Math.max(1, bas.hafta || 1), gecti, puan, puanlar, unvan: u.id, kasa: Math.round(s.finance.cash), borc: Math.round(borc(s)), bina: s.building.condition, guven: Math.round(guven(s)),
    istat: i, yama,
    sonra: Object.fromEntries([...s.residents.map((r) => [r.id, r.trust >= 52 ? 0 : 1]), ["r14", puan >= 60 ? 0 : 1], ["r15", yama >= 6 ? 1 : 0]]),
  };
}
