// The quiet between the weeks, the readings of the book, the last night, the nine endings and what becomes of everybody.

/** One line for every week that goes: what the days take away. Two for each week, so a second life reads differently. */
export const EKSILME = [
  [["", ""], ["", ""]],
  [["Ayakkabılarının bağı uzadı. Ayağın inceldi.", "Your shoelaces have grown longer. It is the feet that shrank."], ["Aynı yastık, daha büyük bir çukur.", "The same pillow, a deeper hollow."]],
  [["Çayın tadı kaçtı. Çay aynı çay.", "The tea has lost its taste. It is the same tea."], ["Asansör beklemek artık dinlenmek.", "Waiting for the lift now counts as a rest."]],
  [["Merdiven on dört basamakmış. İlk kez saydın.", "There are fourteen stairs. You had never counted them."], ["Bir isim aklına gelmedi. Bütün gün aradın; kendi sokağınmış.", "A name escaped you. You looked for it all day. It was your own street."]],
  [["Yüzük bol geliyor. Sabunla değil, kendiliğinden çıktı.", "Your ring is loose. It came off by itself, without soap."], ["Aynadaki yüz bir an gecikti.", "The face in the mirror was a moment late."]],
  [["Gazeteyi yarıda bıraktın. Yarının haberleri sana yazılmıyor.", "You left the paper half read. Tomorrow's news is not written for you."], ["Bir ağaç budanmış. Baharı düşündün, sonra düşünmedin.", "Somebody has pruned a tree. You thought of spring, then did not."]],
  [["Kemerine yeni bir delik açtın. Çivi kaydı, delik kaldı.", "You made a new hole in your belt. The nail slipped; the hole stayed."], ["Öksürüğün komşuya tanıdık gelmeye başladı.", "Your cough has become familiar to the neighbours."]],
  [["Gece uzadı. Mevsimden sandın.", "The nights are longer. You put it down to the season."], ["Bir şarkı çaldı, sonunu beklemeden ağladın. Güzel bir şarkıydı.", "A song came on and you cried before it ended. It was a good song."]],
  [["Buzdolabında bir yoğurt: son kullanma tarihi senden sonra.", "In the fridge, a yoghurt. It expires after you do."], ["Markette küçük boy aldın. Büyüğü daha hesaplıydı.", "At the shop you took the small one. The large was better value."]],
  [["Yarısı bitti. Hangi yarısı, belli değil.", "Half of it is gone. Hard to say which half."], ["Ellerin soğuk. Kim tuttuysa söyledi.", "Your hands are cold. Everyone who held them has said so."]],
  [["Sesin inceldi. Telefonda seni annen sandılar.", "Your voice has grown thin. On the phone they took you for your mother."], ["Bir kapıya dayandın, dinlenmek için. Kapı da sana dayandı.", "You leaned on a door to rest. The door leaned back."]],
  [["Oda aynı oda. Pencere yaklaştı.", "It is the same room. The window has come closer."], ["Rüyanda koştun. Uyandığında bacakların bunu affetmedi.", "You ran in a dream. When you woke, your legs had not forgiven it."]],
  [["Paltonun içinde bir kişilik daha yer var.", "There is room for one more inside your coat."], ["Kuşlar erken ötüyor. Sen zaten uyanıktın.", "The birds are early. You were awake anyway."]],
  [["İlaç kutusu haftanın günlerini senden iyi biliyor.", "The pill box knows the days of the week better than you do."], ["Bir bardağı düşürdün. Kırılmadı. Sen üzüldün.", "You dropped a glass. It did not break. You were sorry all the same."]],
  [["Artık herkes sana yumuşak konuşuyor. Bir küfür özledin.", "Everybody speaks softly to you now. You miss being sworn at."], ["Saksıdaki çiçek açtı. Zamanlamasını kimseye soramadın.", "The plant has flowered. There was nobody to ask about its timing."]],
  [["Gün, pencerenin sol köşesinden sağ köşesine kadar.", "A day now reaches from the left corner of the window to the right."], ["Adını söylediler, dönmen zaman aldı.", "They said your name. It took you a while to turn round."]],
  [["Yemek kokusu yetiyor. Tabak bahane.", "The smell of food is enough. The plate is for show."], ["Bir iyilik geldi, üç gün sürdü. Hekim adını biliyordu, söylemedi.", "You felt better for three days. The doctor knew what that was called, and did not say."]],
  [["Gece lambası gündüz de yanıyor.", "The night lamp is on by day too."], ["Uyku ile uyanıklık arasında bir oda var. Oraya eşya taşıyorsun.", "Between sleeping and waking there is a room. You have begun to furnish it."]],
  [["Artık kimse \"haftaya\" demiyor.", "Nobody says \"next week\" any more."], ["Takvimde birkaç yaprak kaldı. Kâğıdı da incelmiş.", "There are a few leaves left on the calendar. Even the paper has grown thin."]],
  [["Dışarıda bir çocuk güldü. Dünya hazırlanıyor, sensiz.", "Outside, a child laughed. The world is getting ready to do without you."], ["Ev bütün seslerini kıstı. Dinliyor.", "The house has turned down all its sounds. It is listening."]],
];

