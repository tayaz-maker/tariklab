// The three people of every life: what they want from you, what happens when you visit, how they take the news.
// Requests: `iste` comes to the door, `tut` is the day you keep the promise, `kirik` is what they say when you did not.
export const ISTEKLER = [
  // ——— Teacher ———
  {
    id: "selma-ev", hayat: "ogretmen", kim: "kin", ad: ["Baba evi", "The old house"],
    iste: {
      yer: "kapi", ad: ["Selma'nın anahtarı", "Selma's key"],
      metin: ["Selma eski evin anahtarını masaya vurdu. \"Müteahhit bastırıyor. Satmadan önce bir kere birlikte girelim. Bir kere, yahu.\"", "Selma slapped the key of the old house on the table. \"The developer is pushing. Before we sell, let's go in together once. Just once, for God's sake.\""],
      sec: [
        { id: "soz", ad: ["\"Söz, gideceğiz\"", "\"We'll go. I promise\""], fx: { kin: 5, h: 1 }, soz: "selma-ev", hafta: 3, son: ["Anahtarı cebine koydu, vermedi. \"Sen kaybedersin,\" dedi.", "She put the key back in her own pocket. \"You'd lose it,\" she said."] },
        { id: "hayir", ad: ["\"Sat gitsin, bana ne\"", "\"Sell it, what do I care\""], fx: { p: 4, kin: -8, h: -2 }, hatir: "reddetti", son: ["Payını hesabına yatırdı. Açıklama kısmına bir şey yazmamış. Yazmaması yazıydı.", "She paid your share into your account. The reference field was empty. That was the message."] },
      ],
    },
    tut: {
      yer: "oda-gun", ad: ["Baba evi", "The old house"],
      metin: ["Kapının pervazında kalem çizgileri: ikinizin boyu, yıl yıl. Seninki on dörtte durmuş.", "Pencil marks on the door frame: the two of you, year by year. Yours stops at fourteen."],
      sec: [
        { id: "ciz", ad: ["Bugünün boyunu çizdir", "Have her mark today's height"], fx: { kin: 11, h: 7 }, son: ["İki santim kısalmışsın. Selma ölçtü, bir daha ölçtü, sonra yalan söyledi: \"Aynısın.\"", "You have shrunk by two centimetres. Selma measured, measured again and lied: \"Just the same.\""] },
        { id: "sok", ad: ["Pervazı sök, ona ver", "Prise the frame off and give it to her"], fx: { kin: 13, b: -3, h: 4 }, son: ["Müteahhit bunu fiyattan düşecek. Selma pervazı otobüste kucağında taşıdı, çocuk taşır gibi.", "The developer will take it off the price. Selma carried the frame home on the bus, on her lap, like a child."] },
      ],
    },
    kirik: ["\"Ev yıkıldı,\" dedi Selma. \"Salı günü. Ben tek başıma baktım. Toz kalktı, sen yoktun.\"", "\"They pulled the house down,\" said Selma. \"On Tuesday. I watched on my own. There was dust, and there was no you.\""],
  },
  {
    id: "selma-barisma", hayat: "ogretmen", kim: "kin", ad: ["Selma'nın kızıyla arası", "Selma and her daughter"], evre: [3, 14],
    iste: {
      yer: "sofra", ad: ["\"Kızımla konuş\"", "\"Talk to my daughter\""],
      metin: ["Selma, Deniz'in barda çalıştığını öğrenmiş. \"Garson değilmiş. Barmenmiş! Sen biliyordun, değil mi?\"", "Selma has found out about Deniz's job. \"She's not a waitress. She's a bartender! You knew, didn't you?\""],
      sec: [
        { id: "soz", ad: ["\"İkinizi aynı masaya oturturum\"", "\"I'll get you both to one table\""], fx: { kin: 4, h: -1 }, soz: "selma-barisma", hafta: 3, son: ["\"Masada içki olmasın,\" dedi. Deniz'e söylemedin; o da \"masada annem olmasın\" demişti.", "\"No drink on that table,\" she said. You did not tell Deniz, who had said: no mother at that table."] },
        { id: "sus", ad: ["\"Bilmiyordum,\" de", "Say you did not know"], fx: { kin: 2, t: -2 }, defter: ["Selma'ya, bildiğin hâlde bilmiyorum dedin.", "You told Selma you did not know, and you did."], hatir: "yalan", son: ["İnandı. İnanması kötüydü.", "She believed you. That was the bad part."] },
      ],
    },
    tut: {
      yer: "sofra", ad: ["Üç kişilik masa", "Table for three"],
      metin: ["Selma tabağa bakıyor, Deniz tavana. Aralarında bir tuzluk ve sen.", "Selma is looking at her plate, Deniz at the ceiling. Between them: a salt cellar, and you."],
      sec: [
        { id: "gercek", ad: ["\"Ben ölünce birbirinize kalacaksınız\"", "\"When I'm gone you'll be all you've got\""], fx: { kin: 9, young: 9, h: 3 }, bilir: "all", son: ["Hile yaptın, işe yaradı. Selma Deniz'in dövmesine dokundu: \"Acıdı mı?\"", "It was a dirty trick, and it worked. Selma touched the tattoo on Deniz's arm: \"Did it hurt?\""] },
        { id: "kokteyl", ad: ["Deniz'e üç kokteyl yaptır", "Have Deniz mix three cocktails"], fx: { kin: 8, young: 10, h: 6, b: -2 }, son: ["Selma birinciye burun kıvırdı, ikinciye sustu, üçüncüde 1987'yi anlattı. Deniz peçeteye yazdı.", "Selma turned up her nose at the first, went quiet at the second and at the third told you both about 1987. Deniz took notes on a napkin."] },
      ],
    },
    kirik: ["\"Deniz gelmedi, sen gelmedin,\" dedi Selma. \"Üç kişilik sofra kurdum. Üç porsiyonu da ben yedim.\"", "\"Deniz didn't come and nor did you,\" said Selma. \"I laid the table for three. I ate all three portions.\""],
  },
  {
    id: "ferit-kefil", hayat: "ogretmen", kim: "friend", ad: ["Ferit'in gecesi", "Ferit's evening"],
    iste: {
      yer: "sokak", ad: ["Ferit âşık", "Ferit is in love"],
      metin: ["Ferit altmış birinde âşık olmuş. \"Kadın edebiyatçı sanıyor beni. Akşam yemeğine gel, konuşmayı sen yap, ben kafa sallayayım.\"", "Ferit is in love at sixty-one. \"She thinks I'm the literary one. Come to dinner. You do the talking, I'll do the nodding.\""],
      sec: [
        { id: "soz", ad: ["\"Tamam, suflörün olurum\"", "\"Fine, I'll be your prompter\""], fx: { friend: 6, h: 3 }, soz: "ferit-kefil", hafta: 3, son: ["Ferit gömlek almış, etiketini unutmuş. Söylemedin; o güne saklıyorsun.", "Ferit has bought a shirt and left the label on. You did not mention it. You are saving it."] },
        { id: "hayir", ad: ["\"Doğruyu söyle kadına\"", "\"Tell the woman the truth\""], fx: { friend: -4, t: 1 }, defter: ["Ferit'i yalan söylemekten vazgeçirdin.", "You talked Ferit out of a lie."], son: ["Söylemiş. Kadın gülmüş: \"Ben de emlakçıyım, şair değilim.\" Ferit sana hem kızgın hem borçlu.", "He told her. She laughed: \"I'm an estate agent, not a poet.\" Ferit is both cross with you and in your debt."] },
      ],
    },
    tut: {
      yer: "meyhane", ad: ["Suflör", "The prompter"],
      metin: ["Lokantadasın, yan masada, sırtın dönük. Ferit'in kulağına telefondan şiir fısıldıyorsun.", "You are in the restaurant, one table away, your back turned, whispering poetry into Ferit's ear by phone."],
      sec: [
        { id: "guzel", ad: ["En güzelini ver, kendini unut", "Give him your best and forget yourself"], fx: { friend: 11, h: 7, b: -1 }, son: ["Bir yerde Ferit senden önce söyledi: \"Yalnız değilim, sadece tek başımayım.\" Alıntı değildi. Telefonu kapattın.", "At one point Ferit got there before you: \"I'm not lonely, only alone.\" It was not a quotation. You hung up."] },
        { id: "sabotaj", ad: ["Araya bir ayıp fıkra sok", "Slip in a filthy joke"], fx: { friend: 6, h: 9, t: -1 }, defter: ["Ferit'in ilk randevusuna ayıp fıkra soktun.", "You slipped a filthy joke into Ferit's first date."], son: ["Ferit düşünmeden tekrarladı. Sessizlik. Sonra kadın masaya vurarak güldü. İkinci buluşma perşembe.", "Ferit repeated it without thinking. Silence. Then the woman pounded the table laughing. The second date is on Thursday."] },
      ],
    },
    kirik: ["\"Tek başıma gittim,\" dedi Ferit. \"Hava durumundan bahsettim. İki saat. Bulutları tek tek saydım, Allah belanı versin.\"", "\"I went on my own,\" said Ferit. \"I talked about the weather. For two hours. I named every cloud, damn you.\""],
  },
  {
    id: "ferit-mezuniyet", hayat: "ogretmen", kim: "friend", ad: ["Otuz yıllık bahis", "The thirty-year bet"], evre: [2, 15],
    iste: {
      yer: "masa", ad: ["Bahis", "The bet"],
      metin: ["Ferit cüzdanından sararmış bir peçete çıkardı: 1996, ikinizin imzası. \"Kim önce emekli olursa ötekine rakı masası.\" Senin sıran gelmeden bitiyor.", "Ferit pulled a yellowed napkin from his wallet: 1996, signed by you both. \"First to retire owes the other a night on the rakı.\" You are about to skip the queue."],
      sec: [
        { id: "soz", ad: ["\"Bahis bahistir, masa benden\"", "\"A bet's a bet. My treat\""], fx: { friend: 6, h: 2 }, soz: "ferit-mezuniyet", hafta: 3, son: ["\"Peçeteyi çerçeveletirim,\" dedi. Ciddiydi.", "\"I'll have the napkin framed,\" he said. He meant it."] },
        { id: "sonra", ad: ["\"Bakarız\"", "\"We'll see\""], fx: { friend: -5 }, hatir: "erteledi", son: ["Ferit peçeteyi katladı. Kat yerleri artık delikti.", "Ferit folded the napkin. The folds have worn into holes."] },
      ],
    },
    tut: {
      yer: "meyhane", ad: ["Borç", "The debt"],
      metin: ["Martı'da masa hazır. Garson \"Kimin şerefine?\" diye sordu. İkiniz de cevap vermediniz.", "The table is ready at Martı. \"Who are we drinking to?\" asked the waiter. Neither of you answered."],
      sec: [
        { id: "ic", beden: 16, ad: ["Sen de iç", "Drink with him"], fx: { p: -2, b: -3, friend: 12, h: 8 }, son: ["Gece bitti, peçete bitmedi: arkasına yenisini yazdınız. Tarih yok, imza var.", "The night ended; the napkin did not. You wrote a new bet on the back. No date, two signatures."] },
        { id: "su", ad: ["Suyla kaldır", "Raise a glass of water"], fx: { p: -2, friend: 9, h: 6 }, son: ["Ferit de rakısını itti, su istedi. Meyhane tarihinin en ucuz masasıydı, en uzunu da.", "Ferit pushed his rakı aside and asked for water too. It was the cheapest table in the history of the tavern, and the longest."] },
      ],
    },
    kirik: ["Ferit çerçeveyi getirdi. İçinde peçete, altında plaket: \"Ödenmemiştir.\"", "Ferit brought the frame. Inside, the napkin; under it, a brass plate: \"Unpaid.\""],
  },
  {
    id: "deniz-sahne", hayat: "ogretmen", kim: "young", ad: ["Deniz'in açık mikrofonu", "Deniz at the open mic"],
    iste: {
      yer: "cikmaz", ad: ["Sahneye çıkıyor", "Going on stage"],
      metin: ["Deniz Sokhane'de açık mikrofona yazılmış. \"Stand-up. Seni anlatacağım. Gelirsen ayıp şeyleri çıkarırım. Gelmezsen hepsi duruyor.\"", "Deniz has signed up for the open mic at Sokhane. \"Stand-up. It's about you. If you come, I'll cut the dirty bits. If you don't, they stay in.\""],
      sec: [
        { id: "soz", ad: ["\"En önde oturacağım\"", "\"I'll be in the front row\""], fx: { young: 6, h: 3 }, soz: "deniz-sahne", hafta: 2, son: ["\"En önde oturma,\" dedi. \"Tükürürüm heyecandan.\"", "\"Not the front row,\" she said. \"I spit when I'm nervous.\""] },
        { id: "hayir", ad: ["\"Bu yaşta kulübe mi gideyim?\"", "\"A club? At my age?\""], fx: { young: -7, h: 1 }, hatir: "reddetti", son: ["\"Doksan gün sonra hangi yaşta gideceksin?\" dedi. Haberi biliyor muydu, laf mıydı, anlamadın.", "\"And at what age will you go in ninety days?\" she said. You could not tell whether she knew, or it was just a line."] },
      ],
    },
    tut: {
      yer: "cikmaz", ad: ["Sokhane, bodrum kat", "Sokhane, the basement"],
      metin: ["Tırtıl Metin kapıda kimliğine baktı: \"Abi sen burayı kurmuşsun.\" Deniz sahnede, eli titriyor.", "Metin on the door looked at your ID: \"Mate, did you dig this basement?\" Deniz is on stage; her hand is shaking."],
      sec: [
        { id: "gul", ad: ["İlk şakada kahkahayı bas", "Roar at the first joke"], fx: { young: 13, h: 8, b: -2 }, son: ["Şaka henüz bitmemişti. Olsun, salon sana güldü, Deniz açıldı. Ayıp şeylerin hiçbirini çıkarmamış.", "The joke was not finished yet. Never mind: the room laughed at you and Deniz was away. She had not cut a single dirty bit."] },
        { id: "laf", ad: ["Arkadan laf at", "Heckle from the back"], fx: { young: 10, h: 10, b: -2 }, son: ["\"Hanımefendi, sesiniz annenize benziyor!\" Deniz seni sahneden yirmi dakika dövdü. Hayatında hiç bu kadar güzel aşağılanmamıştın.", "\"Young lady, you sound like your mother!\" Deniz took you apart for twenty minutes. You have never been insulted so beautifully."] },
      ],
    },
    kirik: ["\"İyi geçti,\" dedi Deniz. \"Boş sandalyene konuştum. En iyi seyirciydi, hiç sözümü kesmedi.\"", "\"It went fine,\" said Deniz. \"I played to your empty chair. Best audience I ever had. Never interrupted.\""],
  },
  {
    id: "deniz-kira", hayat: "ogretmen", kim: "young", ad: ["Deniz'in kefaleti", "A guarantor for Deniz"], evre: [3, 14],
    iste: {
      yer: "banka", ad: ["Kefil", "Guarantor"],
      metin: ["Deniz ev bulmuş, ev sahibi kefil istiyor. \"Annem olmaz. Sen olur musun? İki yıllık.\" İki yıl lafı odada asılı kaldı.", "Deniz has found a flat and the landlord wants a guarantor. \"Not Mum. Would you? It's for two years.\" The words two years hung in the room."],
      sec: [
        { id: "soz", ad: ["\"İmzalarım, taşırım da\"", "\"I'll sign, and carry boxes too\""], fx: { young: 6 }, soz: "deniz-kira", hafta: 3, son: ["\"Taşıma, sen imzala,\" dedi. \"Sen düşersen koltuğu kim tutacak?\"", "\"Just sign,\" she said. \"If you fall over, who holds the sofa?\""] },
        { id: "para", para: 3, ad: ["Kefil olma, depozitoyu ver", "Don't sign; give her the deposit"], fx: { p: -3, young: 7 }, hatir: "para", son: ["\"Geri ödeyeceğim,\" dedi. İkiniz de takvime bakmadınız.", "\"I'll pay you back,\" she said. Neither of you looked at the calendar."] },
      ],
    },
    tut: {
      yer: "kapi", ad: ["Taşınma günü", "Moving day"],
      metin: ["Ev dördüncü katta, asansör süs. Ev sahibi imzana baktı: \"Kaç yaşındasınız, sağlığınız yerinde mi?\"", "The flat is on the fourth floor and the lift is an ornament. The landlord looked at your signature: \"How old are you? In good health?\""],
      sec: [
        { id: "yalan", ad: ["\"Turp gibiyim\"", "\"Fit as a fiddle\""], fx: { young: 9, h: 3, t: -2 }, defter: ["Ev sahibine sağlam olduğunu söyledin.", "You told the landlord you were in good health."], son: ["Merdivenin ikinci katında duvara tutundun. Ev sahibi gördü, anahtarı yine de verdi.", "On the second floor you had to hold the wall. The landlord saw it, and handed over the key all the same."] },
        { id: "gercek", ad: ["\"Yüz günüm vardı, bir kısmı gitti\"", "\"I had a hundred days. Some are gone\""], fx: { young: 7, h: 2, t: 2, p: -1.5 }, bilir: "who", defter: ["Ev sahibine doğruyu söyledin.", "You told the landlord the truth."], son: ["Adam kalemi bıraktı. \"Benim eşim de,\" dedi. Kefil istemedi; bir kira peşin aldı, bir çay koydu.", "The man put down his pen. \"My wife too,\" he said. He dropped the guarantor, took one month in advance and made tea."] },
      ],
    },
    kirik: ["\"Ev gitti,\" dedi Deniz. \"Annemin yanına döndüm. Odamda hâlâ boy band posteri var, haberin olsun.\"", "\"The flat's gone,\" said Deniz. \"I'm back at Mum's. There's still a boy band on my wall, in case you wondered.\""],
  },
  // ——— Watchmaker ———
  {
    id: "kerem-torun", hayat: "usta", kim: "kin", ad: ["Kerem'in görüntülü araması", "Kerem's video call"],
    iste: {
      yer: "oda-gece", ad: ["Kerem arıyor", "Kerem is calling"],
      metin: ["Kerem ilk kez kendisi aradı. \"Baba olacağım,\" dedi. \"Gelsene. Bir kere benim evimde kal. Hiç kalmadın.\"", "For once it was Kerem who called. \"I'm going to be a father,\" he said. \"Come over. Stay at mine for once. You never have.\""],
      sec: [
        { id: "soz", ad: ["\"Geleceğim. Yatağı hazırla\"", "\"I'm coming. Make up a bed\""], fx: { kin: 8, h: 5 }, soz: "kerem-torun", hafta: 3, son: ["\"Doğum haziranda,\" dedi. İçinden saydın. Saymaz olaydın.", "\"It's due in June,\" he said. You did the sum in your head. You wish you had not."] },
        { id: "bahane", ad: ["\"Dükkânı kime bırakayım?\"", "\"Who'd mind the shop?\""], fx: { kin: -9, p: 1 }, hatir: "reddetti", son: ["\"Otuz bir yıldır aynı cümle,\" dedi Kerem. Doğruydu; ilkinde beş yaşındaydı.", "\"Thirty-one years, the same sentence,\" said Kerem. True. The first time he was five."] },
      ],
    },
    tut: {
      yer: "yol", ad: ["Kerem'in evi", "Kerem's place"],
      metin: ["Oğlunun evi. Duvarda senin yaptığın saat, on dakika geri. Kerem fark ettiğini fark etti.", "Your son's flat. On the wall a clock you made, ten minutes slow. Kerem noticed you noticing."],
      sec: [
        { id: "birak", ad: ["Dokunma. Onun evi, onun saati", "Leave it. His house, his time"], fx: { kin: 12, h: 7, p: -1, b: -2 }, son: ["Akşam boyunca dokunmadın. Gece Kerem kapıya geldi: \"Kursana be baba.\" Birlikte kurdunuz.", "You kept your hands off it all evening. At night Kerem came to the door: \"Oh, go on then, Dad. Set it.\" You set it together."] },
        { id: "besik", ad: ["Beşiği birlikte kurun", "Build the cot together"], fx: { kin: 13, h: 6, p: -1, b: -3 }, bilir: "who", son: ["Kırk iki parça, dört dil, sıfır küfür olmadı tabii. Son vidada söyledin: haziranı. Kerem vidayı sıkmaya devam etti, uzun uzun.", "Forty-two parts, four languages, and not without swearing. At the last screw you told him about June. Kerem went on tightening it for a long time."] },
      ],
    },
    kirik: ["\"Misafir odasını topladım,\" dedi Kerem. \"Çarşaflar kokmaya başlamıştı. Sen gelir gibi yapma artık, baba.\"", "\"I've cleared the guest room,\" said Kerem. \"The sheets were getting stale. Stop pretending you're coming, Dad.\""],
  },
  {
    id: "kerem-soru", hayat: "usta", kim: "kin", ad: ["Kerem'in sorusu", "Kerem's question"], evre: [4, 15],
    iste: {
      yer: "carsi", ad: ["\"Annem niye gitti?\"", "\"Why did Mum leave?\""],
      metin: ["Kerem dükkâna girdi, kapıyı kapattı. \"Annem niye gitti? Herkes başka bir şey anlatıyor. Seninkini hiç duymadım.\"", "Kerem came into the shop and shut the door. \"Why did Mum leave? Everybody tells it differently. I've never heard your version.\""],
      sec: [
        { id: "soz", ad: ["\"Anlatacağım. Bana birkaç gün ver\"", "\"I'll tell you. Give me a few days\""], fx: { kin: 3, h: -2 }, soz: "kerem-soru", hafta: 2, son: ["\"Birkaç gün,\" dedi. Yirmi dokuz yıl beklemiş bir adam için makul.", "\"A few days,\" he said. Reasonable, for a man who has waited twenty-nine years."] },
        { id: "simdi", ad: ["\"Ben aldattım. O da gitti\"", "\"I cheated. She left\""], fx: { kin: -4, h: 2, t: 4 }, defter: ["Kerem'e annesinin neden gittiğini söyledin.", "You told Kerem why his mother left."], hatir: "gercek", son: ["Kerem uzun süre bir cep saatine baktı. \"Kimle?\" dedi. \"Önemi yok,\" dedin. \"Hiç olmadı, zaten.\"", "Kerem looked at a pocket watch for a long time. \"Who with?\" \"It doesn't matter,\" you said. \"It never did. That's the point.\""] },
      ],
    },
    tut: {
      yer: "sofra", ad: ["Yirmi dokuz yıl", "Twenty-nine years"],
      metin: ["Kerem karşında. Çayları soğuttunuz. Artık bir cümle söylemen lazım.", "Kerem is sitting across from you. The tea has gone cold. It is time for a sentence."],
      sec: [
        { id: "dogru", ad: ["Hepsini söyle: yatağı, yalanı, pişmanlığı", "All of it: the bed, the lies, the regret"], fx: { kin: 6, h: 5, t: 4 }, defter: ["Kerem'e hiçbir şeyi güzelleştirmeden anlattın.", "You told Kerem everything and made none of it prettier."], son: ["\"Biliyordum,\" dedi. \"Senin söylemeni bekliyordum.\" Kalktı, omzuna dokundu, geçti. Dokundu ama.", "\"I knew,\" he said. \"I was waiting to hear it from you.\" He got up and touched your shoulder as he passed. But he touched it."] },
        { id: "suc", ad: ["\"Annen de az değildi\"", "\"Your mother was no angel\""], fx: { kin: -6, h: 1, t: -4 }, defter: ["Kerem'e suçu annesine yıkarak anlattın.", "You put the blame on Kerem's mother."], son: ["\"O bana senden hep iyi bahsetti,\" dedi. Çayın dibinde şeker kalmıştı. Karıştıran olmadı.", "\"She never said a bad word about you,\" he said. There was sugar left in the glass. Nobody stirred it."] },
      ],
    },
    kirik: ["\"Sormaktan vazgeçtim,\" dedi Kerem. \"Çocuğum sorarsa, dedesi de bilmiyormuş derim.\"", "\"I've stopped asking,\" said Kerem. \"If my kid wants to know, I'll say even Grandpa had no idea.\""],
  },
  {
    id: "riza-ameliyat", hayat: "usta", kim: "friend", ad: ["Rıza'nın prostatı", "Rıza's prostate"],
    iste: {
      yer: "carsi", ad: ["Fısıltı", "A whisper"],
      metin: ["Rıza kepengi yarıya indirdi, fısıldadı: \"Prostatı alacaklar. Karıya söylemedim. Hastaneye sen gelir misin?\"", "Rıza pulled the shutter half down and whispered: \"They're taking my prostate out. I haven't told the wife. Will you come to the hospital?\""],
      sec: [
        { id: "soz", ad: ["\"Elini bile tutarım\"", "\"I'll even hold your hand\""], fx: { friend: 6, h: 2 }, soz: "riza-ameliyat", hafta: 2, son: ["\"Elimi tut, başka yeri tutma,\" dedi. İkiniz de rahatladınız.", "\"My hand will do,\" he said. \"Nothing else.\" You both felt better."] },
        { id: "karisi", ad: ["\"Git karına söyle, eşek\"", "\"Go and tell your wife, you ass\""], fx: { friend: -2, t: 2 }, defter: ["Rıza'yı karısına doğruyu söylemeye yolladın.", "You sent Rıza to tell his wife the truth."], son: ["Söylemiş. Karısı kafasına terlik atmış, sonra pijamasını ütülemiş. \"Eşek\" lafını sana iade etti.", "He told her. She threw a slipper at his head, then ironed his pyjamas. The word \"ass\" has been returned to you."] },
      ],
    },
    tut: {
      yer: "hastane", ad: ["Başka birinin sırası", "Somebody else's turn"],
      metin: ["Hastane koridoru. Bu sefer önlüklü olan sen değilsin. Rıza sedyede: \"Ya kalkmazsa?\" Hangi anlamda sorduğunu ikiniz de biliyorsunuz.", "The hospital corridor. For once the one in the gown is not you. Rıza on the trolley: \"What if it never gets up again?\" You both know what he means."],
      sec: [
        { id: "saka", ad: ["\"Saatçiyim, kurarım\"", "\"I'm a watchmaker. I'll wind it\""], fx: { friend: 12, h: 6, b: -2 }, son: ["Hemşire duydu, sedyeyi iterken omuzları sallanıyordu. Rıza ameliyata gülerek girdi.", "The nurse heard; her shoulders shook as she pushed. Rıza went into surgery laughing."] },
        { id: "kal", ad: ["Uyanana kadar bekle", "Wait until he wakes"], fx: { friend: 13, b: -4, h: 4 }, son: ["Altı saat plastik sandalye. Uyanınca ilk sözü: \"Sen daha beter görünüyorsun.\" Doğruydu.", "Six hours on a plastic chair. His first words: \"You look worse than me.\" He was right."] },
      ],
    },
    kirik: ["Rıza kepengi tam kaldırdı. \"Ameliyat iyi geçti,\" dedi. \"Elimi bir hemşire tuttu. Eli soğuktu, ama vardı.\"", "Rıza rolled his shutter all the way up. \"It went fine,\" he said. \"A nurse held my hand. It was a cold hand, but it was there.\""],
  },
  {
    id: "riza-tavla", hayat: "usta", kim: "friend", ad: ["Çarşı tavla finali", "The backgammon final"], evre: [2, 15],
    iste: {
      yer: "carsi", ad: ["Kırk yıllık skor", "The forty-year score"],
      metin: ["Rıza defterini açtı: \"Kırk yılda 6.211'e 6.210. Ben öndeyim. Bir el daha oynamadan bir yere gidemezsin.\"", "Rıza opened his notebook: \"Forty years, 6,211 to 6,210. I'm ahead. You're not going anywhere before one more game.\""],
      sec: [
        { id: "soz", ad: ["\"Bütün çarşının önünde\"", "\"In front of the whole arcade\""], fx: { friend: 6, h: 3 }, soz: "riza-tavla", hafta: 3, son: ["Rıza bir gecede afiş bastırmış: BÜYÜK FİNAL. Senin fotoğrafın 1991'den.", "By morning Rıza had posters printed: THE GRAND FINAL. Your photograph is from 1991."] },
        { id: "birak", ad: ["\"Sen kazandın, tamam\"", "\"You win. All right\""], fx: { friend: -7, h: 1 }, hatir: "reddetti", son: ["\"Böyle kazanılmaz,\" dedi Rıza. Defteri kapattı, kalemi içinde unuttu.", "\"That's not winning,\" said Rıza. He shut the notebook and left the pencil inside."] },
      ],
    },
    tut: {
      yer: "carsi", ad: ["Büyük final", "The grand final"],
      metin: ["Çarşı toplandı, çay bedava. Son el. Zar sende. Rıza'nın sakalı titriyor.", "The arcade has gathered and the tea is free. Last game. Your dice. Rıza's chin is trembling."],
      sec: [
        { id: "yen", ad: ["Kır, kazan", "Hit him and win"], fx: { friend: 8, h: 9 }, son: ["6.211'e 6.211. \"Berabere,\" dedi Rıza, sesi çatladı. \"Kimse kimseye borçlu değil.\"", "6,211 all. \"A draw,\" said Rıza, and his voice cracked. \"Nobody owes anybody.\""] },
        { id: "yenil", ad: ["Yanlış pulu oyna, belli etme", "Move the wrong piece, don't let on"], fx: { friend: 11, h: 6, t: 2 }, defter: ["Rıza'ya bilerek yenildin.", "You let Rıza win."], son: ["Kazandı, bağırdı, sonra tavlaya baktı. Kırk yıldır tanıyor seni. Bir şey demedi, gözünü sildi.", "He won, he shouted, then he looked at the board. He has known you for forty years. He said nothing and wiped his eye."] },
      ],
    },
    kirik: ["Rıza tavlayı getirdi, tek başına dizdi. \"Hükmen,\" dedi. Deftere yazdı, gözüne baka baka.", "Rıza brought the board and set it up alone. \"By default,\" he said, and wrote it down, looking you in the eye."],
  },
  {
    id: "elif-sinav", hayat: "usta", kim: "young", ad: ["Elif'in ustalık sınavı", "Elif's master exam"],
    iste: {
      yer: "carsi", ad: ["Sınav kâğıdı", "The exam form"],
      metin: ["Elif bir form uzattı. Ustalık sınavına bir usta refakat edecekmiş. \"Yazmasam da olur,\" dedi. Yazmıştı: senin adın.", "Elif held out a form. A master has to accompany her to the exam. \"I don't have to put anybody down,\" she said. She had: your name."],
      sec: [
        { id: "soz", ad: ["\"Gelirim. Takım elbise giyerim\"", "\"I'll come. I'll wear the suit\""], fx: { young: 7, h: 4 }, soz: "elif-sinav", hafta: 3, son: ["Elif başını salladı. Elif'te bu, sarılmak demek.", "Elif nodded. In Elif, that is an embrace."] },
        { id: "hayir", ad: ["\"Daha erken, bir yıl çalış\"", "\"Too soon. Give it a year\""], fx: { young: -8, t: -1 }, defter: ["Elif'e \"bir yıl daha\" dedin; o yılın olmadığını söylemedin.", "You told Elif \"another year\" and not that you did not have one."], hatir: "reddetti", son: ["\"Peki usta,\" dedi. O gün hiçbir vidayı düşürmedi. Düşürseydi daha iyiydi.", "\"Yes, master,\" she said. She did not drop a single screw that day. It would have been better if she had."] },
      ],
    },
    tut: {
      yer: "sinif", ad: ["Jüri", "The panel"],
      metin: ["Jüri başkanı Elif'e bakıp güldü: \"Kızım bu iş narin iştir ama erkek işidir.\" Elif cımbızı bıraktı, sana baktı.", "The head of the panel smiled at Elif: \"Delicate work, my girl, but a man's work.\" Elif put down her tweezers and looked at you."],
      sec: [
        { id: "patla", ad: ["\"Senin erkekliğini de saatini de…\"", "\"You can take your manhood and your watch and…\""], fx: { young: 11, h: 7, b: -2, t: -1 }, defter: ["Ustalık jürisine ağza alınmayacak bir söz söyledin.", "You said something unprintable to the master's panel."], son: ["Cümleyi bitirdin. Tutanağa \"usta duygulandı\" diye geçti. Elif sınavı kazandı; cümleni ezbere biliyor.", "You finished the sentence. The minutes say \"the master was moved\". Elif passed. She knows the sentence by heart."] },
        { id: "sus", ad: ["Başkanın bozuk kol saatini Elif'e uzat", "Hand Elif the chairman's own broken watch"], fx: { young: 13, h: 6 }, son: ["Dört dakika. Saat çalıştı. Başkan saati taktı, baktı, imzaladı. Elif eldivenlerini tek tek çıkardı.", "Four minutes. The watch ran. The chairman put it on, looked and signed. Elif took off her gloves one finger at a time."] },
      ],
    },
    kirik: ["\"Refakatçisiz almadılar,\" dedi Elif. \"Kapıda bekledim. Saat on ikiye kadar.\" Elif saati hiç şaşırmaz.", "\"They won't take you without a master,\" said Elif. \"I waited at the door until twelve.\" Elif is never wrong about the time."],
  },
  {
    id: "elif-sevgili", hayat: "usta", kim: "young", ad: ["Elif'in sevgilisi", "Elif's girlfriend"], evre: [4, 15],
    iste: {
      yer: "sofra", ad: ["Elif iki tabak istiyor", "Elif wants two plates"],
      metin: ["Elif ilk kez kendinden bahsetti: \"Bir sevgilim var usta. Ayşe. Bizimkiler kapıyı kapattı. Bayramda gidecek yerimiz yok.\"", "For the first time Elif talked about herself: \"There's someone, master. Her name's Ayşe. My family shut the door. We've nowhere to go for the holiday.\""],
      sec: [
        { id: "soz", ad: ["\"Bayramda bende yersiniz\"", "\"You're eating at mine\""], fx: { young: 9, h: 4, t: 2 }, soz: "elif-sevgili", hafta: 3, defter: ["Elif'le Ayşe'ye kapını açtın.", "You opened your door to Elif and Ayşe."], son: ["\"Ayşe et yemez,\" dedi. \"Kurban Bayramı'nda mı?\" dedin. Elif ilk kez dişleriyle güldü.", "\"Ayşe doesn't eat meat.\" \"At the Feast of Sacrifice?\" For the first time Elif laughed with her teeth showing."] },
        { id: "kac", ad: ["\"Bunları bana anlatma\"", "\"Don't tell me such things\""], fx: { young: -12, h: -2, t: -4 }, defter: ["Elif sana kendini açtı, sen kapattın.", "Elif opened up to you, and you shut the door."], hatir: "reddetti", son: ["\"Peki usta.\" Çayını masada bıraktı. Elif hiçbir şeyi yarım bırakmaz.", "\"Yes, master.\" She left her tea on the table. Elif never leaves anything half finished."] },
      ],
    },
    tut: {
      yer: "sofra", ad: ["Bayram sofrası", "The holiday table"],
      metin: ["Ayşe elinde çiçek, Elif'in eli Ayşe'de, ikisi de kapıda asker gibi. Üst kattaki komşu merdivenden bakıyor.", "Ayşe is holding flowers, Elif is holding Ayşe, and both stand at the door like soldiers. The neighbour from upstairs is watching from the landing."],
      sec: [
        { id: "komsu", ad: ["Komşuya: \"Kızım ve gelinim. Buyur sen de gel\"", "To the neighbour: \"My girl and her girl. Join us\""], fx: { young: 14, h: 8, p: -1 }, son: ["Komşu geldi. Börek getirdi. Elif mutfakta uzun süre kaldı; döndüğünde gözleri tuzluydu, börek değil.", "The neighbour came, with pastry. Elif stayed in the kitchen for a long while. When she came back it was her eyes that were salty, not the pastry."] },
        { id: "sade", ad: ["Kapıyı aç, tabak koy, soru sorma", "Open the door, lay two plates, ask nothing"], fx: { young: 12, h: 7, p: -1 }, son: ["Hiç konuşulmadı üstüne. Ayşe duvar saatini sordu, üç saat anlattın. En olağan bayramdı; en güzeli.", "Nobody mentioned it. Ayşe asked about the wall clock and you talked for three hours. It was the most ordinary holiday, and the best."] },
      ],
    },
    kirik: ["\"Bayramda dükkânda kaldık,\" dedi Elif. \"Ayşe saatleri sevdi. Kapıyı arkamızdan kilitledim, merak etme.\"", "\"We spent the holiday in the shop,\" said Elif. \"Ayşe liked the clocks. I locked up after us, don't worry.\""],
  },
  // ——— Translator ———
  {
    id: "hayriye-hac", hayat: "cevirmen", kim: "kin", ad: ["Hayriye'nin köyü", "Hayriye's village"],
    iste: {
      yer: "sofra", ad: ["\"Beni köye götür\"", "\"Take me to the village\""],
      metin: ["Annen valizini hazırlamış: iki entari, bir radyo, üç kilo un. \"Beni köye götür. Kiraz açmıştır.\" Mevsim kiraz değil, köy de baraj.", "Your mother has packed: two dresses, a radio, three kilos of flour. \"Take me to the village. The cherries will be out.\" It is not cherry season, and the village is under a reservoir."],
      sec: [
        { id: "soz", ad: ["\"Gideriz anne\"", "\"We'll go, Mum\""], fx: { kin: 6, h: 1 }, soz: "hayriye-hac", hafta: 3, son: ["Valizi kapının önüne koydu. Her gece üstüne basıp düşmemeye çalışıyorsun.", "She put the suitcase by the front door. Every night you try not to trip over it."] },
        { id: "gercek", ad: ["\"Köy suyun altında anne\"", "\"The village is under water, Mum\""], fx: { kin: -5, h: -3, t: -1 }, defter: ["Annene, kaybettiği köyü yeniden kaybettirdin.", "You made your mother lose her village a second time."], son: ["Yeni duymuş gibi ağladı. Yarın yine soracak. Yarın yine ağlayacak.", "She cried as if she were hearing it for the first time. Tomorrow she will ask again. Tomorrow she will cry again."] },
      ],
    },
    tut: {
      yer: "yol", ad: ["Barajın kıyısı", "By the reservoir"],
      metin: ["Suyun kıyısındasınız. Minarenin ucu bile görünmüyor. Annen bastonuyla gösterdi: \"Bizim ev şurası.\"", "You are standing at the water's edge. Not even the tip of the minaret shows. Your mother pointed with her stick: \"Our house is just there.\""],
      sec: [
        { id: "gor", ad: ["\"Gördüm. Kapısı mavi\"", "\"I see it. It has a blue door\""], fx: { kin: 13, h: 7, p: -1, b: -3 }, son: ["\"Yeşil,\" dedi annen. \"Babanın boyadığı yeşil.\" Un torbasını açtı, suya serpti. Balıklar geldi.", "\"Green,\" said your mother. \"The green your father painted it.\" She opened the flour and scattered it on the water. Fish came."] },
        { id: "sor", ad: ["Ona köyü baştan anlattır", "Have her tell you the village"], fx: { kin: 12, h: 8, p: -1, b: -2 }, son: ["Kırk iki hane saydı, hepsini doğru. Bugünün tarihini bilmeyen kadın 1956'nın horozunun adını biliyor.", "She named forty-two households and got them all right. She does not know today's date, but she knows what the cockerel was called in 1956."] },
      ],
    },
    kirik: ["Annen valizi boşaltmış. \"Gittik ya,\" dedi. \"Sen yanımda uyudun.\" Gitmemiştiniz. Kırgın bile değildi; onu unutmuş.", "Your mother has unpacked. \"But we went,\" she said. \"You slept beside me.\" You had not. She was not even hurt. She had forgotten to be."],
  },
  {
    id: "hayriye-emanet", hayat: "cevirmen", kim: "kin", ad: ["Annene kim bakacak", "Who will look after her"], evre: [4, 15],
    iste: {
      yer: "kapi", ad: ["Dilekçe", "The application"],
      metin: ["Annen berrak bir sabahında sordu: \"Sen gidersen bana kim bakacak? Yaşlıyım, aptal değilim.\"", "On one of her clear mornings your mother asked: \"If you go, who looks after me? I'm old, not stupid.\""],
      sec: [
        { id: "soz", ad: ["\"Yerini ben ayarlayacağım, birlikte seçeceğiz\"", "\"I'll arrange it. We'll choose together\""], fx: { kin: 6, h: -2 }, soz: "hayriye-emanet", hafta: 3, bilir: "who", son: ["\"Balkonu olsun,\" dedi. \"Bir de yakışıklı bir şey olsun, manzara niyetine.\"", "\"With a balcony,\" she said. \"And somebody handsome about the place, for the view.\""] },
        { id: "gec", ad: ["\"Nereye gideceğim anne?\"", "\"Where would I be going, Mum?\""], fx: { kin: 1, t: -3 }, defter: ["Annen açıkça sordu, sen kaçtın.", "Your mother asked you straight, and you dodged."], hatir: "yalan", son: ["Yüzüne baktı. O an her şeyi hatırladı, sen her şeyi unutmuş gibi yaptın.", "She looked at your face. In that moment she remembered everything, and you pretended to have forgotten it all."] },
      ],
    },
    tut: {
      yer: "hastane", ad: ["Üçüncü bakımevi", "The third care home"],
      metin: ["İlk ikisini annen beğenmedi: \"Mezarlığa benziyor, ama servisi kötü.\" Üçüncüde balkon var, sıra da var.", "She turned down the first two: \"Like a cemetery, with worse service.\" The third has a balcony. It also has a waiting list."],
      sec: [
        { id: "bekle", ad: ["Kendi evraklarını göster, öne al", "Show your own papers and ask for mercy"], fx: { kin: 12, h: 4, p: -2, t: 1 }, defter: ["Annenin yerini kendi gururundan ödedin.", "You paid for your mother's place with your pride."], son: ["Müdür dosyana baktı, gözlüğünü çıkardı. Oda hazır. Annen çoktan ikinci kattaki emekli albayla kavga etmiş, mutlu.", "The director read your file and took off her glasses. The room is ready. Your mother has already quarrelled with a retired colonel on the second floor, and is happy."] },
        { id: "zarf", ad: ["Zarfla sırayı atla", "Jump the queue with an envelope"], fx: { kin: 11, h: 1, p: -4, t: -4 }, defter: ["Annen için başka bir annenin sırasını aldın.", "For your mother you took another mother's place."], son: ["Oda hazır. Listede annenin üstünde bir isim vardı: Saadet, 84. Artık altında.", "The room is ready. There was a name above your mother's on the list: Saadet, 84. It is below it now."] },
      ],
    },
    kirik: ["Komşu aradı: annen gece sokağa çıkmış, seni arıyormuş. \"Ayarlayacaktı,\" demiş herkese. \"Söz verdi.\"", "A neighbour called: your mother was out in the street at night, looking for you. \"It's all being arranged,\" she told everyone. \"I have a promise.\""],
  },
  {
    id: "can-kayit", hayat: "cevirmen", kim: "friend", ad: ["Can'ın kaydı", "Can's recording"],
    iste: {
      yer: "sokak", ad: ["Stüdyo", "The studio"],
      metin: ["Can yazdı: \"Bir şarkının basına ihtiyacım var. Üç dakika. Konuşmayacağız.\"", "A message from Can: \"I need a bass line. Three minutes. We're not going to talk.\""],
      sec: [
        { id: "soz", ad: ["\"Gelirim. Konuşmayız\"", "\"I'll be there. No talking\""], fx: { friend: 7, h: 4 }, soz: "can-kayit", hafta: 3, son: ["Nota yolladı, altına \"akort et\" yazmış, altını çizmiş, iki kere.", "He sent the notes. Underneath: \"Tune it.\" Underlined. Twice."] },
        { id: "hayir", ad: ["\"Parmaklarım bitti Can\"", "\"My fingers are gone, Can\""], fx: { friend: 1, h: -2 }, bilir: "who", son: ["Cevap bir saat sonra geldi: \"Benim de saçım.\" On dokuz yılın ilk barış belgesi.", "The answer took an hour: \"So is my hair.\" The first peace treaty in nineteen years."] },
      ],
    },
    tut: {
      yer: "carsi", ad: ["Üç dakika", "Three minutes"],
      metin: ["Bodrum stüdyo, yumurta kartonları. Can camın arkasında, kaşında o eski yara. Yarayı sen açmıştın: sahnede, gitar sapıyla.", "A basement studio lined with egg boxes. Can is behind the glass, the old scar in his eyebrow. You gave him that scar, on stage, with the neck of a guitar."],
      sec: [
        { id: "cal", ad: ["Çal, hataları bırak", "Play, and leave the mistakes in"], fx: { friend: 13, h: 9, b: -3 }, son: ["Yirmi yedinci denemede üç dakika çıktı. Can camın arkasından başparmağını kaldırdı, sonra fark etti, indirdi.", "Take twenty-seven gave you three minutes. Can put up his thumb behind the glass, noticed, and took it down again."] },
        { id: "konus", ad: ["Mikrofon açıkken özür dile", "Apologise into the open microphone"], fx: { friend: 11, h: 6, t: 2 }, defter: ["Can'dan kaydın ortasında özür diledin.", "You apologised to Can in the middle of a take."], son: ["Uzun sessizlik. \"Bunu da kaydettim,\" dedi Can. \"Silmeyeceğim. Teminat.\"", "A long silence. \"I recorded that too,\" said Can. \"I'm keeping it. As security.\""] },
      ],
    },
    kirik: ["Can şarkıyı yolladı. Bas yok. Üç dakika boyunca senin girmen gereken yerde sessizlik var, bilerek.", "Can sent the song. There is no bass. For three minutes there is silence where you should have come in, on purpose."],
  },
  {
    id: "can-borc", hayat: "cevirmen", kim: "friend", ad: ["Can'ın içkisi", "Can and the bottle"], evre: [4, 14],
    iste: {
      yer: "sokak", ad: ["Üç ay temiz", "Three months sober"],
      metin: ["Can kapında, elinde bir şişe, kapağı kapalı. \"Üç aydır içmiyorum. Bu gece içeceğim. Ya da sen yarın benimle toplantıya geleceksin.\"", "Can is at your door with a bottle, still sealed. \"Three months sober. Tonight I'm going to drink this. Or you come to a meeting with me.\""],
      sec: [
        { id: "soz", ad: ["Şişeyi al: \"Toplantıya gelirim\"", "Take the bottle: \"I'll come to the meeting\""], fx: { friend: 8, h: 2, t: 2 }, soz: "can-borc", hafta: 2, defter: ["Can'ın elinden şişeyi aldın.", "You took the bottle out of Can's hand."], son: ["Şişeyi lavaboya döktünüz. Lavabo sizden iyi vakit geçirdi.", "You poured it down the sink together. The sink had a better evening than you did."] },
        { id: "ic", ad: ["İki bardak çıkar", "Get out two glasses"], fx: { friend: 5, h: 6, b: -3, t: -6 }, defter: ["Üç aydır içmeyen Can'a bardak uzattın.", "You handed a glass to Can, three months sober."], sonra: [[3, "can-dustu"]], son: ["Harika bir geceydi. Sabah Can hâlâ içiyordu.", "It was a glorious night. In the morning Can was still drinking."] },
      ],
    },
    tut: {
      yer: "sinif", ad: ["Plastik sandalyeler", "Plastic chairs"],
      metin: ["Halka hâlinde on iki sandalye, kötü kahve. Sıra Can'da. Susuyor. Sana bakıyor.", "Twelve chairs in a circle and bad coffee. It is Can's turn. He says nothing. He looks at you."],
      sec: [
        { id: "once", ad: ["Önce sen konuş", "Speak first"], fx: { friend: 13, h: 6, t: 2 }, defter: ["Can konuşabilsin diye önce sen soyundun.", "You laid yourself bare so that Can could speak."], bilir: "who", son: ["\"Ben ölüyorum ve en çok bu herifi kaybettiğime yanıyorum,\" dedin. On iki kişi sustu. Can'ın sesi sonra çıktı, kalın ve temiz.", "\"I'm dying, and what I regret most is losing this bastard,\" you said. Twelve people were silent. Then Can's voice came, deep and clear."] },
        { id: "otur", ad: ["Sus, sandalyeni yaklaştır", "Say nothing and move your chair closer"], fx: { friend: 11, h: 5 }, son: ["Dizin dizine değdi. Can konuştu: üç dakika, bir şarkı boyu.", "Your knee touched his. Can spoke for three minutes, the length of a song."] },
      ],
    },
    kirik: ["\"Tek başıma gittim,\" dedi Can. \"Yanımdaki sandalyeye montumu koydum. Soran oldu, doluydu dedim.\"", "\"I went alone,\" said Can. \"I put my coat on the chair beside me. When they asked, I said it was taken.\""],
  },
  {
    id: "ipek-kitap", hayat: "cevirmen", kim: "young", ad: ["İpek'in romanı", "İpek's novel"],
    iste: {
      yer: "masa", ad: ["Gizli dosya", "The secret file"],
      metin: ["İpek bir roman yazmış. \"Kimseye göstermedim. Okur musun? Ama gerçekten. Üzülürüm diye yumuşatma, siktir et.\"", "İpek has written a novel. \"I've shown nobody. Will you read it? I mean properly. Don't go soft on me. Fuck that.\""],
      sec: [
        { id: "soz", ad: ["\"Okurum, acımam\"", "\"I'll read it without mercy\""], fx: { young: 7, h: 2 }, soz: "ipek-kitap", hafta: 3, son: ["Altı yüz sayfa. Dosyanın adı: \"son_SON_gercekten_son_7\".", "Six hundred pages. The file is called \"final_FINAL_really_final_7\"."] },
        { id: "hayir", ad: ["\"Bana iyi haber ver, roman verme\"", "\"Bring me good news, not novels\""], fx: { young: -7 }, hatir: "reddetti", son: ["\"Tamam, saçmaydı zaten,\" dedi İpek. Altı yüz sayfalık bir saçma.", "\"Sure, it was silly anyway,\" said İpek. Six hundred pages of silly."] },
      ],
    },
    tut: {
      yer: "masa", ad: ["Kırmızı kalemle", "In red ink"],
      metin: ["Roman kötü başlıyor, ortada uyuyor, son elli sayfada seni masadan kaldırıyor. Yazarı farkında değil.", "The novel starts badly, sleeps through the middle, and in the last fifty pages lifts you out of your chair. The author has no idea."],
      sec: [
        { id: "sert", ad: ["\"İlk beş yüz elli sayfayı at\"", "\"Throw out the first five hundred and fifty\""], fx: { young: 9, h: 6, b: -2, t: 1 }, defter: ["İpek'e duymak istemediğini, işine yarayanı söyledin.", "You told İpek what she needed and did not want to hear."], son: ["İpek önce küfretti, sonra ağladı, sonra attı. Kalan elli sayfa kitap oldu.", "İpek swore, then cried, then did it. The fifty pages that were left are a book."] },
        { id: "yumusak", ad: ["\"Harika olmuş,\" de", "\"It's wonderful\""], fx: { young: 6, h: 1, t: -2 }, defter: ["İpek'e romanı hakkında yalan söyledin.", "You lied to İpek about her novel."], hatir: "yalan", sonra: [[4, "ipek-ret"]], son: ["Çok sevindi. Aynı akşam altı yüz sayfayı üç yayınevine yolladı.", "She was overjoyed. That same evening she sent all six hundred pages to three publishers."] },
      ],
    },
    kirik: ["\"Dosyanın açılma tarihi yok,\" dedi İpek. \"Program gösteriyor. Hiç açmamışsın.\"", "\"It shows when a file was last opened,\" said İpek. \"Yours says never.\""],
  },
  {
    id: "ipek-patron", hayat: "cevirmen", kim: "young", ad: ["İpek'in şikâyeti", "İpek's complaint"], evre: [3, 14],
    iste: {
      yer: "banka", ad: ["Yayınevinin müdürü", "The head of the house"],
      metin: ["İpek kapıyı kapattı. \"Müdür gece mesaj atıyor. Otel odası numarası falan. Şikâyet edeceğim, bir tanık lazım. Sen de gördün.\"", "İpek shut the door. \"The boss texts me at night. Hotel room numbers and so on. I'm filing a complaint and I need a witness. You saw it too.\""],
      sec: [
        { id: "soz", ad: ["\"Gördüm. Yazılı da veririm\"", "\"I saw it. I'll put it in writing\""], fx: { young: 9, t: 2 }, soz: "ipek-patron", hafta: 2, defter: ["İpek'e tanıklık edeceğini söyledin.", "You said you would testify for İpek."], son: ["\"İşini kaybedebilirsin,\" dedi. \"Kaç gün için?\" dedin.", "\"You could lose your job,\" she said. \"For how many days?\" you said."] },
        { id: "kac", ad: ["\"Beni karıştırma, kira var\"", "\"Leave me out. I have rent to pay\""], fx: { young: -14, h: -3, t: -6 }, defter: ["İpek tanık istedi, sen kirayı düşündün.", "İpek needed a witness, and you thought of the rent."], hatir: "reddetti", son: ["İpek başını salladı. \"Herkes öyle diyor,\" dedi. Sen de herkes oldun.", "İpek nodded. \"That's what everyone says.\" So now you are everyone."] },
      ],
    },
    tut: {
      yer: "banka", ad: ["Tanık", "The witness"],
      metin: ["Uzun masa, üç avukat, müdür kravatını düzeltiyor. \"Hasta bir insansınız,\" dedi sana, tatlı tatlı. \"Yanlış hatırlıyor olabilirsiniz.\"", "A long table, three lawyers, the boss straightening his tie. \"You're not well,\" he said to you, ever so kindly. \"You may be remembering it wrong.\""],
      sec: [
        { id: "oku", ad: ["Mesajları yüksek sesle oku", "Read the messages out loud"], fx: { young: 13, h: 7, p: -2, t: 5 }, defter: ["İpek için herkesin önünde konuştun.", "You spoke up for İpek in front of everyone."], son: ["Çevirmensin; vurguyu bilirsin. Üçüncü mesajda avukatın biri kalemi bıraktı. Müdür o akşam \"kendi isteğiyle\" ayrıldı.", "You are a translator; you know where the stress falls. At the third message one of the lawyers put down his pen. The boss left that evening, \"of his own accord\"."] },
        { id: "pazarlik", ad: ["Sessizliğine fiyat sor", "Ask what your silence is worth"], fx: { young: -12, p: 8, h: -6, t: -9 }, defter: ["İpek'in adına sustun ve parasını aldın.", "You kept silent about İpek and took money for it."], kus: "who", son: ["Fiyat iyiydi. İpek kapıda bekliyordu. Zarfı gördü. Hiçbir şey söylemedi; editördü, fazlalığı atardı.", "The price was good. İpek was waiting outside and saw the envelope. She did not say a word. She is an editor; she cuts what is not needed."] },
      ],
    },
    kirik: ["\"Tanık gelmedi dediler,\" dedi İpek. \"Dosyayı kapattılar. Müdür bana kahve yolladı, üstünde not: 'Geçmiş olsun.'\"", "\"They said the witness never came,\" said İpek. \"They closed the file. The boss sent me a coffee with a note: 'Get well soon.'\""],
  },
];

