// The list written on the first evening: eight things to choose from in every life, three are taken, three steps each.
// fx: b body, p money (one unit is 5,000 lira), h calm, kin/friend/young, all, who; t the scale (never shown before, always written down after).
// `defter` is the line that goes into the book whenever the scale moves.
export const ISLER = [
  {
    id: "deniz",
    ad: ["Denizi gör", "See the sea"],
    ozet: ["Şehrin denizi değil. Ayağının değdiği deniz.", "Not the city's sea. The one your feet are in."],
    bitti: ["Denize girdin. Tuzu üç gün teninde kaldı, yıkamadın.", "You went into the sea. The salt stayed on your skin for three days; you did not wash it off."],
    kaldi: ["Deniz yerinde duruyor. Sen gidemedin.", "The sea is still where it was. You did not get there."],
    adimlar: [
      {
        yer: "oda-gun",
        ad: ["Rota", "The route"],
        metin: ["Haritayı masaya serdin. En son ne zaman denize girdiğini hatırlamıyorsun. Mayo da seni hatırlamıyor.", "You spread the map on the table. You cannot remember when you last swam. Your swimsuit does not remember you either."],
        sec: [
          { id: "bilet", ad: ["Gece otobüsüne bilet al", "Book the night coach"], fx: { p: -1, h: 3 }, son: ["Koltuk 14, koridor. \"Cam kenarı doldu,\" dedi. Senin acelen vardı, onun yoktu.", "Seat 14, aisle. \"No windows left,\" he said. You were in a hurry; he was not."] },
          { id: "araba", ad: ["{friend:e} \"Beni otogara bırak\" de", "Ask {friend} for a lift to the coach"], fx: { friend: 4, h: 2 }, son: ["Yol boyunca arabanın bütün arızalarını saydı. Çalışan tek şey kornaymış; sen otobüse binerken bastı, uzun uzun.", "{friend} listed everything that was wrong with the car, all the way there. Only the horn worked. It sounded as you got on, for a long time."] },
        ],
      },
      {
        yer: "yol",
        ad: ["Mola yok", "No rest stop"],
        metin: ["Gece üç, dağ yolu. Bağırsakların ilacı değil, isyanı seçti. En yakın mola kırk kilometre.", "Three in the morning on a mountain road. Your bowels have chosen revolt over medicine. The next stop is forty kilometres away."],
        sec: [
          { id: "dur", ad: ["\"Durun, yoksa hepimiz pişman oluruz\" de", "Say \"Stop, or we shall all regret it\""], fx: { h: 4, b: -1 }, son: ["Otobüs bir incir ağacının yanında durdu. Kırk kişi cama baktı. Hayatının en şeffaf anıydı; yine de rahatladın.", "The coach stopped beside a fig tree. Forty people looked out. You have never been so transparent, nor so relieved."] },
          {
            id: "sik", ad: ["Dişini sık", "Hold on"], fx: {},
            risk: {
              p: 0.45,
              iyi: { fx: { h: 6 }, son: ["Tuttun. Mola yerinde kendine bir tost ısmarladın. Zafer böyle bir şeymiş.", "You held. At the stop you bought yourself a toasted sandwich. So this is victory."] },
              kotu: { fx: { h: -5, b: -2 }, son: ["Tutamadın. Muavin bir şey demedi, poşet verdi, kolonyayı iki kere döktü. İnsanlık bazen iki damla kolonya.", "You did not hold. The attendant said nothing, brought a bag and poured cologne into your hands twice. Humanity is sometimes two splashes of cologne."] },
            },
          },
        ],
      },
      {
        yer: "deniz",
        ad: ["Su", "Water"],
        metin: ["Güneş daha doğmadı. İskele boş, su simsiyah ve sana ait.", "The sun is not up yet. The pier is empty; the water is black and all yours."],
        sec: [
          { id: "ciplak", beden: 14, ad: ["Soyun, çırılçıplak gir", "Strip and go in naked"], fx: { b: -4, h: 12 }, son: ["Soğuk her yerini tek tek saydı. Küfrettin, güldün, sırtüstü yattın. Balıkçı uzaktan alkışladı; neyi alkışladığını sormadın.", "The cold counted every part of you. You swore, laughed, floated on your back. A fisherman applauded from afar; you did not ask what."] },
          { id: "paca", ad: ["Paçaları sıva, otur", "Roll up your trousers and sit"], fx: { h: 9 }, son: ["İki saat oturdun. Dalga geldi, gitti. Kimse senden bir şey istemedi.", "You sat for two hours. Waves came and went. Nobody wanted anything from you."] },
          { id: "ara", ad: ["{kin:i} ara, sesi dinlet", "Call {kin}, let them hear it"], fx: { h: 6, kin: 8 }, son: ["Telefonu suya uzattın. İkiniz de konuşmadınız. {kin} \"Biraz daha,\" dedi.", "You held the phone out over the water. Neither of you spoke. \"A bit longer,\" said {kin}."] },
        ],
      },
    ],
  },
  {
    id: "derya",
    ad: ["Derya'yı bul", "Find Derya"],
    ozet: ["Yirmi altı yıl önce, bir yaz. Parolan hâlâ onun doğum günü.", "One summer, twenty-six years ago. Your password is still Derya's birthday."],
    bitti: ["Derya'yı buldun. Yaz bitmişti; yine de konuşacak bir akşam kalmış.", "You found Derya. The summer was over, but there was one evening of it left."],
    kaldi: ["Derya'ya yazdığın mesaj taslaklarda duruyor.", "The message to Derya is still in your drafts."],
    adimlar: [
      {
        yer: "oda-gece",
        ad: ["Yazıyor…", "Typing…"],
        metin: ["Profil fotoğrafını buldun. Saçı kırlaşmış, gülüşü aynı. İmleç yanıp sönüyor.", "You found the profile picture. The hair has gone grey, the smile has not. The cursor is blinking."],
        sec: [
          {
            id: "yaz", ad: ["\"Hâlâ küfürlü mü seviyorsun?\" yaz", "Write \"Do you still swear when you love someone?\""], fx: {},
            risk: {
              p: 0.65,
              iyi: { fx: { h: 8 }, son: ["Üç nokta belirdi, kayboldu, belirdi. \"Siktir git,\" yazdı. Sonra: \"Neredesin?\"", "Three dots appeared, vanished, appeared. \"Fuck off,\" it said. Then: \"Where are you?\""] },
              kotu: { fx: { h: -3 }, son: ["Mavi tik. Dört gün sonra tek kelime: \"Kimsin?\" Yirmi altı yıl bir soruya sığdı. Anlattın, hatırladı.", "Two blue ticks. Four days later, two words: \"Who's this?\" Twenty-six years in one question. You explained. Derya remembered."] },
            },
          },
          { id: "tanidik", ad: ["Ortak bir tanıdıktan numara iste", "Get the number from an old acquaintance"], fx: { h: 3, p: -0.5 }, son: ["Tanıdık numarayı verdi, yanında dedikodusunu da: iki evlilik, bir pansiyon, sıfır pişmanlık.", "The acquaintance gave you the number and the gossip with it: two marriages, one guest house, no regrets."] },
        ],
      },
      {
        yer: "meyhane",
        ad: ["Martı, saat dokuz", "Martı, nine o'clock"],
        metin: ["Derya geç geldi. Rakıyı sormadan söyledi. Parmağında bir yüzük izi var, yüzük yok.", "Derya came late and ordered the rakı without asking. There is the mark of a ring on one finger, and no ring."],
        sec: [
          { id: "soyle", ad: ["Haberi ilk kadehte ver", "Tell the news over the first glass"], fx: { h: 5, b: -1 }, son: ["Sustu. Kadehini kaldırdı: \"O zaman yavaş içelim.\" O gece bir kere bile acıyarak bakmadı.", "A silence. Then a raised glass: \"Let's drink slowly, then.\" Not one pitying look all night."] },
          { id: "sakla", ad: ["Bu akşam sağlam biri ol", "Be a healthy person tonight"], fx: { h: 8, b: -2, t: -2 }, defter: ["Derya'ya hastalığını söylemedin.", "You did not tell Derya you were ill."], sonra: [[4, "derya-ogrendi"]], son: ["İki yıl sonrası için plan yaptınız: pansiyonun çatısı, bir kayık. Hepsine evet dedin.", "You made plans for two years from now: the guest house roof, a rowing boat. You said yes to all of it."] },
        ],
      },
      {
        yer: "otel",
        ad: ["Oda 7", "Room 7"],
        metin: ["Otel odası: iki bardak, bir yatak, toplam yüz küsur yaş. Derya ışığın düğmesine baktı, sana baktı.", "A hotel room: two glasses, one bed, a hundred-odd years between you. Derya looked at the light switch, then at you."],
        sec: [
          { id: "acik", beden: 16, ad: ["\"Kapatma,\" de. \"Göreceksen gör.\"", "\"Leave it on. If you're going to look, look.\""], fx: { b: -4, h: 13 }, son: ["Soyunurken kemiklerin sayılıyordu; kimse saymadı. Gerisi kapının arkasında kaldı. Bir ara yatak kırıldı sandınız, dizinmiş.", "Your ribs could be counted; nobody counted. The rest stayed behind the door. At one point you both thought the bed had broken. It was your knee."] },
          { id: "yan", ad: ["Yan yana yatın, o kadar", "Just lie side by side"], fx: { h: 10, b: 2 }, son: ["Eli karnında durdu. \"Eskiden bu saatte üçüncüye geçerdik,\" dedi. Yatağı sallayan gülmenizdi.", "A hand rested on your belly. \"We'd be on the third round by now,\" said Derya. It was the laughing that shook the bed."] },
          { id: "git", ad: ["Kapıda öp, git", "Kiss at the door and leave"], fx: { h: 7, t: 1 }, defter: ["Derya'yı bir gecelik kedere ortak etmedin.", "You spared Derya a night of grief."], son: ["Uzun bir öpücüktü; rakı, sigara ve yirmi altı yıl. Merdivende dizlerin titredi, hastalıktan değil.", "It was a long kiss: rakı, tobacco and twenty-six years. Your knees shook on the stairs, and not from illness."] },
        ],
      },
    ],
  },
  {
    id: "hesap",
    ad: ["Sadri'yle hesaplaş", "Settle with Sadri"],
    ozet: ["Kooperatif dedi, paranı aldı, tabela dikti, kayboldu. Adresini biliyorsun artık.", "He said housing co-operative, took your money, put up a sign and vanished. Now you know where he lives."],
    bitti: ["Sadri'nin hesabı kapandı. Kimin lehine, o tartışılır.", "The account with Sadri is closed. In whose favour is open to debate."],
    kaldi: ["Sadri'nin haberi bile olmadı.", "Sadri never even knew."],
    adimlar: [
      {
        yer: "banka",
        ad: ["Eski dosya", "The old file"],
        metin: ["Makbuzlar sararmış, imzası taze duruyor: Sadri Kaymaz. On yedi yıl önce evinin parasıydı bu.", "The receipts have yellowed; the signature looks fresh: Sadri Kaymaz. Seventeen years ago this was the money for your home."],
        sec: [
          { id: "memur", ad: ["Nüfustaki memura zarf uzat", "Slip the registry clerk an envelope"], fx: { p: -1.5, h: 3, t: -2 }, defter: ["Bir adres için rüşvet verdin.", "You paid a bribe for an address."], son: ["Memur zarfı görmedi, adresi de sana vermedi. Adres masada kaldı, sen de okudun.", "The clerk did not see the envelope and did not give you the address. It just lay there on the desk, and you can read."] },
          { id: "ara", ad: ["Öteki mağdurları ara", "Call the others he robbed"], fx: { h: 4, b: -1, t: 1 }, defter: ["Sadri'nin öteki mağdurlarını buldun, dinledin.", "You found the others Sadri robbed, and listened."], son: ["On bir telefon. Üçü ölmüş, beşi ağladı, biri \"Bana da haber ver,\" dedi. Adres onuncudan çıktı.", "Eleven calls. Three had died, five cried, one said \"Tell me how it goes.\" The tenth knew the address."] },
        ],
      },
      {
        yer: "sokak",
        ad: ["Karşı kaldırım", "Across the street"],
        metin: ["Sadri yaşlanmış. Elinde ekmek, ayağında terlik. Cumartesi kızının düğünü varmış; bakkal söyledi.", "Sadri has grown old. A loaf under his arm, slippers on his feet. His daughter is getting married on Saturday, says the grocer."],
        sec: [
          { id: "ciz", ad: ["Arabasını boydan boya çiz", "Key his car from end to end"], fx: { h: 6, t: -3 }, defter: ["Gece vakti Sadri'nin arabasını çizdin.", "You keyed Sadri's car in the dark."], son: ["Anahtarın kaportada çıkardığı ses, on yedi yılın en güzel müziğiydi. Sonra gördün: araba komşununmuş, Sadri'ninki yandaki.", "The sound of the key on the paint was the best music in seventeen years. Then you saw it: that was the neighbour's car. Sadri's was the next one."] },
          { id: "dosya", ad: ["Dosyayı tamamla, avukata götür", "Complete the file, take it to a lawyer"], fx: { p: -1, b: -2, h: 2 }, son: ["Avukat dosyayı okudu, sonra seni. \"Dava beş yıl sürer,\" dedi. İkiniz de sustunuz.", "The lawyer read the file, then you. \"It takes five years in court.\" You both went quiet."] },
        ],
      },
      {
        yer: "sofra",
        ad: ["Düğün", "The wedding"],
        metin: ["Salon dolu, mikrofon boşta. Sadri seni gördü, tanıdı, rengi gitti.", "The hall is full and the microphone is free. Sadri saw you, knew you, and went pale."],
        sec: [
          { id: "mikrofon", ad: ["Mikrofonu al, hepsini anlat", "Take the microphone and tell it all"], fx: { h: 8, b: -3, t: -7 }, defter: ["Bir kızın düğününü babasının suçuyla yaktın.", "You burned a daughter's wedding with her father's crime."], sonra: [[2, "gelin"]], son: ["Orkestra sustu. Tarihleri, tutarları tek tek söyledin. Gelin ağladı. Sadri oturdu ve on yaş daha yaşlandı. Güzeldi. Sonra değildi.", "The band stopped. You read out dates and sums. The bride cried. Sadri sat down and aged ten years. It felt wonderful. Then it did not."] },
          {
            id: "para", ad: ["Kenara çek: \"Paramı ver, giderim\"", "Take him aside: \"My money, and I'm gone\""], fx: { b: -1 },
            risk: {
              p: 0.6,
              iyi: { fx: { p: 7, h: 6 }, son: ["Takı çuvalından saydı; elleri titriyordu. Yarısıydı. Yarısını da aldın.", "He counted it out of the wedding gifts with shaking hands. It was half. You took half."] },
              kotu: { fx: { h: -3 }, son: ["\"Ne parası?\" dedi, gözünün içine baka baka. Yeğenleri seni kapıya kadar geçirdi; ayakların yere az değdi.", "\"What money?\" he said, looking you in the eye. His nephews saw you to the door; your feet barely touched the floor."] },
            },
          },
          { id: "tak", ad: ["Geline çeyrek tak, Sadri'nin kulağına eğil", "Pin gold on the bride, lean to Sadri's ear"], fx: { p: -1.5, h: 10, t: 6 }, defter: ["Sadri'yi, hiç hak etmediği hâlde bıraktın.", "You let Sadri go, though he never earned it."], son: ["\"Ben öleceğim,\" dedin. \"Sen bununla yaşayacaksın.\" Elini öpmeye kalktı. Vermedin; o kadar da değil.", "\"I'm dying,\" you said. \"You get to live with it.\" He tried to kiss your hand. You did not let him. There are limits."] },
        ],
      },
    ],
  },
  {
    id: "kopek",
    ad: ["Paşa'ya ev bul", "Find Paşa a home"],
    ozet: ["Kapının önündeki yaşlı sokak köpeği. Onu bir tek sen besliyorsun.", "The old street dog outside your door. You are the only one who feeds him."],
    bitti: ["Paşa'nın bir kapısı var. İçeriden bekliyor artık.", "Paşa has a door. He waits on the inside of it now."],
    kaldi: ["Paşa her sabah aynı saatte kapına bakıyor.", "Paşa looks at your door every morning at the same hour."],
    adimlar: [
      {
        yer: "sokak",
        ad: ["Muayene", "The examination"],
        metin: ["Paşa'yı veterinere götürdün. İkinizi de baştan aşağı süzdü: \"Hanginiz hasta?\"", "You took Paşa to the vet, who looked you both up and down: \"Which of you is the patient?\""],
        sec: [
          { id: "hepsi", ad: ["Aşı, diş, tıraş: hepsini yaptır", "Jabs, teeth, clipping: the lot"], fx: { p: -2, h: 5, t: 2 }, defter: ["Bir sokak köpeğinin dişini yaptırdın.", "You had a street dog's teeth fixed."], son: ["Altından zayıf, şaşkın, bayağı yakışıklı bir köpek çıktı. Vitrinde kendine hırladı.", "Underneath there was a thin, astonished, rather handsome dog. He growled at himself in a shop window."] },
          { id: "kendin", ad: ["Banyosunu evde kendin yap", "Bath him yourself at home"], fx: { b: -3, h: 6 }, son: ["Banyoyu Paşa kazandı. Tavandaki lekeyi açıklamak için ömrün yetmeyebilir.", "Paşa won the bath. You may not live long enough to explain the stain on the ceiling."] },
        ],
      },
      {
        yer: "kapi",
        ad: ["Yönetici", "The building manager"],
        metin: ["Yönetici Cabbar Dede kapıda: \"Ya köpek, ya ben!\" Apartman ikinci seçeneği tartışıyor.", "Old Cabbar, who runs the building, is at the door: \"It's the dog or me!\" The residents are considering the second option."],
        sec: [
          { id: "bagir", ad: ["Ağzına ne gelirse söyle", "Tell him exactly what you think"], fx: { h: 5, b: -1, t: -1 }, defter: ["Yetmiş altı yaşında bir adama ağzını bozdun.", "You swore at a man of seventy-six."], son: ["\"Senin tüzüğünü sikeyim Cabbar,\" dedin. Üçüncü kattan alkış geldi. Paşa patisini uzattı.", "\"Fuck your bylaws, Cabbar,\" you said. Applause from the third floor. Paşa held out a paw."] },
          { id: "sor", ad: ["\"Senin köpeğinin adı neydi?\" diye sor", "Ask \"What was your dog called?\""], fx: { h: 4, t: 2 }, defter: ["Cabbar Dede'ye köpeğini sordun.", "You asked old Cabbar about his dog."], son: ["Sustu. \"Fındık,\" dedi. \"Bin dokuz yüz elli sekiz.\" Eğildi, Paşa'nın kulağını düzeltti, kimse görmedi sandı.", "He went quiet. \"Hazelnut,\" he said. \"Nineteen fifty-eight.\" He bent down and straightened Paşa's ear, thinking nobody saw."] },
        ],
      },
      {
        yer: "kapi",
        ad: ["Yeni kapı", "A new door"],
        metin: ["Paşa'nın çantası hazır: bir battaniye, bir kemik, senin eski terliğin. Kime?", "Paşa's bag is packed: a blanket, a bone, one of your old slippers. Who gets him?"],
        sec: [
          { id: "genc", sart: (s) => !s.kisi.young.kus, ad: ["{young:e} bırak", "Give him to {young}"], fx: { young: 8, h: 6, t: 2 }, defter: ["Paşa'yı {young:e} emanet ettin.", "You entrusted Paşa to {young}."], son: ["{young} \"Ben kendime bakamıyorum,\" dedi. Paşa çoktan koltuğa çıkmıştı.", "\"I can't even look after myself,\" said {young}. Paşa was already on the sofa."] },
          { id: "cabbar", ad: ["Cabbar Dede'ye bırak", "Give him to old Cabbar"], fx: { h: 8, t: 3 }, defter: ["Yalnız bir ihtiyara yaşlı bir köpek verdin.", "You gave an old dog to a lonely old man."], son: ["\"Geçici,\" dedi, tasmayı iki eliyle tutarak. Ertesi gün apartman tüzüğüne bir madde eklendi: Paşa hariç.", "\"Temporarily,\" he said, holding the lead with both hands. Next day the bylaws had a new clause: except Paşa."] },
          { id: "tut", ad: ["Verme. Sonuna kadar seninle", "Keep him. He stays to the end"], fx: { h: 9, b: 2, t: -2 }, defter: ["Paşa'yı bırakamadın; sonrasını düşünmedin.", "You could not give Paşa up, and did not think of afterwards."], son: ["Ayak ucunda yattı. Horluyor. Sonrasını düşünmedin; o da düşünmüyor, ama onun mazereti var.", "He lay down at your feet, snoring. You did not think about afterwards. Neither does he, but he has an excuse."] },
        ],
      },
    ],
  },
  {
    id: "cenaze",
    ad: ["Cenazeni ayarla", "Arrange your funeral"],
    ozet: ["Kimsenin eline bırakılmayacak kadar önemli bir gün.", "A day too important to leave to other people."],
    bitti: ["Cenazen tam istediğin gibi oldu. Helva biraz tatlıydı, uyarmıştın.", "Your funeral went exactly as planned. The halva was a little too sweet; you had warned them."],
    kaldi: ["Cenazeni belediye ayarladı. Hoparlörde başkasının adını okudular.", "The council arranged your funeral. They read out somebody else's name."],
    adimlar: [
      {
        yer: "mezarlik",
        ad: ["Manzaralı parsel", "A plot with a view"],
        metin: ["Mezarlık memuru broşür açtı: \"Bunun manzarası var. Bu da otobüse yakın.\"", "The cemetery clerk opened a brochure: \"This one has the view. This one is close to the bus.\""],
        sec: [
          { id: "manzara", ad: ["Manzaralıyı al", "Take the view"], fx: { p: -4, h: 8 }, son: ["Boş yere uzandın, denedin. Vapur sesi geliyor. Memur \"Çıkarın ayakkabıları,\" dedi, sonra kendi de güldü.", "You lay down and tried it. You can hear the ferries. \"Shoes off, please,\" said the clerk, and laughed at himself."] },
          { id: "otobus", ad: ["Otobüse yakın olanı al", "Take the one by the bus stop"], fx: { p: -2, h: 4, all: 2 }, son: ["Gelen kolay gelsin. Memur \"Pratik insansınız,\" dedi. Mezar taşına yazılacak kadar iyi bir laf.", "Easy for visitors. \"You're a practical person,\" said the clerk. Good enough for a headstone."] },
          { id: "rusvet", ad: ["\"Şu dolu görünen aslında boş, değil mi?\"", "\"That one only looks taken, doesn't it?\""], fx: { p: -2, h: 6, t: -4 }, defter: ["Başkasının mezar yerini kaptın.", "You took somebody else's grave."], sonra: [[4, "mezar-sahibi"]], son: ["Memur etrafa baktı. Aile yirmi yıldır uğramıyormuş. Zarf cebine girdi, kazık yerinden çıktı.", "The clerk looked round. The family had not been in twenty years. The envelope went in, the stake came out."] },
        ],
      },
      {
        yer: "masa",
        ad: ["İlan metni", "The notice"],
        metin: ["Gazete ilanını kendin yazıyorsun. Kelime başına para alıyorlar; hayat ilk kez bu kadar net fiyatlandı.", "You are writing your own death notice. They charge by the word; life has never been priced so clearly."],
        sec: [
          { id: "durust", ad: ["Dürüst yaz", "Be honest"], fx: { h: 7, p: -0.5 }, son: ["\"İyi biriydi, denk gelirse.\" Yedi kelime olacaktı, dört kelimeye sığdı. Üstüyle simit aldın.", "\"A good person, on occasion.\" You had paid for seven words and needed five. You bought a simit with the change."] },
          { id: "parlat", ad: ["Kendini parlat", "Polish yourself up"], fx: { h: 4, p: -1.5, t: -1 }, defter: ["Ölüm ilanında bile yalan söyledin.", "You lied even in your own death notice."], son: ["\"Hayırsever, sporcu, aile insanı.\" Okuyunca bu kişiyle tanışmak istedin.", "\"Philanthropist, athlete, devoted to family.\" Reading it, you rather wanted to meet this person."] },
        ],
      },
      {
        yer: "sofra",
        ad: ["Prova", "The rehearsal"],
        metin: ["Hepsini topladın: \"Arkamdan ne diyecekseniz şimdi deyin. Helva var.\"", "You gathered them all: \"Whatever you mean to say about me, say it now. There's halva.\""],
        sec: [
          { id: "dinle", ad: ["Sus, sonuna kadar dinle", "Keep quiet and hear it out"], fx: { all: 6, h: 8, b: -3 }, son: ["{friend} bir yalanını itiraf etti, {young} ağladı, {kin} helvayı eleştirdi. Hiç bu kadar iyi bir cenazeye gitmemiştin.", "{friend} confessed an old lie, {young} cried, {kin} criticised the halva. You had never been to a better funeral."] },
          { id: "duzelt", ad: ["Araya gir, hepsini düzelt", "Interrupt and correct everyone"], fx: { h: 6, all: 2, b: -2 }, son: ["\"Yetmiş dokuz değil, seksen birdi.\" Kendi cenazende bile haklı çıktın. Sonunda herkes sana güldü, yani her şey yolunda.", "\"Not seventy-nine, eighty-one.\" You were right even at your own funeral. In the end they all laughed at you, so everything is in order."] },
        ],
      },
    ],
  },
  {
    id: "gece",
    ad: ["Son büyük gece", "One last big night"],
    ozet: ["Hesabı düşünmeden, sabahı düşünmeden, bir gece.", "One night without thinking of the bill, or the morning."],
    bitti: ["O geceyi hâlâ anlatıyorlar. Her anlatışta bir masa daha devriliyor.", "They still talk about that night. One more table falls over with every telling."],
    kaldi: ["O büyük gece hep haftaya kaldı.", "The big night was always going to be next week."],
    adimlar: [
      {
        yer: "banka",
        ad: ["Bütçe", "The budget"],
        metin: ["Ayakkabı kutusunda \"kötü gün parası\" var. Kötü gün geldi mi, geldi.", "In a shoebox there is money for a rainy day. Has the rainy day come? It has."],
        sec: [
          { id: "kutu", ad: ["Kutuyu boşalt", "Empty the box"], fx: { h: 6, p: 2 }, son: ["Paranın arasından 1994'ten kalma bir prezervatif çıktı. İyimserlik böyle bir şeymiş.", "Among the notes was a condom from 1994. So that is what optimism looks like."] },
          { id: "sat", ad: ["Dedenin tüfeğini sat", "Sell your grandfather's old rifle"], fx: { h: 3, p: 5, kin: -3 }, son: ["Antikacı \"Çalışmıyor,\" dedi. \"Dedem de çalışmıyordu,\" dedin. Anlaştınız.", "\"It doesn't work,\" said the dealer. \"Neither did he,\" you said. You had a deal."] },
        ],
      },
      {
        yer: "meyhane",
        ad: ["Yıldız Pavyon", "The Yıldız"],
        metin: ["Yıldız Pavyon, sahne önü. Assolist Şahika Hanım masana oturdu, ayakkabılarını çıkardı: \"Öldürdü bunlar beni.\"", "The Yıldız nightclub, front row. Şahika, the star of the show, sat down at your table and took off her shoes: \"These are killing me.\""],
        sec: [
          { id: "ismarla", ad: ["\"Beni başka şey öldürüyor,\" de, şişe aç", "\"Something else is killing me.\" Open a bottle"], fx: { p: -4, h: 10, b: -3 }, son: ["Şarkıyı bıraktı, masada sana söyledi. Mikrofonsuz. Garsonlar bile durdu. Hesap geldiğinde o da durdu, sen de.", "She left the stage and sang to you at the table, without a microphone. Even the waiters stood still. So did you, when the bill came."] },
          { id: "dans", beden: 18, ad: ["Piste çık, gömleği çıkar", "Take the floor, lose the shirt"], fx: { p: -2, h: 9, b: -5, all: 1 }, son: ["Göbek attın. Göbek kalmamıştı, kemik attın. Orkestra tempoyu sana uydurdu; pist seni omuzda indirdi.", "You belly danced. There was no belly left, so you bone danced. The band slowed to your pace and the floor carried you off on its shoulders."] },
        ],
      },
      {
        yer: "sokak",
        ad: ["Sabaha karşı", "Before dawn"],
        metin: ["Saat dört. Ağzın çöl, cebin çöl. {friend} hâlâ ayakta. Güneşe iki saat var.", "Four o'clock. Your mouth is a desert and so are your pockets. {friend} is still standing. Two hours to sunrise."],
        sec: [
          { id: "iskembe", ad: ["İşkembeciye git, bol sarımsak", "Tripe soup, plenty of garlic"], fx: { p: -0.5, h: 8, friend: 7, b: 1 }, son: ["{friend} çorbaya bakıp ağlamaya başladı. \"Sarımsaktan,\" dedi. İkiniz de sarımsaktan ağladınız.", "{friend} looked at the soup and began to cry. \"It's the garlic.\" You both cried from the garlic."] },
          { id: "amhane", ad: ["Amhane'nin kapısını çal", "Ring the bell at Amhane"], fx: { p: -2, h: 8, b: -2 }, son: ["Kapıyı Nermin Hanım açtı, haline baktı, önce çay koydu. Bir saatin parasını ödedin: kırk dakikası konuşmak, beş dakikası sevişmek, gerisi uyku. İyi paraydı.", "Nermin opened, looked at you and put the kettle on first. You paid for an hour: forty minutes of talk, five of sex, the rest asleep. Money well spent."] },
          { id: "cesme", ad: ["Ampınar Çeşmesi'nde yıkan", "Wash in the Ampınar fountain"], fx: { b: -3, h: 11 }, son: ["Bekçi geldi, halinize baktı, dönüp gitti. Sonra geri gelip havlu bıraktı. Tutanakta hava soğuktu yazıyor.", "The night watchman came, looked, turned and left. Then he came back with a towel. His report says the weather was cold."] },
        ],
      },
    ],
  },
  {
    id: "kitap", hayat: ["ogretmen"],
    ad: ["Kitabını bitir", "Finish your book"],
    ozet: ["Çekmecedeki taslak: \"Sınavda Çıkmayacak Şeyler\".", "The draft in the drawer: \"Things That Will Not Be on the Exam\"."],
    bitti: ["\"Sınavda Çıkmayacak Şeyler\" basıldı. İthaf sayfasında üç isim, bir küfür var.", "\"Things That Will Not Be on the Exam\" is in print. The dedication holds three names and one swear word."],
    kaldi: ["Kitabın çekmecede. Sayfa 212'de, virgülde duruyor.", "Your book is in the drawer. It stops on page 212, at a comma."],
    adimlar: [
      {
        yer: "masa",
        ad: ["Kırmızı kalem", "The red pen"],
        metin: ["Taslağı baştan okudun. Otuz bir yıl öğrencilere \"fazlalığı at\" demişsin. İlk yüz sayfa fazlalık.", "You read the draft from the start. For thirty-one years you told your classes to cut what is not needed. The first hundred pages are not needed."],
        sec: [
          { id: "at", ad: ["Yüz sayfayı çöpe at", "Bin the hundred pages"], fx: { h: 5, b: -1 }, son: ["Çöp kutusu doldu, kitap başladı. Artık ilk cümle: \"Ben de bilmiyordum.\"", "The bin filled up and the book began. The first sentence is now: \"I did not know either.\""] },
          { id: "gece", beden: 20, ad: ["Atma, geceleri yeniden yaz", "Keep them, rewrite by night"], fx: { b: -4, h: 7 }, son: ["Üç gece. Lamba ısındı, elin titredi. Yüz sayfadan on iki iyi cümle çıktı; hesabını yaptın, değdi.", "Three nights. The lamp grew hot, your hand shook. A hundred pages gave twelve good sentences. You did the sum: worth it."] },
        ],
      },
      {
        yer: "banka",
        ad: ["Yayıncı", "The publisher"],
        metin: ["Yayıncı telefonda heyecanlı: \"Hastalığınızı kapağa yazarsak çok satar.\"", "The publisher is excited: \"If we put your illness on the cover, it will fly.\""],
        sec: [
          { id: "sat", ad: ["Yazsınlar. Kira var", "Let them. There is rent to pay"], fx: { p: 5, h: -4, t: -1 }, defter: ["Ölümünü kapak bandına sattın.", "You sold your death as a blurb."], son: ["Kırmızı bant geldi: SON KİTABI. İlk kitabın da buydu ama kimse sormadı.", "The red band arrived: THE LAST BOOK. It was also your first, but nobody asked."] },
          { id: "reddet", ad: ["\"Kapağıma ölümümü sokmayın,\" de", "\"Keep my death off my cover\""], fx: { h: 6, p: 1, t: 1 }, defter: ["Acını satmadın.", "You did not sell your pain."], son: ["Uzun bir sessizlik. \"Peki,\" dedi, \"en azından bir gülümseme?\" Onu da vermedin.", "A long silence. \"All right,\" they said. \"A smile, at least?\" They did not get that either."] },
        ],
      },
      {
        yer: "masa",
        ad: ["Son bölüm", "The last chapter"],
        metin: ["Tek bölüm kaldı: ölüm. Hakkında hep başkalarından alıntı yapmıştın.", "One chapter is left: death. Until now you only ever quoted other people on it."],
        sec: [
          { id: "kendin", ad: ["Kendin yaz, alıntısız", "Write it yourself, no quotations"], fx: { b: -3, h: 11 }, son: ["Dört sayfa. Sonuna nokta koydun, sonra noktayı sildin. Öyle bıraktın.", "Four pages. You put a full stop at the end, then took it out. You left it like that."] },
          { id: "deniz", sart: (s) => !s.kisi.young.kus, ad: ["{young:e} söyle, o yazsın", "Dictate it to {young}"], fx: { h: 7, young: 9 }, son: ["{young} bar tezgâhının arkasında yazdı, fişlerin arkasına. Bir yerde kalemi bıraktı: \"Bunu ben mi yazıyorum, siktir ya.\" Yazdı.", "{young} wrote it behind the bar, on the backs of receipts. At one point the pen stopped: \"I'm supposed to write that? Fuck.\" The pen went on."] },
        ],
      },
    ],
  },
  {
    id: "kemal", hayat: ["ogretmen"],
    ad: ["Kemal'den özür dile", "Apologise to Kemal"],
    ozet: ["1999, sınıfın ortasında bir tokat. O çocuk okulu bıraktı. Bugün kırk üç yaşında.", "1999, a slap in front of the whole class. The boy left school. He is forty-three today."],
    bitti: ["Kemal'e yirmi yedi yıl geç kaldın. Yine de geldin.", "You were twenty-seven years late for Kemal. You still came."],
    kaldi: ["Kemal o tokadı hâlâ hatırlıyor. Senin de hatırladığını bilmiyor.", "Kemal still remembers that slap. He does not know that you do too."],
    adimlar: [
      {
        yer: "sinif",
        ad: ["Sınıf defteri", "The class register"],
        metin: ["Arşivde eski yoklama defteri: 9-B, 214, Kemal. Yanında senin el yazın: \"Kaydı silindi.\"", "In the archive, the old register: 9-B, number 214, Kemal. Beside it, in your hand: \"Removed.\""],
        sec: [
          { id: "sayfa", ad: ["Sayfayı kopar, yanına al", "Tear out the page and take it"], fx: { h: 2, t: -1 }, defter: ["Arşivden bir sayfa kopardın.", "You tore a page out of the archive."], son: ["Memur gördü, görmedi. Kâğıt cebinde, taş gibi.", "The clerk saw it and did not see it. The paper sits in your pocket like a stone."] },
          { id: "ferit", sart: (s) => !s.kisi.friend.kus, ad: ["{friend:e} sor, o da oradaydı", "Ask {friend}, who was there too"], fx: { friend: 5, h: -2 }, son: ["\"Hepimiz gördük,\" dedi {friend}. \"Hiçbirimiz bir şey demedik.\" Adres onda varmış; o da hiç gidememiş.", "\"We all saw it,\" said {friend}. \"None of us said a word.\" {friend} had the address all along and had never managed to go."] },
        ],
      },
      {
        yer: "carsi",
        ad: ["Oto yıkama", "The car wash"],
        metin: ["Kemal bir oto yıkamanın sahibi. Seni tanıdı. Hortumu kapatmadı.", "Kemal owns a car wash. He recognised you. He did not turn off the hose."],
        sec: [
          { id: "duz", ad: ["\"Sana vurdum. Haksızdım.\"", "\"I hit you. I was wrong.\""], fx: { h: 4, b: -1, t: 5 }, defter: ["Kemal'e, mazeretsiz, \"haksızdım\" dedin.", "You told Kemal \"I was wrong\", with no excuse."], son: ["Hortum yere düştü, su ayakkabına doldu. \"Yirmi yedi yıldır buna cevap hazırlıyorum,\" dedi. \"Şimdi aklıma gelmiyor.\"", "The hose fell; water filled your shoes. \"I've had an answer ready for twenty-seven years,\" he said. \"I can't think of it now.\""] },
          { id: "devir", ad: ["\"O devirde öyleydi,\" diye başla", "Begin with \"Those were different times\""], fx: { h: 1, t: -3 }, defter: ["Tokadın suçunu devrin üstüne attın.", "You blamed the times for the slap."], son: ["\"O devirde ben on altıydım,\" dedi. Hortumu sana tuttu. Hak ettin; ıslak ıslak düşündün.", "\"In those times I was sixteen,\" he said, and turned the hose on you. You had it coming, and thought about it, dripping."] },
        ],
      },
      {
        yer: "sinif",
        ad: ["Diploma", "The diploma"],
        metin: ["Kemal açık liseye yazılmış, edebiyattan kalıyor. \"Bir tek o ders,\" dedi, bakmadan.", "Kemal has signed up for evening school and keeps failing literature. \"Just that one subject,\" he said, without looking at you."],
        sec: [
          { id: "calistir", ad: ["Her akşam çalıştır", "Tutor him every evening"], fx: { b: -5, h: 10, t: 5 }, defter: ["Kemal'e yarım bıraktığın dersi verdin.", "You gave Kemal the lesson you owed him."], son: ["Yetmiş bir aldı. Kâğıdı bagaja, yıkanmış arabanın içine koydu. \"Hocam,\" dedi. Yirmi yedi yıl sonra ilk kez.", "He got seventy-one. He laid the paper in the boot of a freshly washed car. \"Sir,\" he said. The first time in twenty-seven years."] },
          { id: "torpil", ad: ["Sınavdaki arkadaşını ara", "Call a friend on the exam board"], fx: { h: 5, t: -3 }, defter: ["Kemal'in notunu telefonla hallettin.", "You fixed Kemal's mark with a phone call."], son: ["Doksan sekiz aldı. Kâğıda uzun uzun baktı. \"Bu ben değilim,\" dedi. Haklıydı.", "He got ninety-eight. He looked at the paper for a long time. \"This isn't me,\" he said. He was right."] },
        ],
      },
    ],
  },
  {
    id: "kule", hayat: ["usta"],
    ad: ["Kule saatini çalıştır", "Get the tower clock going"],
    ozet: ["Meydandaki saat on beş yıldır dördü on geçiyor. Günde iki kere doğru, sana yetmiyor.", "The clock on the square has shown ten past four for fifteen years. Right twice a day is not enough for you."],
    bitti: ["Kule saati çalışıyor. Geç kalanlar artık seni suçluyor.", "The tower clock is running. People who are late now blame you."],
    kaldi: ["Meydanda saat hâlâ dördü on geçiyor.", "On the square it is still ten past four."],
    adimlar: [
      {
        yer: "banka",
        ad: ["İzin", "The permit"],
        metin: ["Belediye: \"Başvurunuz doksan iş gününde cevaplanır.\" Takvime baktın, güldün.", "The council: \"Applications are answered within ninety working days.\" You looked at the calendar and laughed."],
        sec: [
          { id: "kilit", ad: ["Kilidi kendin aç. Ustasın", "Pick the lock. It is your trade"], fx: { h: 6, b: -1, t: -1 }, defter: ["Belediyenin kulesine kaçak girdin.", "You broke into the council's tower."], son: ["Kilit dört saniye dayandı. Kapının arkasında on beş yılın tozu ve bir güvercin. Güvercin itiraz etti.", "The lock lasted four seconds. Behind the door: fifteen years of dust and a pigeon. The pigeon objected."] },
          { id: "masa", ad: ["Müdürün odasına otur, kalkma", "Sit in the director's office and stay"], fx: { b: -3, h: 3, p: -0.5 }, son: ["Üç saat oturdun. Dördüncüde başın öne düştü. Müdür \"Burada ölmeyin,\" diye bağırdı ve imzaladı.", "You sat for three hours. In the fourth your head dropped. \"Not in here!\" shouted the director, and signed."] },
        ],
      },
      {
        yer: "kule",
        ad: ["Yüz on iki basamak", "A hundred and twelve steps"],
        metin: ["Çark çatlamış. Yukarı çıkmak lazım, parçayı da çıkarmak lazım, seni de.", "A wheel has cracked. Somebody has to go up, and the part has to go up, and so do you."],
        sec: [
          { id: "kendin", beden: 22, ad: ["Kendin çık", "Climb it yourself"], fx: { b: -6, h: 9 }, son: ["Her sahanlıkta bir yaş atladın. Tepede çarkla göz göze geldin: ikiniz de yorgun, ikiniz de dönüyorsunuz.", "You aged a year on every landing. At the top you and the wheel looked at each other: both tired, both still turning."] },
          { id: "elif", sart: (s) => !s.kisi.young.kus, ad: ["{young} çıksın, sen aşağıdan bağır", "Let {young} climb; you shout from below"], fx: { young: 8, h: 4, b: -1 }, son: ["Bağırdığın hiçbir şeyi dinlemedi, hepsini doğru yaptı. Sesin kısıldı, gururun yerinde.", "{young} listened to none of your shouting and did it all right. You lost your voice and kept your pride."] },
          { id: "hamal", ad: ["Meydandaki hamallara kendini taşıt", "Have the porters on the square carry you up"], fx: { p: -1.5, h: 6, b: -2 }, son: ["Sandalyeye bağladılar, dört kişi, yüz on iki basamak. Dördüncü sahanlıkta biri sordu: \"Dönüşte de mi biz?\" \"Evet,\" dedin. \"Dönüş hep sizde.\"", "They tied you to a chair, four men, a hundred and twelve steps. On the fourth landing one asked: \"Are we doing the way down as well?\" \"Yes,\" you said. \"The way down is always yours.\""] },
        ],
      },
      {
        yer: "kule",
        ad: ["İlk vuruş", "The first stroke"],
        metin: ["Meydan dolu. Kolu çekince on beş yıl sonra ilk kez çalacak.", "The square is full. Pull the lever and it will strike for the first time in fifteen years."],
        sec: [
          { id: "elif", sart: (s) => !s.kisi.young.kus, ad: ["Kolu {young:e} çektir", "Let {young} pull it"], fx: { young: 9, h: 8, t: 2 }, defter: ["Kulenin ilk vuruşunu çırağına verdin.", "You gave the first stroke to your apprentice."], son: ["Saat vurdu. {young} kulaklarını kapattı, sonra vazgeçti, dinledi. Meydanda biri küfretti: \"Lan geç kaldım!\"", "It struck. {young} covered both ears, then stopped and listened. Somebody on the square swore: \"Shit, I'm late!\""] },
          { id: "sen", ad: ["Kendin çek", "Pull it yourself"], fx: { h: 11, b: -2 }, son: ["Ses göğsünden geçti. Kırk yıl küçük saatlere eğilmişsin; bu seferki sana eğildi.", "The sound went through your chest. For forty years you bent over small clocks. This one bent over you."] },
        ],
      },
    ],
  },
  {
    id: "emanet", hayat: ["usta"],
    ad: ["Emanetleri dağıt", "Return what was left with you"],
    ozet: ["Tamir edilip hiç alınmayan yirmi üç saat. Hepsi çekmecede, hepsi çalışıyor.", "Twenty-three watches, repaired and never collected. All in a drawer, all running."],
    bitti: ["Çekmece boş. Yirmi üç bilekte senin elin var.", "The drawer is empty. Your hand is on twenty-three wrists."],
    kaldi: ["Çekmecedeki saatler sırayla durdu. Kimse duymadı.", "The watches in the drawer stopped, one after the other. Nobody heard."],
    adimlar: [
      {
        yer: "carsi",
        ad: ["Çekmece", "The drawer"],
        metin: ["Yirmi üç etiket, yirmi üç isim. Bazısının sahibi ölmüş, bazısı borcundan kaçmış.", "Twenty-three tags, twenty-three names. Some of the owners have died, some were hiding from the bill."],
        sec: [
          { id: "dagit", ad: ["Ücretsiz dağıt", "Return them free of charge"], fx: { h: 6, b: -2, t: 3 }, defter: ["Yirmi üç saatin borcunu sildin.", "You wrote off the bill on twenty-three watches."], son: ["Bir adam kapıda saati kulağına dayadı. \"Babamın,\" dedi. \"Ben sattı sanıyordum.\"", "A man at the door held his watch to his ear. \"My father's,\" he said. \"I thought he'd sold it.\""] },
          { id: "tahsil", ad: ["Tahsilat yap, faiziyle", "Collect, with interest"], fx: { p: 6, b: -2, h: -1, t: -2 }, defter: ["Eski müşterilerin borcunu faiziyle topladın.", "You collected old debts with interest."], son: ["On dördü ödedi. Biri \"Usta, ölmek üzeresin, ne yapacaksın parayı?\" dedi. Aldın yine de.", "Fourteen paid. One said: \"You're dying, what do you want with money?\" You took it all the same."] },
        ],
      },
      {
        yer: "kapi",
        ad: ["Dul", "The widow"],
        metin: ["Pakize Hanım kocasının saatini bekliyor. Kapağın içinde bir yazı var: \"N.'ye, bizim perşembelerimize.\" Pakize'nin N'si yok.", "Pakize is waiting for her late husband's watch. Inside the lid it says: \"To N., for our Thursdays.\" There is no N in Pakize."],
        sec: [
          { id: "sil", ad: ["Yazıyı sil, öyle ver", "Polish it out, then hand it over"], fx: { h: 3, t: 1 }, defter: ["Bir dulun hatırasını korumak için bir yazıyı sildin.", "You erased an engraving to protect a widow's memory."], son: ["Kapağı açtı, baktı, kapattı. \"Sildin mi?\" dedi. \"Perşembeleri briç oynardı. Bir de Nermin vardı. Sağ ol yine de.\"", "She opened the lid, looked, shut it. \"You polished it out?\" she said. \"On Thursdays he played bridge. And there was Nermin. Thank you anyway.\""] },
          { id: "ver", ad: ["Olduğu gibi ver", "Hand it over as it is"], fx: { h: -2, t: 1 }, defter: ["Pakize Hanım'a gerçeği verdin.", "You gave Pakize the truth."], son: ["Okudu, güldü, saati koluna taktı. \"Kırk yıl perşembeleri rahat ettim ben,\" dedi. \"Kim kime çalışmış belli değil.\"", "She read it, laughed and strapped it on. \"Forty years I had my Thursdays to myself,\" she said. \"Hard to say who was working for whom.\""] },
          { id: "tut", ad: ["\"Kayboldu,\" de. Altın sonuçta", "Say it is lost. It is gold, after all"], fx: { p: 5, h: -4, t: -6 }, defter: ["Ölmüş bir adamın altın saatini çaldın.", "You stole a dead man's gold watch."], sonra: [[3, "pakize"]], son: ["\"Olsun,\" dedi, \"canın sağ olsun.\" En ağırı buydu.", "\"Never mind,\" she said, \"your health is what matters.\" That was the heavy part."] },
        ],
      },
      {
        yer: "carsi",
        ad: ["Yirmi üçüncü", "Number twenty-three"],
        metin: ["Son saatin etiketinde babanın adı var. Tamir etmişsin, vermemişsin: o hafta küsmüştünüz.", "The last tag has your father's name on it. You repaired it and never gave it back: you were not speaking that week."],
        sec: [
          { id: "mezar", ad: ["Mezarına götür", "Take it to his grave"], fx: { b: -3, h: 10 }, son: ["Taşın üstüne koydun, kurdun. Kırk saat çalışır. Kırk saat orada iki kişi olacak.", "You laid it on the stone and wound it. It runs for forty hours. For forty hours there will be two of you there."] },
          { id: "kerem", sart: (s) => !s.kisi.kin.kus, ad: ["{kin:e} ver", "Give it to {kin}"], fx: { kin: 10, h: 7 }, son: ["{kin} telefonunu cebine koydu, saati taktı. \"Kaç dakika geri?\" dedi. \"Bizim ailede hep biraz geri,\" dedin.", "{kin} put the phone away and strapped it on. \"How many minutes slow?\" \"In this family,\" you said, \"always a few.\""] },
        ],
      },
    ],
  },
  {
    id: "ceviri", hayat: ["cevirmen"],
    ad: ["Çeviriyi teslim et", "Deliver the translation"],
    ozet: ["Dokuz yüz sayfa. Altı yıldır \"bitti sayılır\".", "Nine hundred pages. It has been \"nearly done\" for six years."],
    bitti: ["Çeviri raflarda. Yazarın adı büyük, seninki küçük; ama her kelime senin.", "The translation is on the shelves. The author's name is large and yours is small, but every word is yours."],
    kaldi: ["Çeviri 843. sayfada kaldı. Kahraman hâlâ kapıda bekliyor.", "The translation stops on page 843. The hero is still waiting at the door."],
    adimlar: [
      {
        yer: "masa",
        ad: ["Tek kelime", "One word"],
        metin: ["Altı yıldır bir kelimede takılısın. Yazar ölmüş, sözlük susuyor, sen inatçısın.", "You have been stuck on one word for six years. The author is dead, the dictionary is silent and you are stubborn."],
        sec: [
          { id: "anne", sart: (s) => !s.kisi.kin.kus, ad: ["{kin:e} sor", "Ask {kin}"], fx: { kin: 6, h: 6 }, son: ["\"Ha, o mu,\" dedi {kin}. \"Kıyamamak.\" Çorbasını karıştırdı. Altı yıl, bir kaşık.", "\"Oh, that,\" said {kin}. \"It's when you haven't the heart.\" And went on stirring the soup. Six years, one spoon."] },
          { id: "atla", ad: ["Boş bırak, ilerle", "Leave a gap and move on"], fx: { h: 1, b: -1 }, son: ["Yerine üç nokta koydun. Bir günde kırk sayfa. Üç nokta arkandan bakıyor.", "You put three dots there. Forty pages in a day. The dots are watching you go."] },
        ],
      },
      {
        yer: "masa",
        ad: ["Müstehcen bölüm", "The indecent chapter"],
        metin: ["On ikinci bölüm baştan sona yatak. Yayınevi \"biraz yumuşatın,\" diyor. Yazar hiç yumuşak değil.", "Chapter twelve takes place entirely in bed. \"Tone it down a little,\" says the publisher. There is nothing toned down about the author."],
        sec: [
          { id: "aynen", ad: ["Olduğu gibi çevir", "Translate it as it stands"], fx: { h: 7, b: -2, young: 3 }, son: ["On yedi sayfa, dokuz ayrı fiil, kızaran bir musahhih. {young} not düşmüş: \"Sayfa 9'da yatağın kaç ayağı var?\"", "Seventeen pages, nine different verbs, one blushing proofreader. A note from {young}: \"How many legs does the bed have on page 9?\""] },
          { id: "yumusat", ad: ["Perdeyi çektir", "Draw the curtains"], fx: { p: 3, h: -3, t: -2 }, defter: ["Ölü bir yazarın cümlesini kırptın.", "You trimmed a dead author's sentences."], son: ["\"Seviştiler\" yerine \"konuştular\" yazdın. Kitabın en uzun konuşması oldu; kimse bir şey demedi.", "You wrote \"they talked\" for what they did. It became the longest conversation in the book. Nobody said a word."] },
        ],
      },
      {
        yer: "oda-gece",
        ad: ["Son cümle", "The last sentence"],
        metin: ["Son cümle beş kelime. Altı yıldır hazır, yazmaya korkuyordun; bitince ne yapacaksın?", "The last sentence is five words long. It has been ready for six years. You were afraid to type it: what comes after?"],
        sec: [
          { id: "yaz", ad: ["Yaz, gönder", "Type it and send"], fx: { p: 4, h: 11, b: -2 }, son: ["Gönder'e bastın. Pencereyi açtın. Dışarıda hayat başkasının cümlesi gibi değildi; ilk kez.", "You pressed send and opened the window. For once life out there did not sound like somebody else's sentence."] },
          { id: "imza", ad: ["Altına bir dipnot ekle: kendi cümlen", "Add a footnote: a sentence of your own"], fx: { h: 9, young: 5, p: 3 }, son: ["Çevirenin notu: \"Ben de beklerdim.\" {young} gördü, silmedi, sayfayı kilitledi.", "Translator's note: \"I would have waited too.\" {young} saw it, did not delete it, and locked the page."] },
        ],
      },
    ],
  },
  {
    id: "itiraf", hayat: ["cevirmen"],
    ad: ["{friend:e} o geceyi anlat", "Tell {friend} about that night"],
    ozet: ["On dokuz yıl önce, onun nişanlısı Suna'yla. {friend} grubun müzik yüzünden dağıldığını sanıyor.", "Nineteen years ago, with Suna, who was engaged to {friend}. {friend} thinks the band broke up over music."],
    bitti: ["{friend} artık biliyor. Affetti mi, o ayrı şarkı.", "{friend} knows now. Forgiven? That is another song."],
    kaldi: ["{friend} hâlâ grubun neden dağıldığını merak ediyor.", "{friend} still wonders why the band broke up."],
    adimlar: [
      {
        yer: "oda-gece",
        ad: ["Kaset", "The tape"],
        metin: ["Eski konser kaydını buldun. Üçüncü şarkıda Suna sahne arkasından gülüyor. {friend} solo atıyor, hiçbir şeyden haberi yok.", "You found the old concert tape. In the third song Suna laughs backstage. {friend} is playing the solo, knowing nothing."],
        sec: [
          { id: "gonder", sart: (s) => !s.gunluk.some((g) => g.kim === "friend"), ad: ["Kaydı ona gönder", "Send it over"], fx: { friend: 6, h: 3 }, son: ["Cevap gece ikide geldi: \"Bas gitar akortsuzmuş.\" Bas gitarı sen çalıyordun. On dokuz yıl sonra ilk cümle.", "The answer came at two in the morning: \"The bass was out of tune.\" You played the bass. The first sentence in nineteen years."] },
          { id: "dinlet", sart: (s) => s.gunluk.some((g) => g.kim === "friend"), ad: ["Kaydı ona dinlet", "Play it to him"], fx: { friend: 6, h: 3 }, son: ["Sonuna kadar dinledi. \"Bas gitar akortsuzmuş,\" dedi. Bas gitarı sen çalıyordun. On dokuz yıldır bunu söylemeyi bekliyormuş.", "He listened to the end. \"The bass was out of tune,\" he said. You played the bass. He had been waiting nineteen years to say so."] },
          { id: "suna", ad: ["Önce Suna'yı ara", "Call Suna first"], fx: { h: 2, t: 1 }, defter: ["Sırrı açmadan önce Suna'ya sordun.", "You asked Suna before opening the secret."], son: ["\"Söyle artık,\" dedi Suna. \"Ben ona o yıl söylemiştim. Senin söylemeni bekliyor.\" Telefon elinde ağırlaştı.", "\"Go on, tell it,\" said Suna. \"I told him that same year. He's been waiting for you to.\" The phone grew heavy in your hand."] },
        ],
      },
      {
        yer: "meyhane",
        ad: ["Karşı sandalye", "The chair opposite"],
        metin: ["{friend} karşında. Saçı kır, bakışı aynı. \"Ee,\" dedi, \"ölüyormuşsun. Her zamanki gibi geç kaldın.\"", "{friend} sits opposite. The hair is grey, the stare is not. \"So,\" he said, \"I hear you're dying. Late, as usual.\""],
        sec: [
          { id: "soyle", ad: ["\"Suna'yla yattım. Bir kere. Sen provadaydın.\"", "\"I slept with Suna. Once. You were at rehearsal.\""], fx: { h: 3, t: 5, friend: -6 }, defter: ["{friend:e} on dokuz yıllık yalanı söyledin.", "You owned up to {friend} about a lie nineteen years old."], son: ["{friend} kadehi sana attı, ıskaladı. İkincisini atmadı, içti. \"Lan,\" dedi, \"ben o provaya geç kalmıştım. Kapıdan döndüm.\"", "{friend} threw the glass at you and missed. The second one he drank. \"I was late for that rehearsal,\" he said. \"I turned back at your door.\""] },
          { id: "yarim", ad: ["\"Müzik yüzünden değildi,\" de, orada bırak", "\"It wasn't the music.\" Leave it there"], fx: { h: 2, t: -1, friend: 3 }, defter: ["İtirafı yarıda kestin.", "You stopped halfway through a confession."], son: ["Uzun uzun baktı. \"Biliyorum,\" dedi. Neyi bildiğini sormadın. Korkaklık bazen iki kişiliktir.", "He looked at you for a long time. \"I know,\" he said. You did not ask what. Cowardice sometimes takes two."] },
        ],
      },
      {
        yer: "meyhane",
        ad: ["Bis", "Encore"],
        metin: ["{friend} bir hafta sonra gitarla geldi. \"Affetmedim,\" dedi. \"Ama şarkıyı bitirelim.\"", "A week later {friend} turned up with a guitar. \"I haven't forgiven you,\" he said. \"But let's finish the song.\""],
        sec: [
          { id: "cal", ad: ["Bas gitarı kılıfından çıkar", "Take the bass out of its case"], fx: { friend: 12, h: 10, b: -3 }, son: ["Parmakların tutmadı, akort yine kaçtı. Meyhane eşlik etti. Son notayı ikiniz de uzattınız, bırakan kaybeder diye.", "Your fingers would not grip and you went out of tune again. The whole tavern sang. You both held the last note, as if the first to let go would lose."] },
          { id: "dinle", ad: ["Çalama; o çalsın, sen dinle", "You can't play. Listen to him"], fx: { friend: 8, h: 9 }, son: ["Senin partini ıslıkla doldurdu. On dokuz yıldır ıslıkla dolduruyormuş.", "He whistled your part. He had been whistling it for nineteen years."] },
        ],
      },
    ],
  },
];