/** Vakur reads three times. By which way the scale leans: heavy, middle, light. */
export const OKUMA = [
  { ad: ["Gece rehberi", "The night guide"],
    metin: ["Merdivende yaşlı bir adam oturuyor, elinde fener, dizinde kalın bir defter. \"Vakur,\" dedi. \"Edebiyat öğretmeniydim, şimdi geceleri yol gösteriyorum. Korkma, daha götürmeye gelmedim. Okumaya geldim.\"", "An old man is sitting on the stairs with a lantern and a thick book on his knees. \"Vakur,\" he said. \"I used to teach literature. Now I show people the way at night. Don't worry, I haven't come to fetch you. I've come to read.\""],
    yol: { asagi: ["\"Erken ama ağır,\" dedi. \"Merdiven iki yöne de iner, unutma.\"", "\"Early, and heavy already,\" he said. \"Remember, these stairs go down as well.\""], orta: ["\"Henüz kimsesin,\" dedi. \"Kötü anlamda değil.\"", "\"You're nobody in particular yet,\" he said. \"I don't mean it badly.\""], yukari: ["\"Hafif gidiyorsun,\" dedi. \"Bedenden değil, bundan.\" Defteri tarttı.", "\"You travel light,\" he said, and weighed the book in his hand. \"I don't mean your body.\""] } },
  { ad: ["İkinci okuma", "The second reading"],
    metin: ["Vakur bu kez mutfakta, senin sandalyende. Çayı da koymuş. \"Yarısı doldu,\" dedi. \"Okuyayım mı, yoksa biliyor musun?\"", "This time Vakur is in the kitchen, in your chair. He has made tea. \"It's half full,\" he said. \"Shall I read, or do you know?\""],
    yol: { asagi: ["\"Kötü biri değilsin,\" dedi. \"Ama defter 'biri' yazmaz, yaptığını yazar.\"", "\"You're not a bad person,\" he said. \"But the book doesn't write down persons. It writes down what they did.\""], orta: ["\"Ortadasın,\" dedi. \"Orası kalabalıktır. Bekletirler.\"", "\"You're in the middle,\" he said. \"It's crowded there. They make you wait.\""], yukari: ["\"Bu sayfaları okumayı seviyorum,\" dedi. \"Az geliyor böylesi.\"", "\"I enjoy reading these pages,\" he said. \"I don't get many.\""] } },
  { ad: ["Son okuma", "The last reading"],
    metin: ["Vakur ayak ucunda. Fenerini kısmış, uyandırmamak için; ama uyanıktın. \"Bir okuma kaldı,\" dedi. \"Ondan sonraki yolda olacak.\"", "Vakur is at the foot of your bed. He has turned his lantern down so as not to wake you, but you were awake. \"One reading left,\" he said. \"The next one will be on the way.\""],
    yol: { asagi: ["\"Hâlâ vakit var,\" dedi. \"Az. Ama birinin kapısını çalmak on dakika sürer.\"", "\"There's still time,\" he said. \"Not much. But it takes ten minutes to knock on a door.\""], orta: ["\"Bir tüy,\" dedi. \"Hangi tarafa konacağına sen karar vereceksin.\"", "\"A feather,\" he said. \"It's for you to say which side it falls on.\""], yukari: ["\"Ben o son kapıdan geçemiyorum, biliyor musun?\" dedi. \"Kapıya kadar. Sen anlatırsın bana.\"", "\"I can't go through that last door, did you know?\" he said. \"Only up to it. You'll have to tell me.\""] } },
];