/** A scene of first meeting only fits while nothing has happened between the two of you. */
const ILK = (kim) => (s) => !s.gunluk.some((g) => g.kim === kim);
/** Visits, three for each person, in this order. After them somebody still sits with you (OTURMA). */
export const SAHNELER = {
  ogretmen: {
    kin: [
      { yer: "sofra", sart: (s) => !s.kisi.kin.bilir, ad: ["Selma'nın mutfağı", "Selma's kitchen"],
        metin: ["Selma tabağını doldurdu, sonra bir daha doldurdu. \"Zayıflamışsın. Kim o? Biri mi var?\"", "Selma filled your plate, then filled it again. \"You've lost weight. Who is it? Is there somebody?\""],
        sec: [
          { id: "ye", ad: ["Hepsini ye", "Eat it all"], fx: { kin: 8, b: 2, h: 2 }, son: ["Üç tabak. Pantolonun düğmesi teslim oldu. Selma zafer kazanmış gibi baktı.", "Three plates. Your trouser button surrendered. Selma looked like a general."] },
          { id: "var", ad: ["\"Var. Adı Mortgage\"", "\"There is. Her name's Mortgage\""], fx: { kin: 6, h: 4 }, son: ["Bir saniye inandı. Sonra bulaşık bezini suratına attı.", "For one second she believed you. Then the dishcloth hit your face."] },
        ] },
      { yer: "oda-gun", ad: ["Hemşire Selma", "Nurse Selma"],
        metin: ["Selma tansiyon aletini çıkardı. Otuz yıl başkasının kolunu sıkmış, seninkini sıkarken eli titriyor.", "Selma got out the blood pressure cuff. For thirty years she squeezed other people's arms. On yours her hand shakes."],
        sec: [
          { id: "birak", ad: ["Bırak ölçsün, sus", "Let her measure, say nothing"], fx: { kin: 9, h: 2, b: 3 }, son: ["Sayıyı söylemedi, yatağını düzeltti. Selma'nın dilinde bu \"kötü\" demek.", "She did not tell you the number. She made your bed instead. In Selma's language that means bad."] },
          { id: "annem", ad: ["\"Annemin son haftasında ne yaptın?\"", "\"What did you do in Mum's last week?\""], fx: { kin: 11, h: 3 }, son: ["\"Yalan söyledim,\" dedi. \"Kiraz geliyor dedim. Şubattı.\" Aleti topladı. Kolunda izi kaldı.", "\"I lied,\" she said. \"I told her the cherries were coming. It was February.\" She packed up the cuff. It left a mark on your arm."] },
        ] },
      { yer: "oda-gece", ad: ["Selma kalıyor", "Selma stays the night"],
        metin: ["Selma koltukta uyuyacağını söyledi. Gece üçte ikiniz de ayaktasınız, aynı bahaneyle: su.", "Selma said she would sleep on the sofa. At three in the morning you are both up with the same excuse: water."],
        sec: [
          { id: "itiraf", ad: ["\"Korkuyorum,\" de", "\"I'm scared\""], fx: { kin: 12, h: 6 }, son: ["\"Ben de,\" dedi. Suyu ikinize birden doldurdu, bir bardağa.", "\"So am I,\" she said, and poured the water for both of you into one glass."] },
          { id: "cocuk", ad: ["Çocukken yaptığınız gibi buzdolabını yağmalayın", "Raid the fridge, as you did as children"], fx: { kin: 10, h: 7, p: -0.5 }, son: ["Karanlıkta soğuk dolma. Selma fısıldadı: \"Annem duyacak.\" İkiniz de sustunuz, dinlediniz.", "Cold stuffed vine leaves in the dark. \"Mum will hear,\" whispered Selma. You both stopped and listened."] },
        ] },
    ],
    friend: [
      { yer: "meyhane", ad: ["Ferit'in masası", "Ferit's table"],
        metin: ["Ferit üçüncü kadehte tarihi yeniden yazıyor: Bizans düşmemiş, taşınmış. Sıra sende.", "By the third glass Ferit is rewriting history: Byzantium did not fall, it moved house. Your turn."],
        sec: [
          { id: "yalan", ad: ["Daha büyük bir yalanla karşılık ver", "Answer with a bigger lie"], fx: { friend: 9, h: 5, p: -1, b: -1 }, son: ["Garson hesapla geldi, dinledi, oturdu. O da bir yalan söyledi: \"Müesseseden.\"", "The waiter came with the bill, listened and sat down. Then he told a lie of his own: \"On the house.\""] },
          { id: "sor", ad: ["\"Karını özlüyor musun?\" diye sor", "\"Do you miss your wife?\""], fx: { friend: 11, h: 2, p: -1 }, son: ["Ferit peçeteyi katladı. \"Horlamasını,\" dedi. \"Gece sessiz olunca uyanıyorum.\"", "Ferit folded his napkin. \"Her snoring,\" he said. \"It's the quiet that wakes me.\""] },
        ] },
      { yer: "sinif", ad: ["Eski okul", "The old school"],
        metin: ["Ferit'le okulun duvarından atladınız. Toplam yüz yirmi yaş, bir bekçi, iki yırtık pantolon.", "You and Ferit climbed the school wall. A hundred and twenty years between you, one caretaker, two torn pairs of trousers."],
        sec: [
          { id: "sira", ad: ["Arka sıraya adınızı kazıyın", "Carve your names into the back desk"], fx: { friend: 10, h: 7, b: -2 }, son: ["Otuz bir yıl ceza verdiğin suç. Ferit altına ekledi: \"Hoca da insandır, bazen.\"", "The crime you punished for thirty-one years. Underneath Ferit added: \"Teachers are human, at times.\""] },
          { id: "itiraf", ad: ["\"Müdüre seni ben şikâyet ettim, 2003'te\"", "\"It was me who reported you, in 2003\""], fx: { friend: 3, h: 4, t: 3 }, defter: ["Ferit'e yirmi yıllık bir ihbarı itiraf ettin.", "You confessed to Ferit that you had informed on him."], son: ["Ferit tebeşiri kırdı. Uzun sustu. \"Terfiyi o yüzden mi aldın?\" \"Evet.\" \"İyi de harcadın mı bari?\"", "Ferit snapped the chalk. A long silence. \"Is that how you got the promotion?\" \"Yes.\" \"Did you at least spend it well?\""] },
        ] },
      { yer: "hastane", ad: ["Bekleme salonu ikilisi", "The waiting room duo"],
        metin: ["Ferit seninle kontrole geldi. Sıra beklerken hastalara numara vermeye başladı: \"47, piyango size çıktı.\"", "Ferit came along to your check-up. While you waited he began calling numbers: \"Forty-seven, you've won the raffle.\""],
        sec: [
          { id: "katil", ad: ["Sen de katıl: \"Teselli ikramiyesi serum\"", "Join in: \"The consolation prize is a drip\""], fx: { friend: 9, h: 7 }, son: ["Bütün koridor güldü, bir kadın hariç. Sonra o da güldü, en çok o.", "The whole corridor laughed, except one woman. Then she laughed too, more than anybody."] },
          { id: "iste", ad: ["\"Sonunda yanımda ol,\" de", "\"Be there at the end\""], fx: { friend: 12, h: 5 }, bilir: "who", son: ["Ferit şakayı aradı, bulamadı. \"Geç kalmam,\" dedi. Hayatında ilk kez.", "Ferit looked for the joke and could not find one. \"I won't be late,\" he said. It would be the first time."] },
        ] },
    ],
    young: [
      { yer: "cikmaz", ad: ["Barın arkası", "Behind the bar"],
        metin: ["Deniz seni tezgâhın arkasına aldı. \"Bir kokteyl yapalım, adı sen ol.\" Raflar dolu.", "Deniz let you behind the bar. \"Let's make a cocktail and name it after you.\" The shelves are full."],
        sec: [
          { id: "aci", ad: ["Acı olsun, dumanlı olsun", "Make it bitter, make it smoky"], fx: { young: 9, h: 5, b: -1 }, son: ["Adını \"Son Ders\" koydu. İlk müşteri yudumladı, küfretti, bir tane daha istedi.", "She called it \"The Last Lesson\". The first customer took a sip, swore and ordered another."] },
          { id: "su", ad: ["Limonlu soda olsun, herkes içebilsin", "Lemon and soda, so anyone can have it"], fx: { young: 8, h: 4 }, son: ["Deniz tahtaya yazdı: \"Hocanın Sodası. Yanında bir öğüt.\" Öğütler bitti, soda duruyor.", "Deniz chalked it up: \"The Teacher's Soda. Comes with advice.\" The advice ran out. The soda is still there."] },
        ] },
      { yer: "oda-gun", ad: ["Sarma işi", "Something for the nausea"],
        metin: ["Deniz çantasından küçük bir poşet çıkardı. \"Mide bulantına iyi gelir. Anneme söyleme, ikimizi de öldürür.\"", "Deniz took a small bag out of her rucksack. \"It helps with the nausea. Don't tell Mum, she'd kill us both.\""],
        sec: [
          { id: "ic", ad: ["\"Ben 78 kuşağıyım kızım, ver şunu\"", "\"I was young in '78, my girl. Hand it over\""], fx: { young: 10, h: 8, b: 1, t: -1 }, defter: ["Yeğeninle balkonda yasak bir şey içtin.", "You smoked something illegal on the balcony with your niece."], son: ["Bulantı gitti, yerine açlık geldi. İkiniz bir kavanoz tahini parmakla bitirdiniz ve bir karıncaya isim koydunuz.", "The nausea left and hunger came instead. You finished a jar of tahini with your fingers and named an ant."] },
          { id: "yok", ad: ["\"Sen kullanıyor musun?\" diye sor", "\"Do you use it yourself?\""], fx: { young: 6, h: 2, t: 1 }, defter: ["Deniz'e vaaz vermeden kendisini sordun.", "You asked Deniz about herself, without a sermon."], son: ["\"Bazen. Uyuyamıyorum,\" dedi. Poşeti kaldırdı. Asıl konu uyku çıktı; sabaha kadar onu konuştunuz.", "\"Sometimes. I can't sleep,\" she said, and put the bag away. It turned out to be about sleep. You talked about it till morning."] },
        ] },
      { yer: "sokak", ad: ["Motosiklet", "The motorbike"],
        metin: ["Deniz motorla geldi. \"Bin arkaya. Kask var, sigorta yok.\"", "Deniz came on the bike. \"Get on. There's a helmet. There's no insurance.\""],
        sec: [
          { id: "bin", beden: 15, ad: ["Bin, \"Hızlı,\" de", "Get on and say \"Faster\""], fx: { young: 12, h: 11, b: -3 }, son: ["Sahil yolunda bağırdın; ne bağırdığını rüzgâr aldı. İnince bacakların başkasınındı.", "You shouted along the coast road; the wind took the words. When you got off your legs belonged to somebody else."] },
          { id: "ogret", ad: ["\"Sen arkaya geç, ben kullanacağım\"", "\"Move back. I'm driving\""], fx: { young: 11, h: 9, b: -2, p: -1 }, son: ["Kırk metre gittiniz. Bakkalın tentesi kurtarılamadı. Bakkal da güldü, parasını aldıktan sonra.", "You made it forty metres. The grocer's awning could not be saved. The grocer laughed too, once he had been paid."] },
        ] },
    ],
  },
  usta: {
    kin: [
      { yer: "carsi", ad: ["Kerem dükkânda", "Kerem in the shop"],
        metin: ["Kerem tezgâha eğildi. Çocukken oturmasına izin vermediğin tabure hâlâ orada.", "Kerem leaned on the counter. The stool you never let him sit on as a child is still there."],
        sec: [
          { id: "otur", ad: ["Tabureyi çek: \"Otur\"", "Pull out the stool: \"Sit\""], fx: { kin: 10, h: 3 }, son: ["Oturdu. Dizleri çenesine geldi. Otuz yıl geç, altı santim alçak; yine de oturdu.", "He sat. His knees came up to his chin. Thirty years late and far too low, but he sat."] },
          { id: "is", ad: ["Ona bir saat açtır", "Have him open up a watch"], fx: { kin: 7, h: 4 }, son: ["Yayı fırlattı, tavana yapıştı. \"Tasarım hatası,\" dedi mühendis. Hayatında ilk kez birlikte küfrettiniz.", "The spring flew out and stuck to the ceiling. \"Design flaw,\" said the engineer. For the first time in your lives you swore together."] },
        ] },
      { yer: "yol", ad: ["Otogar", "The coach station"],
        metin: ["Kerem dönüyor. Peronda on dakikanız var. Sizin aileniz için sonsuzluk.", "Kerem is going back. You have ten minutes on the platform. In your family that is an eternity."],
        sec: [
          { id: "sarıl", ad: ["Sarıl", "Hug him"], fx: { kin: 11, h: 5 }, son: ["Acemi bir sarılmaydı; kolların nereye gideceğini bilmedi. Muavin \"Kalkıyoruz,\" dedi, Kerem bırakmadı.", "It was a clumsy hug; your arms did not know where to go. \"We're leaving,\" said the attendant. Kerem did not let go."] },
          { id: "para", ad: ["Cebine para sıkıştır", "Push some money into his pocket"], fx: { kin: 6, p: -2 }, hatir: "para", son: ["\"Baba ben otuz altı yaşındayım.\" \"Yolda simit alırsın.\" Aldı. Simidin fotoğrafını yolladı.", "\"Dad, I'm thirty-six.\" \"Get yourself something on the way.\" He did, and sent you a photo of it."] },
        ] },
      { yer: "oda-gun", ad: ["Kerem'in sesi", "Kerem's voice"],
        metin: ["Kerem bir saatliğine geldi, dört saattir gitmiyor. Musluğu tamir etti. Bozuk değildi.", "Kerem came for an hour. That was four hours ago. He has mended the tap. It was not broken."],
        sec: [
          { id: "sor", ad: ["\"Ne oldu oğlum?\"", "\"What is it, son?\""], fx: { kin: 12, h: 4 }, son: ["\"Ya ben de senin gibi olursam?\" dedi, musluğa bakarak. \"Ol,\" dedin, \"ama eve erken gel.\"", "\"What if I turn out like you?\" he said to the tap. \"Do,\" you said. \"But come home early.\""] },
          { id: "boz", ad: ["Bir şey daha bozup eline ver", "Break something else and hand it to him"], fx: { kin: 10, h: 6 }, son: ["Akşama kadar dört şey tamir etti. Tost makinesi artık radyo çekiyor.", "He had mended four things by evening. The toaster now picks up the radio."] },
        ] },
    ],
    friend: [
      { yer: "carsi", ad: ["Karşı dükkân", "Across the arcade"],
        metin: ["Rıza iki tabure attı, bir de dedikodu: \"Kumaşçı Behçet boşanıyor. Karısı muhasebeciyle. Defterleri ikisi tutuyormuş.\"", "Rıza set out two stools and some gossip: \"Behçet from the fabric shop is getting divorced. His wife and the accountant. They were doing the books together.\""],
        sec: [
          { id: "dinle", ad: ["Çayı uzat, \"Ee, sonra?\" de", "Pass the tea: \"And then?\""], fx: { friend: 9, h: 5 }, son: ["Sonrası iki saat sürdü. Behçet en son kumaşların arasında uyuyormuş; pazen güzel yastıkmış.", "The rest took two hours. Behçet was last heard of sleeping among his fabrics. Flannel makes a good pillow."] },
          { id: "behcet", ad: ["Behçet'e çay götür", "Take Behçet some tea"], fx: { friend: 5, h: 3, t: 2 }, defter: ["Çarşının güldüğü adama çay götürdün.", "You took tea to the man the arcade was laughing at."], son: ["Behçet çayı aldı, bir şey demedi. Ertesi gün kapında üç metre pazen vardı.", "Behçet took the tea and said nothing. Next day there were three metres of flannel at your door."] },
        ] },
      { yer: "oda-gun", ad: ["Hamam günü", "Bath day"],
        metin: ["Rıza seni Çifte Hamam'a sürükledi. Göbek taşında iki ihtiyar, iki peştamal, sıfır gizem.", "Rıza dragged you to the baths. Two old bodies on a hot stone, two towels, no mystery left."],
        sec: [
          { id: "kese", ad: ["Keseciye teslim ol", "Surrender to the scrubber"], fx: { friend: 8, b: 4, h: 6, p: -1 }, son: ["Tellak seni ikiye katladı: \"Abi sende et kalmamış, kemiği cilalıyorum.\" Yeni doğmuş gibi çıktın, dişsiz ve pembe.", "The attendant folded you in half: \"No meat left on you, brother. I'm polishing bone.\" You came out like a newborn, toothless and pink."] },
          { id: "yara", ad: ["Ona ameliyat izini göster", "Show him your scar"], fx: { friend: 11, h: 4, p: -0.5 }, bilir: "who", son: ["Rıza kendininkini gösterdi, daha büyük. Yarıştınız. Kazanan yok, fıtık var.", "Rıza showed you his, which was bigger. You compared for a while. Nobody won. There was a hernia."] },
        ] },
      { yer: "carsi", ad: ["Kepenk", "The shutter"],
        metin: ["Kapanış saati. Kırk yıldır kepenkleri aynı anda indirirsiniz. Bu akşam Rıza seninkinin önünde bekliyor.", "Closing time. For forty years you have brought your shutters down together. Tonight Rıza is waiting in front of yours."],
        sec: [
          { id: "birlikte", ad: ["\"Benimkini sen indir\"", "\"You do mine\""], fx: { friend: 11, h: 5 }, son: ["İndirdi, eliyle iki kere vurdu; atın sağrısına vurur gibi. \"Yarın yine,\" dedi. Soru değildi, rica da değil.", "He brought it down and patted it twice, as you pat a horse. \"Tomorrow, then,\" he said. It was not a question, nor quite a request."] },
          { id: "yarim", ad: ["Yarım bırak, içeride birer tek atın", "Leave it half down and have a drink inside"], fx: { friend: 9, h: 8, b: -2, p: -0.5 }, son: ["Yirmi saat birden on ikiyi vurdu, siz ikinci tekteydiniz. Rıza saatlere kadeh kaldırdı.", "Twenty clocks struck twelve together; you were on your second. Rıza raised his glass to the clocks."] },
        ] },
    ],
    young: [
      { yer: "carsi", ad: ["Elif'in tezgâhı", "Elif's bench"],
        metin: ["Elif'in tezgâhında vidalar boylarına göre dizili. Seninkinde çay tabağında. \"Usta, bunu neden böyle yapıyoruz?\"", "On Elif's bench the screws lie sorted by size. On yours they lie in a saucer. \"Master, why do we do it this way?\""],
        sec: [
          { id: "bilmem", ad: ["\"Bilmiyorum, ustam öyle yapıyordu\"", "\"No idea. My master did\""], fx: { young: 9, h: 4 }, son: ["Elif düşündü. \"Başka türlü deneyebilir miyim?\" Denedi. Daha iyiydi. İçin acıdı, tatlı tatlı.", "Elif thought about it. \"May I try another way?\" She did. It was better. It hurt, sweetly."] },
          { id: "goster", ad: ["Kırk yılda bulduğun hileyi göster", "Show her the trick it took you forty years to find"], fx: { young: 11, b: -1, h: 3 }, son: ["Bir saç teli, bir damla yağ, bir nefes. Elif nefesini tuttu. Artık o hileyi iki kişi biliyor.", "A hair, a drop of oil, one breath. Elif held hers. Two people know the trick now."] },
        ] },
      { yer: "sokak", ad: ["İlk maaş", "First real wages"],
        metin: ["Elif'in maaşı iki yıldır aynı. Söylemedi. Ayakkabısı söylüyor.", "Elif's wages have not changed in two years. She has not mentioned it. Her shoes have."],
        sec: [
          { id: "zam", ad: ["Geriye dönük zam yap", "Give her a rise, backdated"], fx: { p: -4, young: 11, h: 5, t: 3 }, defter: ["Elif'in hakkını, sormadan verdin.", "You paid Elif what she was owed before she asked."], son: ["Elif zarfı saydı, tekrar saydı. \"Fazla usta.\" \"Geç,\" dedin. \"Fazla değil, geç.\"", "Elif counted it, and counted again. \"It's too much, master.\" \"It's late,\" you said. \"Not too much. Late.\""] },
          { id: "ayakkabi", ad: ["Bir çift bot al, \"küçük geldi\" de", "Buy boots and say they were too small for you"], fx: { p: -1, young: 7, h: 3 }, son: ["Otuz yedi numara. Senin ayağın kırk üç. Elif numaraya baktı, sana baktı, teşekkür etti.", "Size thirty-seven. You take a forty-three. Elif looked at the number, then at you, and said thank you."] },
        ] },
      { yer: "kule", ad: ["Akşam yürüyüşü", "An evening walk"],
        metin: ["Elif seni eve bırakıyor. Kolunu uzattı, sen fark etmemiş gibi yaptın, sonra tuttun.", "Elif is walking you home. She offered an arm. You pretended not to notice, then took it."],
        sec: [
          { id: "soyle", ad: ["\"İyi ustasın,\" de", "\"You're a good watchmaker\""], fx: { young: 13, h: 5 }, son: ["Elif durdu. Altı yıldır bekliyormuş. \"Biliyorum,\" dedi. Sesi hiç öyle demiyordu.", "Elif stopped. She had been waiting six years. \"I know,\" she said. Her voice said something else entirely."] },
          { id: "isim", ad: ["\"Tabelaya kendi adını yazdır\"", "\"Put your own name over the door\""], fx: { young: 12, h: 6, p: -1 }, son: ["\"Sizinkinin altına,\" dedi. \"Küçük.\" Pazarlık ettiniz; aynı boyda çıktı.", "\"Under yours,\" she said. \"Small.\" You haggled. They came out the same size."] },
        ] },
    ],
  },
  cevirmen: {
    kin: [
      { yer: "sofra", ad: ["Hayriye'nin çorbası", "Hayriye's soup"],
        metin: ["Annen sana baktı: \"Oğlum mu geldi, kızım mı, kargocu mu?\" Sonra çorbayı doğru kişiye uzattı.", "Your mother looked at you: \"Is it my child, or the parcel man?\" Then she handed the soup to the right person."],
        sec: [
          { id: "kargo", ad: ["\"Kargocuyum teyze, imza lazım\"", "\"Parcel man, madam. Sign here\""], fx: { kin: 9, h: 5 }, son: ["İmzayı attı, üstüne bahşiş verdi. \"Söyle bizimkine,\" dedi, \"arada bir uğrasın.\"", "She signed and gave you a tip. \"If you see that child of mine,\" she said, \"tell them to drop by.\""] },
          { id: "ben", ad: ["\"Benim anne\"", "\"It's me, Mum\""], fx: { kin: 8, h: 2, b: 2 }, son: ["\"Biliyorum,\" dedi, \"kontrol ediyordum.\" Kaşığı eline verdi, bitirene kadar bakıştınız.", "\"I know,\" she said. \"I was checking.\" She put the spoon in your hand and watched until you had finished."] },
        ] },
      { yer: "oda-gun", ad: ["Banyo günü", "Bath day"],
        metin: ["Anneni yıkama günü. O da, sen de çıplaklıktan utanacak yaşı geçtiniz sanıyordun.", "It is the day you bathe your mother. You thought you were both too old to be embarrassed by a naked body."],
        sec: [
          { id: "sarki", ad: ["Eski bir türkü mırıldan", "Hum an old tune"], fx: { kin: 11, h: 4, b: -2 }, son: ["Türküyü o tamamladı. Karnında eski bir yara izi: \"Seni doğururken,\" dedi. \"Kocaman kafan vardı.\"", "She finished the tune. There is an old scar on her belly: \"From having you,\" she said. \"You had an enormous head.\""] },
          { id: "bakici", ad: ["Bir bakıcı çağır", "Call in a carer"], fx: { kin: 3, p: -2, b: 2 }, son: ["Bakıcı işini iyi yaptı. Annen sana fısıldadı: \"Bu kadın bana çok dokunuyor. Bir şey mi istiyor?\"", "The carer did it well. \"That woman keeps touching me,\" your mother whispered. \"Is she after something?\""] },
        ] },
      { yer: "oda-gece", ad: ["Berrak saat", "A clear hour"],
        metin: ["Gece yarısı annen kapında, gözleri berrak: \"Babanla ilk gecemizi anlattım mı sana?\"", "Midnight. Your mother is at your door and her eyes are clear: \"Have I told you about your father and me, our first night?\""],
        sec: [
          { id: "dinle", ad: ["\"Anne… peki, anlat\"", "\"Mum… all right, go on\""], fx: { kin: 12, h: 8 }, son: ["Anlattı. Hepsini. Yatak kırılmış, kaynana duymuş. Bu bilgiyle yaşaman gereken süre kısa; bir teselli.", "She told you. All of it. The bed broke and her mother-in-law heard. You will not have to live with this knowledge for long. A comfort."] },
          { id: "baba", ad: ["\"Babamı özledin mi?\"", "\"Do you miss Dad?\""], fx: { kin: 11, h: 5 }, son: ["\"Hangi babanı?\" dedi ve göz kırptı. Şaka mıydı, bunama mıydı, itiraf mıydı; sabah hatırlamadı.", "\"Which one?\" she said, and winked. A joke, her illness or a confession? By morning she had forgotten."] },
        ] },
    ],
    friend: [
      { yer: "meyhane", sart: ILK("friend"), ad: ["Can'ın kapısı", "Can's door"],
        metin: ["Can kapıyı zincirle açtı. Aralıktan bir göz ve on dokuz yıl bakıyor.", "Can opened the door on its chain. Through the gap, one eye and nineteen years are looking at you."],
        sec: [
          { id: "plak", ad: ["Ondan çaldığın plağı uzat", "Hold out the record you stole from him"], fx: { friend: 11, h: 4 }, son: ["Zincir indi. \"Bunu ben 2007'de çalındı diye polise bildirdim,\" dedi. \"Zaman aşımına uğramadıysan otur.\"", "The chain came off. \"I reported this stolen in 2007,\" he said. \"If the statute has run out on you, sit down.\""] },
          { id: "git", ad: ["\"Beş dakika,\" de. \"Ayakta\"", "\"Five minutes. Standing\""], fx: { friend: 8, h: 2 }, son: ["Beş dakika kırk dakika sürdü, ayakta. Sonunda \"Otursana lan,\" dedi. Dizlerin ona minnettar.", "Five minutes took forty, standing up. \"Oh, sit down, for fuck's sake,\" he said at last. Your knees are grateful to him."] },
        ] },
      { yer: "sokak", ad: ["Eski mahalle", "The old streets"],
        metin: ["Can'la ilk konseri verdiğiniz yer artık telefoncu. Vitrinde yansımanız: iki yaşlı adam, bir grup olamayacak kadar yorgun.", "The place where you and Can played your first gig now sells phones. Two reflections in the window, too tired to be a band."],
        sec: [
          { id: "gir", ad: ["İçeri girip bir şarkı söyleyin", "Go in and sing a song"], fx: { friend: 11, h: 9, b: -2 }, son: ["Satıcı güvenliği aradı, sonra telefonu size tuttu: kayda alıyormuş. Kırk bir kişi beğendi, biri \"bunlar kim amk\" yazdı.", "The salesman rang security, then turned the phone round: he was filming. Forty-one likes, and one comment: \"who the fuck are these\"."] },
          { id: "say", ad: ["Kim öldü, kim kaldı, sayın", "Count who is dead and who is left"], fx: { friend: 9, h: 2 }, bilir: "who", son: ["Davulcu ölmüş, klavyeci milletvekili. \"Hangisi daha kötü?\" dedi Can. Sonra sana baktı, saymayı bıraktı.", "The drummer is dead, the keyboard player is in parliament. \"Which is worse?\" said Can. Then he looked at you and stopped counting."] },
        ] },
      { yer: "oda-gece", ad: ["Gece telefonu", "A call at night"],
        metin: ["Gece iki. Can arıyor: \"Uyuyor muydun?\" \"Ölmüyorsam uyumuyorum.\" \"İyi. Dinle.\" Gitarı duyuyorsun.", "Two in the morning. Can on the phone: \"Were you asleep?\" \"If I'm not dead I'm awake.\" \"Good. Listen.\" You hear the guitar."],
        sec: [
          { id: "soz", ad: ["Şarkıya söz yaz, telefonda", "Write the words, over the phone"], fx: { friend: 12, h: 8, b: -1 }, son: ["İkinci kıtada ikiniz de sustunuz. Nakarat kendiliğinden geldi; içinde Suna'nın adı geçmiyor.", "At the second verse you both fell silent. The chorus came by itself. Suna is not in it."] },
          { id: "uyu", ad: ["Hoparlöre al, uyu", "Put it on speaker and fall asleep"], fx: { friend: 9, b: 4, h: 6 }, son: ["Sabah telefon hâlâ açıktı. Öbür uçta horlama. Grup yeniden bir araya geldi.", "In the morning the line was still open. Snoring at the other end. The band is back together."] },
        ] },
    ],
    young: [
      { yer: "masa", ad: ["Virgül kavgası", "The comma fight"],
        metin: ["İpek bir virgül için geldi. \"Bu cümle burada nefes almalı.\" \"Alıyor.\" \"Hayır, boğuluyor.\"", "İpek came about a comma. \"This sentence has to breathe here.\" \"It does.\" \"No, it's choking.\""],
        sec: [
          { id: "ver", ad: ["Virgülü ona ver", "Let her have the comma"], fx: { young: 9, h: 3 }, son: ["Yüksek sesle okudunuz. Haklıydı. Altı yıllık gururun bir virgüle gitti; ucuz.", "You read it out loud. She was right. Six years of pride for one comma: a bargain."] },
          { id: "kavga", ad: ["Son nefesine kadar savun", "Defend it to your last breath"], fx: { young: 7, h: 6, b: -1 }, son: ["Bir saat. Sözlük fırlatıldı. Sonunda noktalı virgülde anlaştınız; kimse mutlu değil, cümle mükemmel.", "One hour. A dictionary was thrown. You settled on a semicolon. Nobody is happy and the sentence is perfect."] },
        ] },
      { yer: "sokak", ad: ["İpek'in ilk randevusu", "İpek's date"],
        metin: ["İpek uygulamadan biriyle buluşacak. \"Yarım saat sonra beni ara, sıkıldıysam 'yayınevi yanıyor' diyeceğim.\"", "İpek is meeting someone from an app. \"Ring me in half an hour. If I'm bored I'll say the office is on fire.\""],
        sec: [
          { id: "ara", ad: ["Vaktinde ara", "Ring on time"], fx: { young: 9, h: 5 }, son: ["\"Yayınevi yanıyor!\" dedi. İtfaiyeyi de aramışsın, işini ciddiye alırsın.", "\"The office is on fire!\" she said. You had called the fire brigade as well. You take your work seriously."] },
          { id: "tavsiye", ad: ["Ona kendi en kötü randevunu anlat", "Tell her about your own worst date"], fx: { young: 10, h: 7 }, son: ["1998, sinema, yanlış salon, yanlış kişi, iki saat el ele. İpek randevuya geç kaldı; anlattı, karşısındaki de geç kalmış.", "1998, a cinema, the wrong hall, the wrong person, holding hands for two hours. İpek was late for her date. So was the date."] },
        ] },
      { yer: "masa", ad: ["Devir teslim", "Handing over"],
        metin: ["İpek sözlüklerine bakıyor, bakmıyormuş gibi. Yirmi yedi cilt, kenarlarında senin otuz yıllık notların.", "İpek is looking at your dictionaries and pretending not to. Twenty-seven volumes with thirty years of your notes in the margins."],
        sec: [
          { id: "ver", ad: ["\"Al, hepsi senin\"", "\"Take them. They're yours\""], fx: { young: 13, h: 6 }, son: ["Dört sefer taşıdı. Beşincide bir notu yüksek sesle okudu: \"Bunu bilen biri kalmayacak.\" Altına yazdı: \"Kaldı.\"", "She carried them down in four trips. On the fifth she read out a note: \"Soon nobody will know this.\" Beneath it she wrote: \"Somebody does.\""] },
          { id: "sat", ad: ["Sahafa sat, parasını bölüşün", "Sell them and split the money"], fx: { p: 4, young: 3, h: -2 }, son: ["Sahaf notlar yüzünden fiyat kırdı. \"Karalanmış,\" dedi. İpek adamın gözüne uzun uzun baktı.", "The bookseller knocked down the price. \"Scribbled in,\" he said. İpek gave him a long, long look."] },
        ] },
    ],
  },
};

