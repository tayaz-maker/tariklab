/**
 * TarikLab lightweight i18n.
 * Preference key: tariklab.language
 * Changing language never writes gameplay saves.
 */
(function (root) {
  const KEY = "tariklab.language";
  const listeners = new Set();

  const EN = {
    "portal.lab": "Game Lab",
    "portal.games": "Games",
    "portal.playable": "playable",
    "portal.soon": "Coming Soon",
    "portal.play": "Play",
    "portal.sources": "Resources",
    "portal.back": "← Games",
    "portal.openGame": "Open {title}",
    "footer.rights": "© 2026 TarikLab. All rights reserved.",
    "lang.tr": "TR",
    "lang.en": "EN",
    "lang.label": "Language",
    "common.save": "Save",
    "common.load": "Load",
    "common.delete": "Delete",
    "common.newGame": "New Game",
    "common.continue": "Continue",
    "common.howTo": "How to Play",
    "common.back": "Back",
    "common.close": "Close",
    "common.confirm": "Confirm",
    "common.cancel": "Cancel",
    "common.reset": "Reset",
    "common.slot": "Slot",
    "common.emptySlot": "Empty slot",
    "common.corruptSave": "Corrupt save",
    "common.full": "occupied",
    "common.empty": "empty",
    "common.help": "How to Play",
    "common.difficulty": "Difficulty",
    "common.easy": "Easy",
    "common.medium": "Medium",
    "common.hard": "Hard",
    "common.restart": "Restart",
    "common.undo": "Undo",
    "common.hint": "Hint",
    "nw.meetingNight": "Meeting Night",
    "nw.inspect": "Inspect",
    "nw.policy": "Policy",
    "nw.major": "Major decision",
    "nw.advanceWork": "Act / advance",
    "nw.returnPhone": "Return it",
    "nw.monthTick": "Advance month",
    "nw.weekTick": "Advance week",
    "nw.advance": "Advance",
    "nw.ready": "Slot {n} ready",
    "nw.newSave": "Start a new save.",
    "nw.slots": "Save slots",
    "nw.grand": "1923→2030",
    "nw.targeted": "Directed",
    "apartman.meeting": "Meeting Night",
    "credits.title": "Resources",
    "credits.kicker": "TarikLab · games and technical structure",
    "cete.helpTitle": "How to Play",
  };

  const PL = {
    "portal.lab": "Laboratorium gier", "portal.games": "Gry", "portal.playable": "dostępne",
    "portal.soon": "Wkrótce", "portal.play": "Graj", "portal.sources": "Materiały źródłowe",
    "portal.back": "← Gry", "portal.openGame": "Otwórz: {title}",
    "footer.rights": "© 2026 TarikLab. Wszelkie prawa zastrzeżone.",
    "lang.tr": "TR", "lang.en": "EN", "lang.pl": "PL", "lang.label": "Język",
    "common.save": "Zapisz", "common.load": "Wczytaj", "common.delete": "Usuń",
    "common.newGame": "Nowa gra", "common.continue": "Kontynuuj", "common.howTo": "Jak grać",
    "common.back": "Wstecz", "common.close": "Zamknij", "common.confirm": "Potwierdź",
    "common.cancel": "Anuluj", "common.reset": "Resetuj", "common.slot": "Slot",
    "common.emptySlot": "Pusty slot", "common.corruptSave": "Uszkodzony zapis",
    "common.full": "zajęty", "common.empty": "pusty", "common.help": "Jak grać",
    "common.difficulty": "Poziom trudności", "common.easy": "Łatwy", "common.medium": "Średni", "common.hard": "Trudny",
    "common.restart": "Zacznij od nowa", "common.undo": "Cofnij", "common.hint": "Podpowiedź",
    "credits.title": "Materiały źródłowe", "credits.kicker": "TarikLab · gry i struktura techniczna",
  };

  const PHRASE = {
    "Kâğıt": "Paper",
    "Kâğıt yok.": "No papers.",
    "Kâğıt seç.": "Select a paper.",
    "Okundu, kaldır": "Read; file away",
    "Ağza bırak": "Spread the word",
    "Mahalle duruyor.": "The neighbourhood holds.",
    "Sokak seni gördü.": "The street noticed you.",
    "DOSYA": "DOSSIER",
    "Korku": "Fear",
    "Nam": "Renown",
    "BU HAFTA": "THIS WEEK",
    "Kuşanılan:": "Equipped:",
    "Kayıt güncel": "Save up to date",
    "Kayıt yazılamadı. Yedek ekranından metni kopyalayıp sakla; bu sayfayı kapatma.": "The save could not be written. Copy and keep the text from the backup screen; keep this page open.",
    "Etkin polis teması ve açık komiser kâğıdı gerekli.": "An active police contact and an open officer paper are required.",
    "Bu haftaya ait açık tüyo ve etkin polis teması gerekli.": "An open tip for this week and an active police contact are required.",
    "Bu hafta kepenk zaten indirildi.": "The shutters have already been closed this week.",
    "Atama korunuyor; görevde değil.": "Assignment retained; currently unavailable.",
    "Terör yükseldi. Bu sokakta iş planı bu hafta kilitli.": "Terror rose. Job planning on this street is locked this week.",
    "← Oyunlar": "← Games",
    Oyunlar: "Games",
    "Oyun Laboratuvarı": "Game Lab",
    Yakında: "Coming Soon",
    oynanabilir: "playable",
    Kaynaklar: "Resources",
    "Tüm hakları saklıdır.": "All rights reserved.",
    "© 2026 TarikLab. Tüm hakları saklıdır.": "© 2026 TarikLab. All rights reserved.",
    Kaydet: "Save",
    Yükle: "Load",
    Sil: "Delete",
    "Yeni oyun": "New Game",
    "Yeni Oyun": "New Game",
    "Yeni labirent": "New maze",
    Devam: "Continue",
    Geri: "Back",
    Kapat: "Close",
    Onayla: "Confirm",
    İptal: "Cancel",
    Sıfırla: "Reset",
    "Nasıl oynanır": "How to Play",
    "Nasıl Oynanır": "How to Play",
    "Nasıl oynanır?": "How to Play?",
    "? Nasıl Oynanır": "? How to Play",
    "Boş slot": "Empty slot",
    Boş: "Empty",
    "Bozuk kayıt": "Corrupt save",
    "Kayıt okunamıyor": "Save unreadable",
    dolu: "occupied",
    boş: "empty",
    Zorluk: "Difficulty",
    Kolay: "Easy",
    Orta: "Medium",
    Zor: "Hard",
    Yerleşim: "Placement",
    Mod: "Mode",
    "Bilgisayara karşı": "Versus computer",
    "Sırayla (aynı cihaz)": "Hotseat (same device)",
    "Döndür (R)": "Rotate (R)",
    "Kendin yerleştir": "Auto-place",
    "Filoyu sıfırla": "Reset fleet",
    "Savaşı başlat": "Start battle",
    "Kayıt yerleri": "Save slots",
    "Yeni bir kayıt başlat.": "Start a new save.",
    // TC SIM: navigation, primary controls, new-game gate, save/status text.
    "Yaşam Yönetimi": "Life Management",
    "ANA SAYFA": "HOME",
    BEN: "ME",
    TAKVİM: "CALENDAR",
    PARA: "MONEY",
    FİNANS: "FINANCE",
    MARKET: "MARKET",
    İŞ: "WORK",
    EĞİTİM: "EDUCATION",
    KİŞİLER: "PEOPLE",
    "AİLE / İLİŞKİLER": "FAMILY / RELATIONS",
    EV: "HOUSE",
    BEDEN: "BODY",
    GEÇMİŞ: "HISTORY",
    "YIL DOSYASI": "YEAR FILE",
    Bugün: "Today",
    Gelenler: "Inbox",
    Sen: "You",
    Hafta: "Week",
    Para: "Money",
    Çarşı: "Market street",
    Emlak: "Property",
    İnsanlar: "People",
    Yakınlar: "Your people",
    "Yıl dosyası": "Year file",
    "Ne alacaksın?": "What are you getting?",
    "Paran ve borcun": "Your money and debts",
    "Çarşıya geç": "Open the market",
    "Emlak'a geç": "Open Property",
    "Ev, araç ve mal": "Home, vehicle and goods",
    "Alım ve satışı Emlak ekranında yönet": "Buy and sell on the Property screen",
    "Ev, araç ve kalıcı eşya Emlak'ta. Kredi borcu bu ekranda kalır.": "Housing, vehicles and owned goods are in Property. Credit stays on this screen.",
    "Konut, araç ve kalıcı eşya burada. Nakit, kredi ve yatırım Para ekranında kalır. Günlük harcama Çarşı'dadır.": "Housing, vehicles and owned goods are here. Cash, credit and investments stay on Money. Daily spending is on the market street.",
    "Henüz kalıcı eşya yok. Çarşıdan alabilirsin.": "No owned items yet. Buy them on the market street.",
    "Ev ve bakım": "Home and upkeep",
    "Kahve, gece, hediye ve riskli alışveriş Çarşı'da.": "Coffee, nights, gifts and risky buys are on the market street.",
    "Kendine bak": "Look after yourself",
    "Ev işi": "House work",
    "Evde akşam": "Night in",
    "Gece, 18+": "Night, 18+",
    "Hat ve ekran": "Line and screen",
    "O günün işi": "Of that time",
    "Üstün başın": "What you wear",
    Bedenin: "Your body",
    "Risk, 18+": "Risk, 18+",
    Cihaz: "Device",
    Yol: "Getting around",
    Kaçış: "Get away",
    Dışarı: "Out",
    Mutfak: "Groceries",
    "Eve bir şey": "For the house",
    "İdare eder": "Getting by",
    "Evi düzgün": "The house is in order",
    Gösterişli: "Showy",
    Hediye: "Gift",
    Hobi: "Hobby",
    İş: "Work",
    Eğitim: "Education",
    Ev: "Home",
    Beden: "Body",
    Geçmiş: "History",
    "Alım, satış ve borçları Para ekranında yönet": "Buy, sell and debts live on the Money screen",
    "Üst şeritten Gelenler, Hafta, Para, Yakınlar ve Beden'e doğrudan geçersin. Alışveriş Çarşı'da, ev ve araç Emlak'tadır. Diğer bölümler aşağıdaki menüdedir. Gelenler bekleyen kararları ve son gelişmeleri tek yerde toplar; açık olay bitmeden hafta ilerlemez.": "From the top bar you go straight to Inbox, Week, Money, Your people and Body. Shopping is on the market street; home and vehicle are in Property. Other sections sit in the menu below. Inbox gathers pending decisions and recent news; the week does not advance while an event is open.",
    "Beden ekranı enerji/stres/sağlığını, Hafta bekleyen randevu ve gecikmiş sonuçlarını, Yıl dosyası her yılın özetini tutar. İnsanlar ve Yakınlar sekmeleri güven, yakınlık ve gerilim gibi ilişkisel göstergeleri taşır.": "Body tracks energy, stress and health. Week holds pending appointments and late results. Year file keeps each year's digest. People and Your people carry trust, closeness and tension.",
    "Oyun bölümleri": "Game sections",
    "Yaşam raporu": "Life report",
    "Haftayı ilerlet": "Advance the week",
    İsim: "Name",
    Kimlik: "Identity",
    "Belirtmek istemiyorum": "Prefer not to say",
    Kadın: "Woman",
    Erkek: "Man",
    "Başlangıç profili": "Starting profile",
    Dengeli: "Balanced",
    Hırslı: "Ambitious",
    Sosyal: "Social",
    "Aile ortamı": "Family background",
    "Aile yapısı": "Family structure",
    "Çekirdek Aile": "Nuclear family",
    "Geniş Aile": "Extended family",
    "Kök Aile": "Stem family",
    "Tek Ebeveynli Aile": "Single-parent family",
    Rastgele: "Random",
    "Maddi başlangıç": "Financial start",
    "Eğitim geçmişi": "Education background",
    "Sosyal çevre": "Social circle",
    "Askerlik durumu": "Military status",
    "Bu yaşamda yükümlülük yok": "No obligation in this life",
    "Yükümlülük var": "Has an obligation",
    "Başlangıç dönemi": "Starting era",
    Başlangıç: "Start",
    "Günümüz · mevcut başlangıç": "Present day · current start",
    "18 Nisan 1999 · 1 Ocak 2026'ya kadar": "18 April 1999 · through 1 January 2026",
    "1980'lerden seed'li başlangıç · 1 Ocak 2026'ya kadar": "Seeded 1980s start · through 1 January 2026",
    "Tekrar üretim seed'i": "Replay seed",
    "Seed aynı kaldığında 1980'ler başlangıcı da aynı kalır.": "The same seed always selects the same 1980s start.",
    "Sabit başlangıç: 18 Nisan 1999. Hedef: 1 Ocak 2026.": "Fixed start: 18 April 1999. End date: 1 January 2026.",
    "Günümüz seçeneği mevcut başlangıç ve kayıt davranışını korur.": "The present-day option keeps the existing start and save behavior.",
    "Bu slota yeni hayat": "New life in this slot",
    "Otomatik kaydedildi.": "Autosaved.",
    "Elle kaydedildi.": "Saved manually.",
    "Sakin bir hafta geçti.": "A quiet week passed.",
    "Toplantı Gecesi": "Meeting Night",
    İncele: "Inspect",
    Politika: "Policy",
    "Büyük karar": "Major decision",
    "İş / ilerle": "Act / advance",
    "İade et": "Return it",
    "Ay ilerle": "Advance month",
    "Hafta ilerle": "Advance week",
    İlerle: "Advance",
    Hedefli: "Directed",
    "büyük kampanya": "grand campaign",
    dönem: "period",
    kapandı: "closed",
    Durum: "Status",
    Genel: "Overview",
    Sakinler: "Residents",
    Bina: "Building",
    "Aidat/Kasa": "Dues / Treasury",
    Meseleler: "Issues",
    Toplantı: "Meeting",
    Yüküm: "Obligations",
    Fırsat: "Opportunity",
    İlişkiler: "Relations",
    Hayat: "Life",
    Karar: "Decision",
    "Zaman kıtlığı": "Time scarcity",
    "Baştan çöz": "Solve from start",
    "Yeniden başlat": "Restart",
    "Yeniden kur": "Reset board",
    "Geri al": "Undo",
    İpucu: "Hint",
    "Tahtayı çevir": "Flip board",
    Hamleler: "Moves",
    Hamle: "Moves",
    Süre: "Time",
    "En kısa": "Shortest",
    "Kalan taş": "Pegs left",
    "En iyin": "Your best",
    "Kurallar ve kontroller": "Rules and controls",
    "İki oyuncu": "Two players",
    "İki Oyuncu": "Two Players",
    "Bilgisayara Karşı": "Versus Computer",
    "Oyun modu": "Game mode",
    "Yukarı git": "Move up",
    "Sola git": "Move left",
    "Sağa git": "Move right",
    "Aşağı git": "Move down",
    "18+ onay": "18+ confirmation",
    "18 yaşından büyüğüm": "I am 18 or older",
    "Dosya aç": "Open a file",
    "İsmin, semtin, raconun": "Your name, hood, racon",
    Ad: "Name",
    Semt: "Neighborhood",
    "Oyun kilitlendi": "The game locked up",
    "Üç kayıt yeri": "Three save slots",
    Kayıt: "Save",
    açık: "active",
    "kayıt yok": "no save",
    "az önce": "just now",
    Ben: "Me",
    İcraat: "Jobs",
    Tezgâh: "Shop",
    Sokak: "Street",
    Klinik: "Clinic",
    Amaç: "Aim",
    "Temel döngü": "Core loop",
    Kontroller: "Controls",
    "Kaynaklar ve göstergeler": "Resources and meters",
    İlerleme: "Progress",
    "Risk ve kayıp": "Risk and loss",
    "İlk oyun için ipuçları": "First-run tips",
    "Önemli not": "Note",
    "Haftalık döngü": "Weekly loop",
    "İş ve para": "Work and money",
    "İlerleme ve göstergeler": "Progress and meters",
    "Risk ve sonuçlar": "Risk and fallout",
    "İleri hayat: emeklilik, miras ve nesil": "Later life: retirement, inheritance, generation",
    "TarikLab · yaratıcı ve bileşenler": "TarikLab · creator and components",
    "Özgün TarikLab oyunları": "Original TarikLab games",
    "Üçüncü taraf bileşenler": "Third-party components",
    "Klasik oyun kuralları üzerindeki hak iddiası bu bildirimin kapsamı dışındadır.":
      "No claim is made over public-domain classic game rules.",
    "Defter kapandı": "The ledger is closed",
    "Rapor edilen enflasyon": "Reported inflation",
    güven: "confidence",
    "Rapor edilen hazine": "Reported treasury",
    işsizlik: "unemployment",
    Uygulama: "Implementation",
    form: "form",
    entropi: "entropy",
    "Muasır Medeniyet": "Contemporary Civilization",
    "Bölgesel Güç": "Regional Power",
    "Sanayi Devi": "Industrial Giant",
    "Demokratik Konsolidasyon": "Democratic Consolidation",
    "Sosyal Devlet": "Social State",
    "Tam Bağımsızlık": "Full Independence",
    "İstikrar Devleti": "Stability State",
    Günümüz: "Present day",
    Alternatif: "Alternative",
    "Borç toparlanması": "Debt recovery",
    "Aile bakımı": "Family care",
    "İş penceresi": "Career window",
    "Beden hesabı": "Body ledger",
    Taşınma: "Moving out",
    "İlişki onarımı": "Repairing us",
    "Yalnızlık / çevre": "Loneliness / circle",
    "İşsiz toparlanma": "Jobless recovery",
    "Tezgâh denemesi": "Side-hustle trial",
    "Sınav / başvuru": "Exam / application",
    "Düğün yükü": "Wedding load",
    "Aile borcu": "Family debt",
    "Kira krizi": "Rent crisis",
    "Bakım nöbeti": "Care shift",
    Tükenmişlik: "Burnout",
    "Yeni şehir": "New city",
    "Tebliğ / itiraz": "Notice / appeal",
    "Yan iş / proje": "Side job / project",
    "İş / mesai": "Work / shift",
    Aile: "Family",
    İlişki: "Relationship",
    Dinlen: "Rest",
    Öde: "Pay",
    "Ucuz çözüm": "Cheap fix",
    "Düzgün çözüm": "Proper fix",
    "Fırsata git": "Take the opportunity",
    Evrak: "Paperwork",
    Konuş: "Talk",
    Ertele: "Postpone",
    "Kendine zaman": "Time for yourself",
    "Asgari öde": "Pay the minimum",
    Yastık: "Build a cushion",
    "Eve bak": "Look after home",
    "Parayı tut": "Keep the money",
    "İşi bırak": "Quit the job",
    "Doktora git": "See a doctor",
    "Cami / dua": "Mosque / prayer",
    "Sadaka / yardım": "Charity / help",
    "İtiraf et": "Confess",
    "Yalan söyle": "Lie",
    Affet: "Forgive",
    İntikam: "Revenge",
    Yüzleş: "Confront",
    "Yakınlık / seks": "Intimacy / sex",
    "Paralı gece": "Paid encounter",
    "Bar / kulüp": "Bar / club",
    "Ağır içki": "Heavy drinking",
    "Kaçak madde": "Illegal drugs",
    Kumar: "Gamble",
    "Kaçış yolculuğu": "Escape trip",
    "Vasiyet yaz": "Write a will",
    "Bir şey bırak": "Leave something behind",
    "Gerçeği sakla": "Hide the truth",
    "Yabancıya yardım": "Help a stranger",
    "Birini koru": "Protect someone",
    "Kirli iş": "Dirty work",
    "İhbar et": "Report the crime",
    "Eski sevgiliyi ara": "Call your ex",
    "Eski dosta git": "Visit an old friend",
    "Bir şey üret": "Create something",
    "Yeni oyun başlat.": "Start a new game.",
    "Senin filon": "Your fleet",
    "Rakip denizi": "Enemy waters",
    "Zafer — rakip filo battı": "Victory — enemy fleet sunk",
    "Kayıp — filon battı": "Defeat — your fleet is sunk",
    "Sıra sende": "Your shot",
    "Rakip ateş ediyor": "Enemy firing",
    Menü: "Menu",
    İLERLET: "ADVANCE",
    "Telefonu yan çevir": "Turn the phone sideways",
    "Kod gir": "Enter code",
    Kira: "Rent",
    "Kredi kartı asgari": "Card minimum",
    Aidat: "Building dues",
    "Apartman": "Apartman",
  };

  // Deliberately short, global-safe DOM replacements only. Narrative game copy
  // remains Turkish until its own localization pass.
  const PHRASE_PL = {
    // the same word in Turkish and Polish: without these two lines the page layer and
    // the game packs would keep handing "Dolar" and "Dollar" back and forth
    "Dolar": "Dolar",
    "Pat": "Pat",
    "Kâğıt": "Dokument",
    "Kâğıt yok.": "Brak dokumentów.",
    "Kâğıt seç.": "Wybierz dokument.",
    "Ağza bırak": "Puść wieść w obieg",
    "Mahalle duruyor.": "Dzielnica trwa.",
    "Sokak seni gördü.": "Ulica cię zauważyła.",
    "DOSYA": "TECZKA",
    "Korku": "Strach",
    "Nam": "Rozgłos",
    "BU HAFTA": "W TYM TYGODNIU",
    "Kuşanılan:": "Wyposażenie:",
    "Kayıt güncel": "Zapis aktualny",
    "← Oyunlar": "← Gry", Oyunlar: "Gry", "Oyun Laboratuvarı": "Laboratorium gier",
    Yakında: "Wkrótce", oynanabilir: "dostępne", Kaynaklar: "Materiały źródłowe",
    Kaydet: "Zapisz", Yükle: "Wczytaj", Sil: "Usuń", "Yeni oyun": "Nowa gra",
    Devam: "Kontynuuj", Geri: "Wstecz", Kapat: "Zamknij", Onayla: "Potwierdź",
    İptal: "Anuluj", Sıfırla: "Resetuj", "Nasıl oynanır": "Jak grać",
    "Boş slot": "Pusty slot", "Bozuk kayıt": "Uszkodzony zapis", Zorluk: "Poziom trudności",
    Kolay: "Łatwy", Orta: "Średni", Zor: "Trudny", Harita: "Mapa", Kaynak: "Zasób",
    // ---- Per-game interface (static UI only). Keys are the English label, or
    // the Turkish source where a game shows no English for it. Story, event,
    // card and help body text is not translated and falls back to English.
    // Shared shell
    "← Games": "← Gry", Menu: "Menu", MENÜ: "MENU", Save: "Zapisz", Load: "Wczytaj", Delete: "Usuń", DELETE: "USUŃ",
    "How to Play": "Jak grać", "How to Play?": "Jak grać?", "HOW TO PLAY?": "JAK GRAĆ?", "How to play": "Jak grać",
    "How to play?": "Jak grać?", "? How to Play": "? Jak grać", "New Game": "Nowa gra", "NEW GAME": "NOWA GRA",
    Continue: "Kontynuuj", CONTINUE: "KONTYNUUJ", "Main Menu": "Menu główne", Back: "Wstecz", "Back out": "Wycofaj się",
    Close: "Zamknij", Open: "Otwórz", Panel: "Panel", "More sections": "Więcej sekcji", "Search this section": "Szukaj w tej sekcji",
    "DETAILS / ACTIONS": "SZCZEGÓŁY / DZIAŁANIA", "← Back to list": "← Powrót do listy", "Collapse menu": "Zwiń menu",
    "Slot 1 · empty": "Slot 1 · pusty", "Slot 2 · empty": "Slot 2 · pusty", "Slot 3 · empty": "Slot 3 · pusty",
    "Slot 1 · occupied": "Slot 1 · zajęty", "Slot 2 · occupied": "Slot 2 · zajęty", "Slot 3 · occupied": "Slot 3 · zajęty",
    "Slot 1 · dolu": "Slot 1 · zajęty", "Selected slot is empty.": "Wybrany slot jest pusty.",
    "Sure? This save goes.": "Na pewno? Ten zapis zniknie.", Kopyala: "Kopiuj", Yedek: "Kopia zapasowa",
    Difficulty: "Poziom trudności", Easy: "Łatwy", Medium: "Średni", Hard: "Trudny", Mode: "Tryb", Aim: "Cel",
    Controls: "Sterowanie", "The goal": "Cel gry", "Common mistakes": "Częste błędy", Saving: "Zapisywanie",
    "What you see on screen": "Co widzisz na ekranie", "Sık yapılan hatalar": "Częste błędy",
    // Racon Manager
    ADVANCE: "DALEJ", Events: "Wydarzenia", Takvim: "Kalendarz", Adamlar: "Ludzie", Jobs: "Roboty",
    Pazar: "Targ", Property: "Majątek", Life: "Życie", Emniyet: "Policja", Husumet: "Wrogość", Kasa: "Kasa",
    "Sıralama": "Ranking", "Bugün": "Dzisiaj", "Bu hafta": "Ten tydzień", "Paneli kapat": "Zamknij panel",
    "Okundu, kaldır": "Przeczytane, usuń", "What the game is": "O czym jest gra", "At the start": "Na początku",
    "Core loop: ADVANCE": "Główna pętla: DALEJ", "Screens in the menu": "Ekrany w menu", "Bir iş nasıl yapılır": "Jak wykonać robotę",
    "Dört çubuk (itibarın)": "Cztery paski (twoja reputacja)", "Dosya (polis kaydın)": "Akta (twoja kartoteka)",
    "Nasıl biter": "Jak się kończy", "İpuçları": "Wskazówki", "Anladım": "Rozumiem", "Önce bir hayat başlat.": "Najpierw zacznij życie.",
    // Racon network map
    "Ağ haritası": "Mapa sieci", Koru: "Chroń", "Yatırım": "Inwestuj", "Çekil": "Wycofaj się", "İlişki kur": "Nawiąż relacje",
    // TC SIM
    "Hayatını Başlat": "Zacznij życie", "Haftayı değerlendir": "Podsumuj tydzień", HOME: "GŁÓWNA", "Life desk": "Biurko życia",
    "Başlangıç": "Start", "Günümüz · mevcut başlangıç": "Współcześnie · obecny start",
    "18 Nisan 1999 · 1 Ocak 2026'ya kadar": "18 kwietnia 1999 · do 1 stycznia 2026",
    "1980'lerden seed'li başlangıç · 1 Ocak 2026'ya kadar": "Start z lat 80. z seedem · do 1 stycznia 2026",
    "Tekrar üretim seed'i": "Seed powtórzenia",
    "Seed aynı kaldığında 1980'ler başlangıcı da aynı kalır.": "Ten sam seed zawsze wybiera ten sam start z lat 80.",
    "This week": "Ten tydzień", "Life stage": "Etap życia", Residence: "Miejsce zamieszkania", Job: "Praca",
    "Commute burden": "Obciążenie dojazdem", Agenda: "Agenda", Inbox: "Skrzynka", "Key people": "Kluczowe osoby",
    "RECORD / ACCOUNT LEDGER": "ZAPIS / KSIĘGA RACHUNKÓW", HISTORY: "HISTORIA", "CASH / RECENT TRANSACTIONS": "GOTÓWKA / OSTATNIE TRANSAKCJE",
    When: "Kiedy", Description: "Opis", "Amount (TRY)": "Kwota (TRY)", "URGENT PRESSURE": "PILNA PRESJA", GOAL: "CEL",
    OPPORTUNITY: "SZANSA", "CONSEQUENCE CHAIN": "ŁAŃCUCH SKUTKÓW", Time: "Czas", Money: "Pieniądze", Relationship: "Relacje",
    Energy: "Energia", Goal: "Cel", Earlier: "Wcześniej", "No urgent pressure this week": "W tym tygodniu brak pilnej presji",
    "A good week for planning.": "Dobry tydzień na planowanie.",
    // Son Mahalle Bükücü
    Short: "Krótka", Long: "Długa", Novice: "Nowicjusz", Tradesman: "Kupiec", "Versus Naci Bey": "Przeciw Naci Beyowi",
    "Two people, same phone": "Dwie osoby, jeden telefon", "Three people, same phone": "Trzy osoby, jeden telefon",
    "Four people, same phone": "Cztery osoby, jeden telefon",
    // Classics
    "Move up": "Ruch w górę", "Move left": "Ruch w lewo", "Move right": "Ruch w prawo", "Move down": "Ruch w dół",
    "New maze": "Nowy labirynt", "Solve from start": "Rozwiąż od startu", "Enter code": "Wpisz kod",
    "Ekranda ne görüyorum?": "Co widzę na ekranie?", "Meydan okuma kodu": "Kod wyzwania", "Labirenti aç": "Otwórz labirynt",
    Undo: "Cofnij", Hint: "Podpowiedź", "Reset board": "Resetuj planszę", "Hamle nasıl yapılır?": "Jak wykonać ruch?",
    "Oyun ne zaman biter?": "Kiedy gra się kończy?", Restart: "Od nowa", "Flip board": "Obróć planszę", Moves: "Ruchy",
    "Taşlar nasıl gider?": "Jak poruszają się bierki?", "Bir hamle nasıl yapılır?": "Jak wykonać ruch?", "Özel kurallar": "Zasady specjalne",
    "Nasıl kazanırım, nasıl berabere kalırım?": "Jak wygrać, jak zremisować?", "Oyun modları ve kontroller": "Tryby gry i sterowanie",
    "Game mode": "Tryb gry", "Two Players": "Dwóch graczy", "Versus Computer": "Przeciw komputerowi", "Oynayacağın renk": "Twój kolor",
    Beyaz: "Białe", Siyah: "Czarne", Random: "Losowo", "Start game": "Rozpocznij grę", "Tahtayı incele": "Obejrzyj planszę",
    "A fleet on the grid.": "Flota na siatce.", "Versus computer": "Przeciw komputerowi", "Hotseat (same device)": "Na zmianę (jedno urządzenie)",
    "Rotate (R)": "Obróć (R)", "Auto-place": "Rozmieść automatycznie", "Reset fleet": "Resetuj flotę", "Start battle": "Rozpocznij bitwę",
    "Önce filonu yerleştir": "Najpierw rozmieść flotę", "Bir tur nasıl işler?": "Jak działa tura?",
    "Nasıl kazanırım, nasıl kaybederim?": "Jak wygrać, jak przegrać?",
    // Apartman
    "MANAGER FILE": "AKTA ZARZĄDCY", "Estate Management Desk": "Biurko zarządu osiedla", BUILDING: "BUDYNEK",
    "TODAY'S ISSUES": "DZISIEJSZE SPRAWY", "BUILDING POLITICS": "POLITYKA BUDYNKU", "Recent ledger": "Ostatnie wpisy",
    "MEETING NIGHT": "WIECZÓR ZEBRANIA", "CLOSE THE WEEK": "ZAMKNIJ TYDZIEŃ", "How a week works": "Jak działa tydzień",
    "How residents vote": "Jak głosują mieszkańcy",
    // Kayıp Telefon
    "FOUND DEVICE": "ZNALEZIONE URZĄDZENIE", "Unlocks after another finding": "Odblokuje się po kolejnym odkryciu",
    Messages: "Wiadomości", "CASE NOTEBOOK": "NOTATNIK SPRAWY", EVIDENCE: "DOWODY", THEORY: "TEORIA", TIMELINE: "OŚ CZASU",
    "Final decision": "Ostateczna decyzja", "CLOSE CASE / RETURN": "ZAMKNIJ SPRAWĘ / ODDAJ", "How you make progress": "Jak robisz postępy",
    "Reading the findings": "Jak czytać odkrycia", "How it ends": "Jak się kończy",
    // SON KÖY MANAGER
    "A VILLAGE'S LAST CHANCE": "OSTATNIA SZANSA WSI", Budget: "Budżet", Population: "Ludność", Debt: "Dług", Capacity: "Zdolność",
    "CLOSE MONTH": "ZAMKNIJ MIESIĄC", "VILLAGE CENTRE": "CENTRUM WSI", AGENDA: "AGENDA", BUDGET: "BUDŻET", SERVICES: "USŁUGI",
    BUSINESSES: "FIRMY", "POPULATION / MIGRATION": "LUDNOŚĆ / MIGRACJA", PEOPLE: "LUDZIE", GROUPS: "GRUPY", INVESTORS: "INWESTORZY",
    FILES: "AKTA", "MONTHLY REPORT": "RAPORT MIESIĘCZNY", "THE EMPTYING VILLAGE": "PUSTOSZEJĄCA WIEŚ", "THIS MONTH'S PLAN": "PLAN NA TEN MIESIĄC",
    Urgent: "Pilne", "Investment · can wait": "Inwestycja · może poczekać", "Requests on your desk": "Prośby na twoim biurku",
    "How should I read the indicators?": "Jak czytać wskaźniki?", "How a month works": "Jak działa miesiąc",
    "What affects what": "Co na co wpływa", "What to watch": "Na co uważać", "CONSEQUENCE FEED": "KANAŁ SKUTKÓW",
    // TC SIM: DEVLET
    "State Center": "Centrum państwa", "ADVANCE MONTH": "NASTĘPNY MIESIĄC", ECONOMY: "GOSPODARKA", POLICY: "POLITYKA",
    INSTITUTIONS: "INSTYTUCJE", SOCIETY: "SPOŁECZEŃSTWO", FOREIGN: "SPRAWY ZAGRANICZNE", REGIONS: "REGIONY", "YEAR FILE": "AKTA ROKU",
    "PERIOD FILE": "AKTA OKRESU", "How to play this month": "Jak grać w tym miesiącu", "STATE DOSSIER": "DOSSIER PAŃSTWA",
    "What is happening this month?": "Co dzieje się w tym miesiącu?", "This month's decisions": "Decyzje tego miesiąca",
    "Browse all policies": "Przeglądaj wszystkie polityki", "Open dossiers": "Otwarte dossier", "PERIOD / REPORT LEDGER": "OKRES / KSIĘGA RAPORTÓW",
    "What does this mean?": "Co to oznacza?", "Inflation report": "Raport o inflacji", "Unemployment report": "Raport o bezrobociu",
    "Institutional delivery strength": "Siła realizacji instytucji", "How do decisions reach the field?": "Jak decyzje docierają w teren?",
    "How to read the reports": "Jak czytać raporty", "Open dossiers and the year file": "Otwarte dossier i akta roku",
    "SELECTED REGION": "WYBRANY REGION", "REGIONAL PRIORITY": "PRIORYTET REGIONALNY", "SELECTED PARTY": "WYBRANA STRONA",
    Priority: "Priorytet", "Resources / capacity": "Zasoby / zdolność", "Service gap / public reaction": "Luka w usługach / reakcja społeczna",
    "Next period": "Następny okres", "Make this month's priority": "Ustaw jako priorytet miesiąca", Launch: "Uruchom",
    "Trade talks": "Rozmowy handlowe", "Security accord": "Porozumienie bezpieczeństwa",
  };

  const CATALOG_EN = {
    "social-engine": { title: "SOCIAL ENGINE", subtitle: "Choose your work, friends and future in DARAMCIK. Game in Turkish." },
    "cete-savaslari": { title: "Çete Savaşları", subtitle: "Racon, district, cash in TL." },
    hanedanian: {
      title: "HANEDANIAN",
      subtitle: "One family, a hundred years, forty-two provinces. Raise them, marry them off, send them to war; win the Kurultai.",
    },
    racon: { title: "Racon Manager", subtitle: "Men die. The name remains." },
    fetret: { title: "FETRET 1402-1413", subtitle: "After Ankara the throne stands empty. Four princes, eleven years; one remains." },
    addicted: { title: "ADDICTED", subtitle: "18+ · Thirty days, one addiction. Resist, or keep the mask on? Nobody will know, until they do. Game in Turkish." },
    "son-100-gun": { title: "Son 100 Gün", subtitle: "18+ · A hundred days, three things to do, nine ends. Mind who knocks, who sulks, and what goes into the book." },
    irrevocable: { title: "Irrevocable", subtitle: "18+ · One camper, one dog, sixty-one stops. From New York to Alaska, then to the end of the world; no turning back." },
    clocked: { title: "CLOCKED", subtitle: "18+ · The watch on your arm is both your life and your wallet. Thirty days on Scorpion Street; whoever sees zero is gone. Game in Turkish." },
    "tc-sim": { title: "TC SIM", subtitle: "One life. Weekly choices, years of fallout." },
    "tc-sim-boardworld": { title: "TC SIM: Boardworld", subtitle: "Three cities, 31 real districts. Build a life hour by hour." },
    apartman: {
      title: "Apartman",
      subtitle: "Sixteen neighbours, one lift, a meeting every week. Knock on doors, make promises, win votes.",
    },
    "son-kasaba": {
      title: "SON KÖY MANAGER",
      subtitle: "Everyone is leaving. You stay and try to keep the village standing.",
    },
    ihtilal: { title: "İhtilâl", subtitle: "The ruling is written. The archive does not forget." },
  };

  // The old public route still resolves to HANEDANIAN; keep cached callers aligned.
  CATALOG_EN.hanedan = CATALOG_EN.hanedanian;

  const CATALOG_PL = {
    "social-engine": { title: "SOCIAL ENGINE", subtitle: "Wybierz pracę, przyjaciół i przyszłość w dzielnicy DARAMCIK. Gra po turecku." },
    "cete-savaslari": { title: "Çete Savaşları", subtitle: "Racon, dzielnica, gotówka w TL." },
    hanedanian: { title: "HANEDANIAN", subtitle: "Jedna rodzina, sto lat, czterdzieści dwie prowincje. Wychowuj dzieci, żeń je, wysyłaj na wyprawy; zdobądź większość na kurułtaju." },
    racon: { title: "Racon Manager", subtitle: "Ludzie umierają. Imię zostaje." },
    fetret: { title: "FETRET 1402-1413", subtitle: "Po Ankarze tron stoi pusty. Czterech książąt, jedenaście lat; zostaje jeden." },
    addicted: { title: "ADDICTED", subtitle: "18+ · Trzydzieści dni, jedno uzależnienie. Opierać się czy nosić maskę? Nikt się nie dowie, dopóki się nie dowie. Gra po turecku." },
    "son-100-gun": { title: "Son 100 Gün", subtitle: "18+ · Sto dni, trzy sprawy, dziewięć końców. Uważaj, kto puka, kto się obraża i co trafia do księgi." },
    irrevocable: { title: "Irrevocable", subtitle: "18+ · Jeden kamper, jeden pies, 61 przystanków. Z Nowego Jorku na Alaskę, a stamtąd na koniec świata; bez powrotu." },
    clocked: { title: "CLOCKED", subtitle: "18+ · Zegar na ręce to twoje życie i twój portfel. Trzydzieści dni na ulicy Skorpiona; kto zobaczy zero, znika. Gra po turecku." },
    "tc-sim": { title: "TC SIM", subtitle: "Jedno życie. Tygodniowe wybory, lata konsekwencji." },
    "tc-sim-boardworld": { title: "TC SIM: Boardworld", subtitle: "Trzy miasta, 31 prawdziwych dzielnic. Buduj życie godzina po godzinie." },
    apartman: { title: "Apartman", subtitle: "Szesnastu sąsiadów, jedna winda, zebranie co tydzień. Pukaj, obiecuj, zbieraj głosy." },
    "son-kasaba": { title: "SON KÖY MANAGER", subtitle: "Wszyscy wyjeżdżają. Ty zostajesz i próbujesz utrzymać wieś przy życiu." },
    ihtilal: { title: "İHTİLÂL", subtitle: "Wyrok jest pisany. Archiwum nie zapomina." },
  };
  CATALOG_PL.hanedan = CATALOG_PL.hanedanian;

  const CREDITS_EN = {
    h1: "Resources",
    kicker: "TarikLab · games and technical structure",
    back: "← Games",
    sections: [
      {
        h: "Catalog",
        lead: "TarikLab has 13 playable games in the live catalog.",
        items: [
          '<a href="/oyna/social-engine">SOCIAL ENGINE</a> — Find work, get to know your neighbours and see how your choices change DARAMCIK. Game in Turkish.',
          '<a href="/cete-savaslari">Çete Savaşları</a> — Build a crew, run missions and hold turf under police and rival pressure. Map of İstanbul: © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>; the map file simplified from that data is offered under ODbL 1.0 as well. Map of Türkiye: Natural Earth and <a href="https://www.geonames.org">GeoNames</a> (CC BY 4.0).',
          '<a href="/oyna/hanedanian">HANEDANIAN</a> — A hundred years in forty-two provinces: raise your children, marry them off, send them to war and win the majority at the Kurultai; single-player and offline-first.',
          '<a href="/oyna/racon">Racon Manager</a> — Narrative management shaped by relationships, decisions and delayed consequences. Map of Türkiye: Natural Earth and <a href="https://www.geonames.org">GeoNames</a> (CC BY 4.0).',
          '<a href="/oyna/fetret">FETRET 1402-1413</a> — Turn-based strategy and court intrigue in the Ottoman Interregnum as one of four princes; historical and alternative modes, sourced event cards and a chronicle of your own game. In Turkish, English and Polish.',
          '<a href="/oyna/addicted">ADDICTED</a> — 18+. A thirty-day addiction RPG in pixel art: resist each night or keep a functional mask; eleven addictions, character skills, story chains, interiors. No dosing, use or supply information. Game in Turkish.',
          '<a href="/oyna/son-100-gun">Son 100 Gün</a> — 18+. A story of the last hundred days in one life: three things to finish, three people with wishes and memories of their own, promises that come due, a book that weighs your deeds, and nine endings in Heaven, Limbo or Hell. No suicide, no doses.',
          '<a href="/oyna/irrevocable">Irrevocable</a> — 18+. A life on the road in pixel art: buy a camper in New York and drive to Ushuaia by way of Alaska. 61 stops, 39,545 km; fuel, water, the toilet, money and morale; thirteen fellow travellers, twelve dreams, thirteen endings. In Turkish, English and Polish. No doses and no explicit scenes.',
          '<a href="/oyna/clocked">CLOCKED</a> — 18+. A survival game in pixel art in a neon neighbourhood of İstanbul where time is money: get through thirty days, pay your debt, cross the bridge if you can. Neighbours who remember, a phone, a night life, a notebook with old poets; there is one life, and it ends with a printed receipt. Its sound and vibration can be switched off. No doses and no explicit scenes. Game in Turkish.',
          '<a href="/oyna/tc-sim">TC SIM</a> — Allocate seven weekly time-and-focus blocks across work, education, family, friends, relationships and recovery (eight without standing commitments, three during critical health). Some choices return as Long Shadows years later. From 1999 the wage scale follows the Ministry of Labour net minimum-wage schedule (2025 net TRY 22,104.67). Before 1999, annual CPI is World Bank FP.CPI.TOTL for Türkiye (2010=100). Other prices are a game budget. FX quarters are TCMB bulletins; gold is the World Bank monthly ounce series.',
          '<a href="/oyna/tc-sim-boardworld">TC SIM: Boardworld</a> — Manage time, travel, work, education, housing and relationships across 31 districts of Istanbul, Ankara and İzmir. Independent board RPG in Turkish, English and Polish; prices and people are fictional. City maps: © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>; the map files simplified from that data are offered under ODbL 1.0 too.',
          '<a href="/oyna/apartman">Apartman</a> — Run a two, four or ten-block estate for a year: knock on doors, make promises, win the show of hands, walk the night round and read about yourself in the Sunday wall newspaper.',
          '<a href="/oyna/son-koy-manager">SON KÖY MANAGER</a> — Spend changing field capacity and action effort across water, energy, migration, production and trust over 24 months.',
        ],
      },
      {
        h: "How it works",
        lead: "TarikLab is a collection of independent games that run directly in the browser. The portal and Çete Savaşları use React and TypeScript; the other games run as their own HTML, CSS and JavaScript applications.",
        items: [
          "Most long-running games use three local slots, kept separate on the same device. HANEDANIAN keeps an autosave, its previous version and a separate manual save, with file export/import. Original HANEDAN saves remain accessible through the legacy game.",
          "Ten games can be played in Turkish and English, nine of them in Polish too; SOCIAL ENGINE, ADDICTED and CLOCKED have Turkish game text. Switching the language never changes the state of a game or its luck.",
          "Polish covers the interface and, through a translation layer, game text (story, events, cards, help); anything without a Polish translation is shown in English. The Polish text has not yet been reviewed by a native speaker.",
          "Interfaces adapt to phone, tablet and desktop while preserving each game's own visual and interaction identity.",
        ],
      },
      {
        h: "Contribution and attribution",
        note: "Tarık is his mother's son.",
      },
      {
        h: "Visuals and chain of title",
        lead: "Only rights with a verified record are shown here as licences.",
        items: [
          "Code-drawn visuals (game emblems, the T monogram, icons, seed-generated maps): TarikLab, all rights reserved.",
          "No audio files are used. The home page and ten games ship font files, all under the SIL Open Font License 1.1: the home page (Marcellus, EB Garamond, Ysabeau), TC SIM (Archivo, Besley), TC SIM: Boardworld (Archivo), FETRET 1402-1413 (Alegreya, Alegreya Sans, Spectral, Cormorant Garamond), HANEDANIAN (Alegreya, Alegreya Sans; designed by Juan Pablo del Peral, Huerta Tipográfica), Racon Manager (League Gothic, Courier Prime), SON KÖY MANAGER (Overpass), Apartman (Bodoni Moda, Hanken Grotesk), Irrevocable (Jersey 20), CLOCKED (Jersey 10, VT323) and Çete Savaşları (Mona Sans, Kolker Brush).",
          "The icons of TC SIM are Phosphor Icons drawings (MIT). The game's rooms, people and pictures come out of TarikLab's own code.",
          "Four games use third-party map data: the city maps of TC SIM: Boardworld and the İstanbul map of Çete Savaşları (© OpenStreetMap contributors, ODbL 1.0), the map of Türkiye in Çete Savaşları and Racon Manager (Natural Earth, public domain; places of the districts from GeoNames, CC BY 4.0) and the map of FETRET 1402-1413 (Natural Earth, AWS Terrain Tiles, ESA WorldCover 2021; its attributions are in the game's map note).",
          "The cabinet on the home page and the thirteen leather bindings come out of TarikLab's own code: they were built in scripts/kapak-studyo and photographed with Blender.",
          "The same model drew the scenes and portraits of Son 100 Gün from written descriptions; the portraits show no real person. The descriptions are in scripts/son100-gravur.",
          "Irrevocable's postcards, event cards, portraits and menu picture were drawn by artificial intelligence (the image generators of Grok and ChatGPT) from TarikLab's written descriptions; the portraits show no real person. The road, the campers, the animals and the landmarks come out of the game's own code.",
          "CLOCKED's streets, rooms and portraits were drawn by artificial intelligence (the image generators of Grok and ChatGPT) from TarikLab's written descriptions; the portraits show no real person. ChatGPT generated the 40 new illustrations for the four districts. The light, the rain, the signs, the objects and every sound come out of the game's own code.",
          "The thirteen engravings on the covers were drawn by artificial intelligence: from written descriptions, by the openly licensed model FLUX.2 klein 4B (Black Forest Labs, Apache 2.0). No outside picture was given to it. The corrections, the colour plates, the foil and the bindings are TarikLab's; every description is in gravur.json.",
          "Images redrawn from code: scripts/ip/render-original-art.mjs lays the share images out of the same cabinet and bindings; the older files whose creator was not recorded were removed.",
        ],
      },
      {
        h: "Third-party components",
        lead: "Principal third-party components of the portal and Çete Savaşları application: React, TanStack Router, Zustand, Radix UI, Lucide and Zod. Rights in those components belong to their owners. Map render infrastructure: PixiJS (MIT, version 8.21.0) is used to draw Racon Manager's plain map; a browser without WebGL falls back to the game's own 2D map, no player is excluded. 3D render infrastructure: three.js (MIT, version 0.187.0) draws Apartman's 3D estate map, Racon Manager's living neighbourhood, the home in TC SIM, the 3D city table of TC SIM: Boardworld and the road of Irrevocable; without WebGL the games fall back to their own 2D plan or still picture, no player is excluded. Motion: anime.js (MIT, version 5.1.0) plays the transitions and scenes of Racon Manager. The 56 packages shipped to the browser have verified licences: 53 MIT, 1 Apache-2.0, 1 ISC, 1 0BSD.",
      },
    ],
    legal:
      "© 2026 TarikLab. All rights reserved. No claim is made over public-domain classic game rules.",
  };

  const CREDITS_PL = {
    h1: "Materiały źródłowe", kicker: "TarikLab · gry i struktura techniczna", back: "← Gry",
    sections: [
      { h: "Katalog", lead: "TarikLab ma 13 dostępnych gier.", items: [
        '<a href="/oyna/social-engine">SOCIAL ENGINE</a> — Znajdź pracę, poznaj sąsiadów i zobacz, jak twoje decyzje zmieniają dzielnicę DARAMCIK. Gra po turecku.',
        '<a href="/cete-savaslari">Çete Savaşları</a> — Zbuduj ekipę, prowadź zadania i utrzymuj dzielnicę pod presją policji oraz rywali. Mapa Stambułu: © <a href="https://www.openstreetmap.org/copyright">współtwórcy OpenStreetMap</a>; plik mapy uproszczony z tych danych również udostępniamy na licencji ODbL 1.0. Mapa Turcji: Natural Earth i <a href="https://www.geonames.org">GeoNames</a> (CC BY 4.0).',
        '<a href="/oyna/hanedanian">HANEDANIAN</a> — Sto lat w czterdziestu dwóch prowincjach: wychowuj dzieci, wydawaj je za mąż i żeń, wysyłaj na wyprawy i zdobądź większość na kurułtaju.',
        '<a href="/oyna/racon">Racon Manager</a> — Narracyjna gra menedżerska o relacjach, decyzjach i opóźnionych konsekwencjach. Mapa Turcji: Natural Earth i <a href="https://www.geonames.org">GeoNames</a> (CC BY 4.0).',
        '<a href="/oyna/fetret">FETRET 1402-1413</a> — Turowa strategia i dworskie intrygi w osmańskim bezkrólewiu jako jeden z czterech książąt; tryb historyczny i alternatywny, karty wydarzeń ze źródłami i kronika twojej gry. Po turecku, angielsku i polsku.',
        '<a href="/oyna/addicted">ADDICTED</a> — 18+. Trzydziestodniowe RPG o uzależnieniu w pixel arcie: opieraj się co noc albo noś maskę; jedenaście uzależnień, umiejętności, wątki fabularne, wnętrza. Bez informacji o dawkach, użyciu czy zdobywaniu. Gra po turecku.',
        '<a href="/oyna/son-100-gun">Son 100 Gün</a> — 18+. Opowieść o ostatnich stu dniach jednego życia: trzy sprawy do dokończenia, troje bliskich z własnymi prośbami i pamięcią, obietnice z terminem, księga, która waży czyny, i dziewięć zakończeń w Niebie, Czyśćcu albo Piekle. Bez samobójstwa i bez dawek.',
        '<a href="/oyna/irrevocable">Irrevocable</a> — 18+. Życie w trasie w pixel arcie: kup kampera w Nowym Jorku i jedź przez Alaskę do Ushuaia. 61 przystanków, 39 545 km; paliwo, woda, toaleta, pieniądze i nastrój; trzynaścioro towarzyszy podróży, dwanaście marzeń, trzynaście zakończeń. Po turecku, angielsku i polsku. Bez dawek i dosłownych scen.',
        '<a href="/oyna/clocked">CLOCKED</a> — 18+. Gra o przetrwaniu w pixel arcie, w neonowej dzielnicy Stambułu, gdzie czas to pieniądz: przeżyj trzydzieści dni, spłać dług, a jeśli zdołasz, przejdź przez most. Sąsiedzi, którzy pamiętają, telefon, nocne życie, zeszyt z dawnymi poetami; śmierć jest ostateczna i kończy się wydrukiem paragonu. Dźwięk i wibracje można wyłączyć. Bez dawek i dosłownych scen. Gra po turecku.',
        '<a href="/oyna/tc-sim">TC SIM</a> — Co tydzień 7 decyzji (8 bez stałej pracy, szkoły i opieki; 3 przy złym zdrowiu). Część skutków wraca po latach. Od 1999 skala płacy to net minimalny według ministerstwa pracy; wcześniej roczny CPI (Bank Światowy). Reszta to budżet gry.',
        '<a href="/oyna/tc-sim-boardworld">TC SIM: Boardworld</a> — Zarządzaj czasem, podróżami, pracą, nauką, mieszkaniem i relacjami w 31 dzielnicach Stambułu, Ankary i Izmiru. Niezależne planszowe RPG po turecku, angielsku i polsku; ceny i postacie są fikcyjne. Mapy miast: © <a href="https://www.openstreetmap.org/copyright">współtwórcy OpenStreetMap</a>; pliki map uproszczone z tych danych również udostępniamy na licencji ODbL 1.0.',
        '<a href="/oyna/apartman">Apartman</a> — Rok zarządzania osiedlem z dwoma, czterema lub dziesięcioma blokami: pukaj do drzwi, obiecuj, wygrywaj głosowania, chodź na nocny obchód i czytaj o sobie w niedzielnej gazetce.',
        '<a href="/oyna/son-koy-manager">SON KÖY MANAGER</a> — Przez 24 miesiące rozdzielaj zdolność działania między wodę, energię, migrację i zaufanie.',
      ]},
      { h: "Jak to działa", lead: "TarikLab to zbiór niezależnych gier działających bezpośrednio w przeglądarce.", items: ["Portal i Çete Savaşları używają Reacta i TypeScriptu; pozostałe gry są osobnymi aplikacjami HTML, CSS i JavaScript.", "Dziesięć gier działa po turecku i angielsku, dziewięć z nich także po polsku; tekst gier SOCIAL ENGINE, ADDICTED i CLOCKED jest po turecku. Zmiana języka nie zmienia stanu gry ani losowości. Polski obejmuje interfejs oraz — w części gier przez warstwę tłumaczeń — tekst gier (fabuła, wydarzenia, karty, pomoc); tekst bez polskiego tłumaczenia pokazuje się po angielsku. Polskie teksty nie zostały jeszcze sprawdzone przez rodzimego użytkownika języka.", "Interfejsy dostosowują się do telefonu, tabletu i komputera." ]},
      { h: "Autorstwo", note: "Tarık jest synem swojej matki." },
      { h: "Grafiki i łańcuch praw", lead: "Jako licencje pokazujemy tylko prawa z potwierdzonym zapisem.", items: [
        "Grafiki rysowane kodem (emblematy gier, monogram T, ikony, mapy generowane z ziarna): TarikLab, wszelkie prawa zastrzeżone.",
        "Nie używamy plików dźwiękowych. Pliki czcionek są na stronie głównej i w dziesięciu grach, wszystkie na licencji SIL Open Font License 1.1: strona główna (Marcellus, EB Garamond, Ysabeau), TC SIM (Archivo, Besley), TC SIM: Boardworld (Archivo), FETRET 1402-1413 (Alegreya, Alegreya Sans, Spectral, Cormorant Garamond), HANEDANIAN (Alegreya, Alegreya Sans; projekt Juan Pablo del Peral, Huerta Tipográfica), Racon Manager (League Gothic, Courier Prime), SON KÖY MANAGER (Overpass), Apartman (Bodoni Moda, Hanken Grotesk), Irrevocable (Jersey 20), CLOCKED (Jersey 10, VT323) i Çete Savaşları (Mona Sans, Kolker Brush).", "Ikony w TC SIM to rysunki Phosphor Icons (MIT). Pokoje, postacie i obrazy tej gry powstają z własnego kodu TarikLab.",
        "Zewnętrzne dane map mają cztery gry: mapy miast w TC SIM: Boardworld i mapa Stambułu w Çete Savaşları (© współtwórcy OpenStreetMap, ODbL 1.0), mapa Turcji w Çete Savaşları i Racon Manager (Natural Earth, domena publiczna; położenie dzielnic z GeoNames, CC BY 4.0) oraz mapa FETRET 1402-1413 (Natural Earth, AWS Terrain Tiles, ESA WorldCover 2021; oznaczenia źródeł są w nocie mapy w grze).",
        "Szafa na stronie głównej i trzynaście skórzanych opraw powstają z własnego kodu TarikLab: zbudowano je w scripts/kapak-studyo i sfotografowano w Blenderze.",
        "Ten sam model narysował sceny i portrety gry Son 100 Gün według pisemnych opisów; portrety nie przedstawiają prawdziwych osób. Opisy są w scripts/son100-gravur.",
        "Pocztówki, karty wydarzeń, portrety i obraz w menu gry Irrevocable narysowała sztuczna inteligencja (generatory obrazów Grok i ChatGPT) według pisemnych opisów TarikLab; portrety nie przedstawiają prawdziwych osób. Droga, kampery, zwierzęta i budowle powstają z własnego kodu gry.",
        "Ulice, wnętrza i portrety w grze CLOCKED narysowała sztuczna inteligencja (generatory obrazów Grok i ChatGPT) według pisemnych opisów TarikLab; portrety nie przedstawiają prawdziwych osób. ChatGPT wygenerował 40 nowych ilustracji dla czterech dzielnic. Światło, deszcz, szyldy, przedmioty i wszystkie dźwięki powstają z własnego kodu gry.",
        "Trzynaście rycin na okładkach narysowała sztuczna inteligencja: według pisemnych opisów, model FLUX.2 klein 4B na otwartej licencji (Black Forest Labs, Apache 2.0). Nie dostał żadnego cudzego obrazu. Poprawki, rozbarwienia, złocenie i oprawy są dziełem TarikLab; wszystkie opisy są w pliku gravur.json.",
        "Obrazy narysowane na nowo kodem: scripts/ip/render-original-art.mjs układa grafiki udostępniania z tej samej szafy i opraw; starsze pliki bez zapisanego autora zostały usunięte.",
      ]},
      { h: "Komponenty zewnętrzne", lead: "Główne komponenty zewnętrzne portalu i Çete Savaşları: React, TanStack Router, Zustand, Radix UI, Lucide i Zod. Prawa do nich należą do ich właścicieli. Infrastruktura renderowania mapy: PixiJS (MIT, wersja 8.21.0) służy do rysowania prostej mapy Racon Manager; przeglądarka bez WebGL wraca do własnej mapy 2D tej gry, żaden gracz nie jest wykluczony. Infrastruktura renderowania 3D: three.js (MIT, wersja 0.187.0) rysuje trójwymiarową mapę osiedla w grze Apartman, żywą dzielnicę w Racon Manager, dom w TC SIM, trójwymiarowy stół miasta w TC SIM: Boardworld i drogę w Irrevocable; bez WebGL gry wracają do własnego planu 2D lub nieruchomego obrazu, żaden gracz nie jest wykluczony. Ruch: anime.js (MIT, wersja 5.1.0) odtwarza przejścia i sceny Racon Manager. 56 pakietów wysyłanych do przeglądarki ma potwierdzone licencje: 53 MIT, 1 Apache-2.0, 1 ISC, 1 0BSD." },
    ],
    legal: "© 2026 TarikLab. Wszelkie prawa zastrzeżone. Nie zgłasza się roszczeń do klasycznych zasad gier z domeny publicznej.",
  };

  const CETE_HELP_EN = [
    {
      title: "Aim",
      body: "Start on the street, build a crew, stack cash and reputation, hold your district. There is no single win beat; the till, reputation and staying alive move together.",
    },
    {
      title: "Core loop",
      body: "Take work from Jobs, kit weapons/armor/wheels from the Shop, press a corner or squeeze a district on the Street, grow a dealer corner in Property. Time runs on a real clock; speed it with ×N or skip with 'pass 1 hour'.",
    },
    {
      title: "Controls",
      body: "Tabs at the bottom (phone) or left (desktop) take you to Me, Jobs, Shop, Property, Street, Life and Clinic. The ledger icon shows recent events.",
    },
    {
      title: "Resources and meters",
      body: "Rounds & Stamina are energy, Racon & Charisma are toughness, Health is the body, Heat is police attention. When Heat rises, patrols and rival pressure rise. Till, investments, reputation and the bribe fund sit under Detail.",
    },
    {
      title: "Progress",
      body: "Work earns XP and rank; each rank has its own moniker. A season lasts 14 days and season score accumulates. Buy districts and grow corners for regular tribute.",
    },
    {
      title: "Risk and loss",
      body: "If Health drops under 20 or you get pinched you land in Clinic or holding; you cannot work for that stretch. A bribe fund can shorten holding. Cash you have not banked is at risk on the street while Heat is high.",
    },
    {
      title: "Saves",
      body: "The game autosaves on this device (localStorage). Sign in and progress also backs up to the cloud; guest play stays on this device only.",
    },
    {
      title: "First-run tips",
      body: "Do a few jobs first. Do not walk the street unarmed. If Heat is up, sit in the till for a while. Open a dealer corner early; regular income is the biggest swing. Learn to keep cash in the till.",
    },
    {
      title: "Note",
      body: "Fiction. Not an invitation to real gambling, drugs or violence. Gambling/bar beats on the Life tab are in-game fiction too.",
    },
  ];

  const HELP_EN = {
    apartman:
      "Hear whoever is at the door, prepare a file, knock on a few doors, then win the show of hands on meeting night and close the week. Cheap patches return. Raising the dues too often stops payment.",
    fallback: "Save slots are local to this device.",
  };

  const TCSIM_HELP_EN = [
    {
      title: "Aim",
      body: "You run one life through weekly choices. Career, money, relationships and health pull on each other; the point is a livable balance, not a perfect plan.",
    },
    {
      title: "Weekly loop",
      body: "Each week offers seven time-and-focus blocks, eight without steady work, study or child care, and three during critical health. Work, study, relationships and recovery share that budget; wages, rent, credit payments and business results settle at month-end.",
    },
    {
      title: "Controls",
      body: "The top shortcuts open Inbox, Calendar, Bank/Finance, Relationships and Body. Other sections remain in the navigation. Inbox collects pending decisions and recent developments in one place; an open event must be resolved before advancing the week.",
    },
    {
      title: "Work and money",
      body: "Finance shows cash, net worth, bank credit and a small business. Credit creates future monthly payments; the business can make a profit or a loss. From 1999, historical amounts use the Ministry of Labour net minimum-wage scale. Before that, they use annual CPI. They are not observed product prices or bank offers.",
    },
    {
      title: "Historical starts and adult life",
      body: "The 1999 and 1980s routes run to 1 January 2030; 2026–2029 events are fictional possibilities. In a consensual adult relationship, protection and sex decisions can open; unprotected sex can lead to a delayed pregnancy outcome. Engagement, wedding gifts, marriage and child care carry emotional and financial consequences. This is gameplay, not medical advice.",
    },
    {
      title: "Progress and meters",
      body: "Body tracks energy/stress/health, Calendar holds appointments and delayed fallout, the Year File keeps each year's summary. People and Family/Relations carry trust, closeness and tension.",
    },
    {
      title: "Risk and fallout",
      body: "Neglected health makes demanding plans harder and neglected relationships cool. Some consequences return weeks later as events, a message or a rent notice, not immediately. Career, school, love, family, debt, housing, circle, status, health and crisis bind in one life — not a random card, the life you stacked.",
    },
    {
      title: "Saves",
      body: "The game autosaves in the browser store; Save in the header also writes by hand. New Game wipes the current life and asks for confirmation.",
    },
    {
      title: "First-run tips",
      body: "Find work first and settle a few weeks. Rest before health turns critical. Keep some cash. Do not cut family and close circle; later openings lean on those ties.",
    },
    {
      title: "Later life: retirement, inheritance, generation",
      body: "From the sixties, enough work history lets you weigh retirement. When a life ends a Life Report appears; an adult child can continue as the next generation, carrying wealth and family ties.",
    },
    {
      title: "Sources",
      body: "The life is fiction. Observed numbers are limited. The 1999–2025 net minimum wage follows the Ministry of Labour schedule; the 2025 net is TRY 22,104.67. Before 1999, annual CPI is World Bank FP.CPI.TOTL for Türkiye, 2010=100, downloaded 6 October 2026: https://data.worldbank.org/indicator/FP.CPI.TOTL?locations=TR . Wage tables: https://www.csgb.gov.tr/Media/t2qlvwrg/asgari-%C3%BCcret-net-br%C3%BCt-i%C5%9Fverene-maliyet.pdf and https://www.csgb.gov.tr/Media/f4xjys1e/2025-asgari-%C3%BCcret_.pdf . Other prices, rents and bank rates are a game budget on that wage scale, not listings. 2026–2030 wages and prices are not forecast. FX is a quarterly sample of TCMB bulletins, retrieved 7 October 2026. Gold is the World Bank monthly ounce series: https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Historical-Data-Monthly.xlsx . Jewellery grams are not a jeweller's quote. Past the data horizon the game marks a fiction scenario. Dated cards keep their TCMB or World Bank link beside the event.",
    },
  ];

  function normalizeLang(value) {
    return value === "tr" || value === "en" || value === "pl" ? value : "tr";
  }

  function readLang() {
    try {
      const v = root.localStorage && root.localStorage.getItem(KEY);
      return normalizeLang(v);
    } catch {
      return "tr";
    }
  }

  let lang = typeof root.localStorage === "undefined" ? "tr" : readLang();

  function applyHtmlLang() {
    if (typeof document === "undefined") return;
    document.documentElement.lang = lang;
  }

  function getLang() {
    return lang;
  }

  function setLang(next) {
    const n = normalizeLang(next);
    if (n === lang) {
      applyHtmlLang();
      return lang;
    }
    lang = n;
    try {
      root.localStorage.setItem(KEY, lang);
    } catch {
      /* ignore */
    }
    applyHtmlLang();
    [...listeners].forEach((fn) => {
      try {
        fn(lang);
      } catch {
        /* ignore */
      }
    });
    if (typeof document !== "undefined") {
      document.dispatchEvent(new CustomEvent("tlab-language", { detail: lang }));
    }
    return lang;
  }

  function onLang(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  if (typeof root.addEventListener === "function") {
    root.addEventListener("storage", (event) => {
      if (event.key !== KEY && event.key !== null) return;
      let next = "tr";
      try {
        next = root.localStorage.getItem(KEY);
      } catch {
        /* TR fallback */
      }
      setLang(next);
    });
  }

  const own = (dict, key) => Object.prototype.hasOwnProperty.call(dict, key);

  function t(key, fallback) {
    // Polish falls back to English, never to Turkish source text.
    if (lang === "pl") return PL[key] ?? EN[key] ?? fallback ?? key;
    const dictionary = lang === "en" ? EN : null;
    return dictionary?.[key] ?? fallback ?? key;
  }

  /** "tr" or "en": the language game content is written in for this reader.
   *  Polish readers get English content where no Polish text exists. */
  function contentLang() {
    return lang === "tr" ? "tr" : "en";
  }

  /** Polish for a Turkish or English source string, if one is authored. */
  function polish(text) {
    if (text == null) return null;
    const raw = String(text);
    if (own(PHRASE_PL, raw)) return PHRASE_PL[raw];
    const en = englishPhrase(raw);
    return own(PHRASE_PL, en) ? PHRASE_PL[en] : null;
  }

  /** Pick the reader's text from a Turkish source and an optional English
   *  version: Polish when authored, otherwise English, otherwise Turkish. */
  function localize(tr, en) {
    if (lang === "tr") return tr;
    const english = en ?? englishPhrase(String(tr ?? ""));
    if (lang === "pl") return polish(tr) ?? polish(english) ?? english;
    return english;
  }

  function phrase(text) {
    if (lang === "tr" || text == null) return text;
    const raw = String(text);
    if (lang === "pl") return polish(raw) ?? englishPhrase(raw);
    return englishPhrase(raw);
  }

  function englishPhrase(raw) {
    if (own(PHRASE, raw)) return PHRASE[raw];
    const pieces = { Kale: "Rook", At: "Knight", Fil: "Bishop", Vezir: "Queen", Şah: "King", Piyon: "Pawn" };
    let match = raw.match(/^([a-h][1-8]), (Beyaz|Siyah) (Kale|At|Fil|Vezir|Şah|Piyon)$/);
    if (match) return `${match[1]}, ${match[2] === "Beyaz" ? "White" : "Black"} ${pieces[match[3]]}`;
    match = raw.match(/^([a-h][1-8]), boş$/);
    if (match) return `${match[1]}, empty`;
    match = raw.match(/^(Beyaz|Siyah) (Kale|At|Fil|Vezir|Şah|Piyon) seçildi\.$/);
    if (match) return `${match[1] === "Beyaz" ? "White" : "Black"} ${pieces[match[2]]} selected.`;
    match = raw.match(/^([1-7])\. sıra ([1-7])\. sütundaki taş(, seçili)?$/);
    if (match) return `Peg at row ${match[1]}, column ${match[2]}${match[3] ? ", selected" : ""}`;
    match = raw.match(/^([1-7])\. sıra ([1-7])\. sütuna atla$/);
    if (match) return `Jump to row ${match[1]}, column ${match[2]}`;
    match = raw.match(/^Taş seçildi — (\d+) olası atlayış\.$/);
    if (match) return `Peg selected — ${match[1]} possible jumps.`;
    match = raw.match(/^(rakip|kendi) (10|[1-9])-(10|[1-9])$/);
    if (match) return `${match[1] === "rakip" ? "Enemy" : "Own"} ${match[2]}-${match[3]}`;
    match = raw.match(/^Slot ([1-3]) (devam|· boş)$/);
    if (match) return match[2] === "devam" ? `Continue slot ${match[1]}` : `Slot ${match[1]} · empty`;
    return raw;
  }

  function catalogEntry(slug, title, subtitle) {
    const catalog = lang === "en" ? CATALOG_EN : lang === "pl" ? CATALOG_PL : null;
    if (!catalog) return { title, subtitle };
    const row = catalog[slug];
    return {
      title: row?.title ?? title,
      subtitle: row?.subtitle ?? subtitle,
    };
  }

  function applyPhrases(rootEl) {
    if (typeof document === "undefined") return;
    const el = rootEl || document.body;
    if (!el) return;
    const walk = (node) => {
      if (node.nodeType === 3) {
        const v = node.nodeValue;
        if (!v) return;
        const trimmed = v.trim();
        if (!trimmed) return;
        const translated = phrase(trimmed);
        if (translated !== trimmed) {
          node.nodeValue = v.replace(trimmed, translated);
        }
        return;
      }
      if (node.nodeType !== 1) return;
      if (["SCRIPT", "STYLE", "TEXTAREA"].includes(node.tagName)) return;
      if (node.closest && node.closest("[data-i18n-skip]")) return;
      const attrs = ["aria-label", "title", "placeholder", "alt"];
      for (const a of attrs) {
        const cur = node.getAttribute && node.getAttribute(a);
        if (cur && phrase(cur) !== cur) {
          node.setAttribute(a, phrase(cur));
        }
      }
      const kids = node.childNodes;
      for (let i = 0; i < kids.length; i++) walk(kids[i]);
    };
    walk(el);
  }

  function mountLangToggle(host) {
    if (typeof document === "undefined" || !host) return null;
    let box = host.querySelector("[data-tlab-lang]");
    if (!box) {
      box = document.createElement("div");
      box.setAttribute("data-tlab-lang", "1");
      box.className = "tlab-lang";
      host.appendChild(box);
    }
    const render = () => {
      box.innerHTML =
        `<div class="tlab-lang-switch" role="group" aria-label="${t("lang.label", "Dil")}">` +
        `<button type="button" class="${lang === "tr" ? "is-on" : ""}" data-lang="tr" aria-pressed="${lang === "tr"}">TR</button>` +
        `<button type="button" class="${lang === "en" ? "is-on" : ""}" data-lang="en" aria-pressed="${lang === "en"}">EN</button>` +
        `<button type="button" class="${lang === "pl" ? "is-on" : ""}" data-lang="pl" aria-pressed="${lang === "pl"}">PL</button>` +
        `</div>`;
      box.querySelectorAll("button").forEach((btn) => {
        btn.addEventListener("click", () => setLang(btn.getAttribute("data-lang")));
      });
    };
    render();
    if (!box._tlabBound) {
      box._tlabBound = true;
      onLang(render);
    }
    return box;
  }

  const style = `
.tlab-lang{display:inline-flex;align-items:center;margin-left:auto}
.tlab-lang-switch{display:inline-flex;border:1px solid #2c2621;border-radius:999px;overflow:hidden}
.tlab-lang-switch button{background:transparent;color:#9a9086;border:0;padding:.25rem .55rem;font:600 11px/1.2 system-ui,sans-serif;letter-spacing:.08em;cursor:pointer}
.tlab-lang-switch button.is-on{background:#efe8de;color:#12100e}
.tlab-lang-switch button:focus-visible{outline:2px solid #c45c4a;outline-offset:2px}
/* Play routes already supply the portal back action and language switch. Keep
   standalone game URLs self-contained, but remove the duplicated site chrome
   when the same document is embedded in TarikLab's play shell. */
html.tlab-embedded a[href="/"],
html.tlab-embedded [data-lang-host],
html.tlab-embedded .tlab-lang{display:none!important}
html.tlab-embedded .global-chrome:not(:has(.topbar__title)):not(:has(.topbar__tools)){display:none!important}
`;

  if (typeof document !== "undefined") {
    const inject = () => {
      document.documentElement.classList.toggle("tlab-embedded", window.self !== window.top);
      if (!document.getElementById("tlab-i18n-style")) {
        const tag = document.createElement("style");
        tag.id = "tlab-i18n-style";
        tag.textContent = style;
        document.head.appendChild(tag);
      }
      applyHtmlLang();
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", inject);
    else inject();
  }

  const api = {
    KEY,
    EN, PL, PHRASE, PHRASE_PL, CATALOG_EN, CATALOG_PL, CREDITS_EN, CREDITS_PL,
    normalizeLang,
    CETE_HELP_EN,
    HELP_EN,
    TCSIM_HELP_EN,
    getLang,
    setLang,
    onLang,
    t,
    phrase,
    polish,
    localize,
    contentLang,
    catalogEntry,
    applyPhrases,
    applyHtmlLang,
    mountLangToggle,
    requiredEnKeys: Object.keys(EN),
  };

  root.tlabI18n = api;
  root.tlabPhrase = phrase;
  root.tlabT = t;
})(typeof globalThis !== "undefined" ? globalThis : window);