/** The last night. Death comes in this game, always, and quietly. Who sits there depends on the hundred days. */
export const SON_AN = {
  erken: ["Yüz gün dolmadı. Beden, sözünü hekimden önce tuttu. Öğleden sonraydı; perdeden bir ışık geçiyordu, sen ona bakıyordun. Işık geçti.", "The hundred days did not run out. Your body kept its appointment ahead of the doctor's. It was afternoon; a strip of light was moving past the curtain and you were watching it. It moved on."],
  sofra: ["Yüzüncü gece. Yatağın kenarında {kin}, sandalyede {friend}, yerde {young}. Biri bir hikâye anlatıyordu, yanlış anlatıyordu. Düzeltecektin. Düzeltmedin. Nefesin kalabalığa karıştı ve bir daha ayrılmadı.", "The hundredth night. {kin} on the edge of the bed, {friend} on the chair, {young} on the floor. Somebody was telling a story and getting it wrong. You were going to correct it. You let it be. Your breath joined the others in the room and did not come away again."],
  biri: ["Yüzüncü gece. {who} elini tutuyordu, uyumuş gibi yapıyordu. Sen de uyumuş gibi yaptın. Bir süre sonra yalnız biriniz numara yapıyordu.", "The hundredth night. {who} was holding your hand and pretending to be asleep. You pretended too. After a while only one of you was pretending."],
  yalniz: ["Yüzüncü gece. Ev sessizdi. Karşı pencerede bir ışık yandı, biri su içti, ışık söndü. Sen de aynı anda, aynı sessizlikle.", "The hundredth night. The house was quiet. In the window opposite a light came on, somebody drank a glass of water, the light went out. And so did you, just as quietly."],
};