const H = (fx, ad, son, x) => ({ id: "haber", ad, fx, son, bilir: "who", hatir: "gercek", ...x });
/** Telling the news: offered on every visit until it is done. */
export const HABER = {
  ogretmen: {
    kin: H({ kin: 9, h: 3, t: 2 }, ["Haberi ver", "Tell her the news"], ["Selma mesleğini hatırladı: sorular, dozlar, tarihler. Sonra mutfağa gitti, suyu açtı, uzun uzun açık bıraktı.", "Selma remembered her trade: questions, doses, dates. Then she went into the kitchen, turned on the tap and left it running for a long time."], { defter: ["Selma'ya haberi kendin verdin.", "You told Selma yourself."] }),
    friend: H({ friend: 9, h: 4, t: 2 }, ["Haberi ver", "Tell him the news"], ["Ferit şaka bekledi. Gelmedi. \"Tarih kitabına yazarım seni,\" dedi. \"Dipnot olarak. Büyük puntoyla.\"", "Ferit waited for the joke. It did not come. \"I'll put you in a history book,\" he said. \"As a footnote. In large print.\""], { defter: ["Ferit'e haberi kendin verdin.", "You told Ferit yourself."] }),
    young: H({ young: 9, h: 3, t: 2 }, ["Haberi ver", "Tell her the news"], ["\"Siktir,\" dedi Deniz. Sonra \"Pardon,\" dedi. Sonra yine \"Siktir.\" En doğru kelimeyi iki kere bulmuştu.", "\"Fuck,\" said Deniz. Then \"Sorry.\" Then \"Fuck\" again. She had found the right word twice."], { defter: ["Deniz'e haberi kendin verdin.", "You told Deniz yourself."] }),
  },
  usta: {
    kin: H({ kin: 10, h: 2, t: 2 }, ["Haberi ver", "Tell him the news"], ["Telefonda konuşur gibi sustu Kerem, karşında otururken. \"Kaç gün?\" dedi. Mühendis; önce ölçü ister.", "Kerem went silent as he does on the phone, though he was sitting in front of you. \"How many days?\" An engineer. Measurements first."], { defter: ["Kerem'e haberi kendin verdin.", "You told Kerem yourself."] }),
    friend: H({ friend: 8, h: 4, t: 2 }, ["Haberi ver", "Tell him the news"], ["\"Hadi lan,\" dedi Rıza. Güldü. Durdu. Dükkânı öğlen kapattı; kırk yılda ikinci kez.", "\"Come off it,\" said Rıza, and laughed. He stopped. He shut the shop at noon, for the second time in forty years."], { defter: ["Rıza'ya haberi kendin verdin.", "You told Rıza yourself."] }),
    young: H({ young: 10, h: 3, t: 2 }, ["Haberi ver", "Tell her the news"], ["Elif elindeki saati bıraktı, dikkatle. \"Bir şey yapabilir miyiz?\" dedi. Bozulan her şey için sorduğu soruydu.", "Elif put down the watch she was holding, very carefully. \"Can anything be done?\" she said. She asks that about everything that breaks."], { defter: ["Elif'e haberi kendin verdin.", "You told Elif yourself."] }),
  },
  cevirmen: {
    kin: H({ kin: 8, h: 2, t: 2 }, ["Haberi ver", "Tell her the news"], ["Annen elini tuttu. \"Anneler önce gider,\" dedi, \"sıraya gir.\" Yarın unutacak. Belki en iyisi bu; belki en kötüsü.", "Your mother took your hand. \"Mothers go first,\" she said. \"Get in line.\" Tomorrow she will have forgotten. Maybe that is the best of it, maybe the worst."], { defter: ["Annene haberi kendin verdin.", "You told your mother yourself."] }),
    friend: H({ friend: 10, h: 3, t: 2 }, ["Haberi ver", "Tell him the news"], ["\"Bana acındırmaya mı geldin?\" dedi Can. \"Evet,\" dedin. İkiniz de beklemiyordunuz. Güldünüz.", "\"Have you come for pity?\" said Can. \"Yes,\" you said. Neither of you expected that. You laughed."], { defter: ["Can'a haberi kendin verdin.", "You told Can yourself."] }),
    young: H({ young: 9, h: 3, t: 2 }, ["Haberi ver", "Tell her the news"], ["İpek bir şey söyleyecekti, düzeltti, bir daha düzeltti. Sonunda sadece \"Teslim tarihini erteliyorum,\" dedi. \"Seninkini.\"", "İpek was about to say something, edited it, edited it again. In the end it was only: \"I'm moving the deadline. Yours.\""], { defter: ["İpek'e haberi kendin verdin.", "You told İpek yourself."] }),
  },
};