export const SONLAR = {
  "c-is": { yer: "cennet", ad: ["Üç çizik", "Three lines through it"],
    metin: ["Kapıda listeni istediler. Uzattın: üçü de çizilmiş. Görevli kâğıdı cebine koydu. \"Bizde de yapılacaklar listesi vardı,\" dedi, \"kimse bitiremezdi.\" İçeride sabah oluyor, sofra kurulu, saat yok. İlk kez hiçbir şeye geç kalmadın.", "At the door they asked for your list. You held it out: all three crossed off. The attendant put it in a pocket. \"We used to have lists too,\" came the answer. \"Nobody ever finished one.\" Inside it is morning, the table is laid and there is no clock. For the first time you are not late for anything."] },
  "c-sofra": { yer: "cennet", ad: ["Uzun masa", "The long table"],
    metin: ["Çınarın altında uzun bir masa. Sandalyelerden üçü boş, üstlerinde isimler: {kin}, {friend}, {young}. \"Acele etmesinler,\" dedin. Oturdun, çay koydun, beklemek hiç bu kadar güzel olmamıştı.", "A long table under a plane tree. Three of the chairs are empty and have names on them: {kin}, {friend}, {young}. \"No hurry,\" you said. You sat down and poured the tea. Waiting had never been so pleasant."] },
  "c-bahce": { yer: "cennet", ad: ["Sessiz bahçe", "The quiet garden"],
    metin: ["Kimse karşılamadı; kapı açıktı. Bir bahçe, bir bank, ayağının altında çim. Bedenin seninle ilk kez konuşmuyor. Uzandın. Hiçbir yerin ağrımadı ve bunu fark etmen epey sürdü.", "Nobody came to meet you; the door was open. A garden, a bench, grass underfoot. For once your body has nothing to say. You lay down. Nothing hurt, and it took you quite a while to notice."] },
  "a-salon": { yer: "araf", ad: ["Bekleme salonu", "The waiting hall"],
    metin: ["Numaran 7.204.118. Tabela 7.204.117'de duruyor. Yanındaki adam \"Az kaldı,\" dedi. \"Ne zamandır bekliyorsun?\" \"Az kaldı diyeli beri.\" Ne iyi, ne kötü. Koltuklar rahat değil, ama Vakur bazen çay getiriyor.", "Your number is 7,204,118. The board has stopped at 7,204,117. \"Not long now,\" said the man next to you. \"How long have you been waiting?\" \"Since somebody said not long now.\" Neither good nor bad. The seats are hard, but sometimes Vakur brings tea."] },
  "a-yarim": { yer: "araf", ad: ["Yarım cümle", "Half a sentence"],
    metin: ["Listeni istediler. Çizilmemiş satırları tek tek okudular, sana değil, birbirlerine. \"Bunları bitirsin, sonra karar veririz,\" dediler. Bir masa, bir kalem verdiler. Pencereden denize benzer bir şey görünüyor; sis izin verirse.", "They asked for your list and read out the lines that were not crossed off, to each other, not to you. \"Finish these and then we'll see,\" they said, and gave you a desk and a pen. Through the window there is something like the sea, when the fog allows."] },
  "a-kapi": { yer: "araf", ad: ["Aralık kapı", "A door ajar"],
    metin: ["Kapı aralık. İçeri giremiyorsun, dışarı da çıkmıyorsun. \"Biri sana kırgın,\" dedi görevli. \"O affedene kadar burası.\" Aşağıda bir yerde {who} bir tabak yıkıyor, ağzının içinde bir şey söylüyor. Kulağını kapıya dayadın.", "The door is ajar. You cannot go in and you will not go back. \"Somebody is still hurt,\" said the attendant. \"Until that's settled, you're here.\" Somewhere below, {who} is washing a plate and muttering something. You put your ear to the gap."] },
  "h-ayna": { yer: "cehennem", ad: ["Aynalı koridor", "The corridor of mirrors"],
    metin: ["Ateş yok. Uzun bir koridor var, iki yanı ayna; her aynada yaptığın bir şey, onların gözünden. Yürüyebiliyorsun, durabiliyorsun, bakmamak yasak. Üçüncü aynada durdun. Bunu hatırlamıyordun bile.", "There is no fire. There is a long corridor with mirrors on both sides, and in every mirror something you did, seen through their eyes. You may walk and you may stop. Not looking is forbidden. At the third you stood still. You did not even remember that one."] },
  "h-imza": { yer: "cehennem", ad: ["İmza sahibi", "The signatory"],
    metin: ["Mahir Efendi seni kapıda karşıladı, kolunda evrak. \"Biz ceza vermiyoruz,\" dedi. \"İstihdam ediyoruz.\" Sana bir masa, bir kalem, bir müşteri listesi verdi. Kalem hiç kurumuyor. İlk isim tanıdık: {young}.", "Mahir met you at the gate with papers under his arm. \"We don't punish,\" he said. \"We employ.\" He gave you a desk, a pen and a list of clients. The pen never runs dry. You know the first name on the list: {young}."] },
  "h-ev": { yer: "cehennem", ad: ["Boş ev", "The empty house"],
    metin: ["Kendi evin. Aynı kapı, aynı koltuk, aynı terlik. Yalnız telefonun hattı yok, zilin düğmesi içeriden. Akşam oluyor, hep akşam oluyor. Üç tabak koydun. Alışkanlık.", "It is your own home. The same door, the same chair, the same slippers. Only the telephone is dead and the doorbell is on the inside. Evening is falling; it is always falling. You laid three places. Habit."] },
};

/** What becomes of the three: [well, so-so, badly]. */
export const SONRASI = {
  ogretmen: {
    kin: [["Selma her pazar senin sandalyene bir tabak koyuyor, sonra onu da yiyor.", "Every Sunday Selma lays a plate at your place, and then eats that one too."], ["Selma telefonundaki numaranı silmedi. Aramıyor da.", "Selma has not deleted your number. She does not call it either."], ["Selma senden bahsederken \"kardeşim\" demiyor, \"o\" diyor.", "When Selma mentions you she says \"somebody I knew\"."]],
    friend: [["Ferit her derste senden bir cümle çalıyor, kaynak göstererek.", "Ferit steals a sentence of yours for every lesson, and cites the source."], ["Ferit masada iki kadeh söylüyor, birini garson içiyor.", "Ferit orders two glasses. The waiter drinks one."], ["Ferit yeni bir hikâye uydurdu: hiç tanışmamışsınız.", "Ferit has made up a new story: the two of you never met."]],
    young: [["Deniz'in gösterisinin adı artık \"Son Ders\". Kapalı gişe.", "Deniz's show is called \"The Last Lesson\" now. It is sold out."], ["Deniz sahnede bir an duruyor, sonra başka şakaya geçiyor.", "On stage Deniz stops for a second, then moves on to another joke."], ["Deniz seni soranlara \"annemin kardeşi\" diyor.", "When people ask, Deniz says \"my mother's relative\"."]],
  },
  usta: {
    kin: [["Kerem'in bir kızı oldu. Saati öğrenmeden önce adını öğrendi.", "Kerem has a daughter. She learned your name before she learned to tell the time."], ["Kerem duvardaki saati on dakika geri bıraktı. Öyle kalsın dedi.", "Kerem has set the wall clock ten minutes slow again. He says it should stay like that."], ["Kerem cenazeden erken çıktı. Toplantısı varmış.", "Kerem left the funeral early. He had a meeting."]],
    friend: [["Rıza her akşam iki kepenk indiriyor.", "Every evening Rıza brings down two shutters."], ["Rıza tavlayı kaldırdı. Tek başına oynanmıyor.", "Rıza has put the backgammon board away. You cannot play it alone."], ["Rıza karşı dükkâna bakmamak için taburesini çevirdi.", "Rıza has turned his stool round so as not to face your shop."]],
    young: [["Elif'in ilk çırağı bu sabah sordu: \"Usta, bunu neden böyle yapıyoruz?\"", "This morning Elif's first apprentice asked: \"Master, why do we do it this way?\""], ["Elif takımlarını kullanıyor. Kendininkiler çekmecede.", "Elif uses your tools. Her own are in the drawer."], ["Elif başka şehirde bir AVM'de pil değiştiriyor.", "Elif changes batteries in a shopping centre in another city."]],
  },
  cevirmen: {
    kin: [["Annen herkese seni anlatıyor. Bazen yaşıyorsun, bazen altı yaşındasın; hep iyisin.", "Your mother tells everyone about you. Sometimes you are alive, sometimes you are six. You are always good."], ["Annen her sabah soruyor: \"Bugün gelecek mi?\" Her sabah \"Yarın,\" diyorlar.", "Every morning your mother asks: \"Coming today?\" Every morning they say: \"Tomorrow.\""], ["Annen seni unuttu. Bunu kimse ona söylemedi, sana da.", "Your mother has forgotten you. Nobody told her so, nor you."]],
    friend: [["Can şarkıyı bitirdi. Adı \"Akortsuz\". Radyoda çalıyor.", "Can finished the song. It is called \"Out of Tune\". They play it on the radio."], ["Can konserde bas gitara bir sandalye ayırıyor.", "At concerts Can keeps a chair free for the bass."], ["Can kaseti sana geri yolladı. Adres yoktu, döndü.", "Can posted the tape back to you. There was no address any more. It came back."]],
    young: [["İpek kitabını sana adadı. İthafta virgül var; bilerek.", "İpek has dedicated her book to you. There is a comma in the dedication, on purpose."], ["İpek sözlükleri açıyor, notlarını okuyor, kapatıyor.", "İpek opens your dictionaries, reads the notes and shuts them again."], ["İpek yayınevinde adını iç kapaktan küçülttü. İki punto.", "İpek has made your name on the title page smaller. By two points."]],
  },
};
export const EKLER = {
  mektup: ["Üç zarf üç yaz bekleyecek.", "Three envelopes will wait three summers."],
  vasiyet: ["Kâğıtların düzgündü. Kimse kimseye bağırmadı.", "Your papers were in order. Nobody shouted at anybody."],
  "kredi-kaldi": ["{kin} her ayın beşinde senin adını bir dekontta görüyor.", "On the fifth of every month {kin} sees your name on a bank slip."],
  tasindi: ["{kin} hâlâ senin evinde. \"Geçici,\" diyor.", "{kin} is still in your flat. \"Temporarily,\" says {kin}."],
  satti: ["Sattığın şey bir vitrinde. Önünden geçen durup bakıyor.", "The thing you sold is in a shop window. People stop and look at it."],
  "sahte-baris": ["Üçü bir araya geldiğinde aynı anda susuyorlar. Nedenini bilmiyorlar.", "When the three of them meet they fall silent at the same moment. They do not know why."],
  silindi: ["Defterde bir satır hâlâ okunmuyor. Vakur yanına soru işareti koydu.", "One line in the book still cannot be read. Vakur has put a question mark beside it."],
  borc: ["Geride biraz borç kaldı. Kimse adını kötü anmadı; faizi andılar.", "A little debt was left behind. Nobody cursed you. They cursed the interest."],
};