/** Making up with somebody who has stopped talking to you. */
export const BARIS = [
  { id: "baris:kapi", yer: "kapi", ad: ["{who} kapıyı açmıyor", "{who} will not open the door"],
    metin: ["Zile bastın. İçeride televizyon sustu. Biri nefesini tutuyor, kapının öbür yanında.", "You rang. Inside, the television went quiet. On the other side of the door somebody is holding their breath."],
    sec: [
      { id: "ozur", ad: ["Kapıya konuş: \"Hatalıydım\"", "Talk to the door: \"I was wrong\""], fx: { who: 12, h: 3, t: 2, b: -1 }, baris: "who", defter: ["{who:e} kapının önünde özür diledin.", "You apologised to {who} through a closed door."], son: ["Otuz saniye. Sonra kilit. \"Hatalıydın,\" dedi {who}. \"Ayakkabını çıkar.\"", "Thirty seconds. Then the lock. \"You were,\" said {who}. \"Take your shoes off.\""] },
      { id: "borek", ad: ["Kapıya börek bırak, git", "Leave pastry on the mat and go"], fx: { who: 6, p: -0.5 }, risk: { p: 0.6, iyi: { fx: { who: 6 }, baris: "who", son: ["Akşam mesaj geldi: \"Peynirli olsaydı.\" Barış budur.", "A message came that evening: \"Should have been the cheese one.\" That is what peace sounds like."] }, kotu: { fx: {}, son: ["Böreği Paşa yemiş. Paşa seni affetti.", "Paşa ate it. Paşa forgives you."] } } },
    ] },
  { id: "baris:yol", yer: "sokak", ad: ["{who} karşı kaldırımda", "{who} is across the street"],
    metin: ["{who} seni gördü, telefonuna bakmaya başladı. Telefonun ekranı kapalı.", "{who} saw you and began to study a phone. The screen is off."],
    sec: [
      { id: "gec", beden: 10, ad: ["Yolun ortasına çık, trafiği durdur", "Walk out and stop the traffic"], fx: { who: 13, h: 5, b: -2 }, baris: "who", son: ["Dört araba, bir belediye otobüsü ve bir at kornaya bastı. At basamaz; o sinirden kişnedi. {who} güldü. Bitti.", "Four cars and a bus sounded their horns, and a horse, having no horn, neighed. {who} laughed. That was that."] },
      { id: "suc", ad: ["\"Kaç günüm kaldı biliyor musun?\"", "\"Do you know how many days I've got?\""], fx: { who: 7, t: -3, h: -1 }, baris: "who", bilir: "who", defter: ["{who:i} hastalığınla susturdun.", "You used your illness to silence {who}."], son: ["{who} hemen sarıldı. Affetmemişti; korkmuştu. Farkı biliyorsun.", "{who} hugged you at once. That was not forgiveness, it was fear. You know the difference."] },
    ] },
];

/** When the stories have been told there is still sitting together. */
export const OTURMA = [
  { id: "otur:cay", yer: "oda-gun", ad: ["{who:le} çay", "Tea with {who}"],
    metin: ["Konuşacak yeni bir şey yok. {who} yine de geldi, yine de oturdu.", "There is nothing new to talk about. {who} came anyway and sat down anyway."],
    sec: [
      { id: "sus", ad: ["Birlikte susun", "Be silent together"], fx: { who: 6, h: 5 }, son: ["Çaydanlık konuştu, siz dinlediniz.", "The kettle did the talking. You listened."] },
      { id: "eski", ad: ["Eski bir hikâyeyi yanlış anlat", "Tell an old story wrong"], fx: { who: 7, h: 4 }, son: ["{who} her yanlışı düzeltti. Sen de zaten onun anlatmasını istiyordun.", "{who} corrected every mistake. That was the point: you wanted to hear it told."] },
    ] },
  { id: "otur:yuru", yer: "deniz", ad: ["{who:le} sahilde", "On the shore with {who}"],
    metin: ["Yüz metre yürüdünüz, iki bankta dinlendiniz. {who} adımını sana uydurdu, belli etmeden.", "You walked a hundred metres and rested on two benches. {who} slowed down to your pace and hoped you would not notice."],
    sec: [
      { id: "simit", ad: ["Martılara simit atın", "Feed the gulls"], fx: { who: 7, h: 5, b: -1 }, son: ["Martı parmağını da denedi. {who} martıya küfretti; aranızda en iyi küfreden o.", "A gull tried your finger too. {who} swore at it. Of the two of you, {who} swears better."] },
      { id: "kol", ad: ["Koluna gir", "Take {who}'s arm"], fx: { who: 8, h: 4 }, son: ["Uzaktan bakan ikinizden hangisinin hasta olduğunu anlamazdı. İyi bir gündü.", "From a distance nobody could have told which of you was ill. It was a good day."] },
    ] },
  { id: "otur:tv", yer: "oda-gece", ad: ["{who:le} kötü bir film", "A bad film with {who}"],
    metin: ["Televizyonda bir hastane dizisi. Hasta üçüncü bölümdür ölemiyor.", "There is a hospital drama on. The patient has been failing to die for three episodes."],
    sec: [
      { id: "yorum", ad: ["Doktorları eleştir", "Criticise the doctors"], fx: { who: 7, h: 6 }, son: ["\"Bak, serumu ters takmış.\" {who} güldü, sonra bir an sana baktı, sonra yine diziye.", "\"Look, the drip's on backwards.\" {who} laughed, looked at you for a second, and then back at the screen."] },
      { id: "uyu", ad: ["Omzunda uyuyakal", "Fall asleep on {who}'s shoulder"], fx: { who: 7, b: 4, h: 3 }, son: ["{who} üç saat kımıldamamış. Kolu uyuşmuş, söylemedi; sonradan başkasından duydun.", "{who} did not move for three hours. The arm went dead. You only heard about it later, from somebody else."] },
    ] },
];