/** What they remember when you come by: shown before the visit. */
export const HATIR = {
  tuttu: [["{who} kapıyı sen çalmadan açtı. Sözünü tutmuştun.", "{who} opened before you knocked. You had kept your word."], ["{who} geçen seferi üç kişiye anlatmış. Üçü de sana selam söylüyor.", "{who} has told three people about last time. All three send their regards."]],
  bozdu: [["{who} saatine baktı. \"Bu sefer geldin demek.\"", "{who} looked at the clock. \"So this time you came.\""], ["{who} ayakkabılarını çıkarmanı istemedi. Uzun kalmazsın diye.", "{who} did not ask you to take off your shoes. You would not be staying long."]],
  reddetti: [["{who} bir şey isteyecek gibi oldu, istemedi. Geçen sefer istemişti.", "{who} was about to ask for something and did not. Last time {who} had asked."], ["{who} \"Rahatsız etmeyeyim,\" dedi. Bu cümleyi sen öğrettin.", "\"I don't want to be a bother,\" said {who}. You taught {who} that sentence."]],
  erteledi: [["\"Bakarız demiştin,\" dedi {who}. \"Bakıyoruz işte.\"", "\"You said we'd see,\" said {who}. \"So here we are, seeing.\""], ["{who} takvime bakmıyor. Bakmadığını görüyorsun.", "{who} is not looking at the calendar. You can see {who} not looking."]],
  yalan: [["{who} sana inanıyor. Bu, odadaki en ağır eşya.", "{who} believes you. It is the heaviest thing in the room."], ["{who} geçen sefer söylediğini birine tekrarlamış. Yalanın artık iki kişilik.", "{who} has repeated what you said to somebody else. Your lie now feeds two."]],
  para: [["{who} verdiğin parayı bir kavanoza koymuş, dokunmamış.", "{who} has put your money in a jar and not touched it."], ["{who} hesabı senin yerine ödedi, sessizce. Ödeşmek istiyor.", "{who} settled the bill before you could. {who} wants to be even."]],
  sakladi: [["{who} artık her cümlenin sonunda bekliyor: başka bir şey var mı diye.", "{who} now waits at the end of every sentence, in case there is something else."], ["{who} eczanenin önünden geçmiyor.", "{who} no longer walks past the pharmacy."]],
  gercek: [["{who} artık biliyor. Çayı iki şekerli koydu, sormadan.", "{who} knows now, and put two sugars in your tea without asking."], ["{who} sana bakarken bir saniye fazla bakıyor.", "{who} looks at you for one second longer than before."]],
  uzak: [["{who} saçını kestirmiş. Ne zaman, bilmiyorsun.", "{who} has had a haircut. You do not know when."], ["{who} seni görünce şaşırdı. Şaşırması acıttı.", "{who} was surprised to see you. That was what hurt."]],
};
