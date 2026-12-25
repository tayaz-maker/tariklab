// The day that belongs to you, when it goes neither to the list nor to a person: rest, work, or the night.
export const DINLENME = [
  { id: "dinlen:uyku", yer: "oda-gun", ad: ["Hiçbir şey günü", "A day of nothing"],
    metin: ["Bugün kimse yok, iş yok. Yorgan ağır, perde yarım, dışarıda bir satıcı domatesi övüyor.", "Nobody today, and nothing to do. The quilt is heavy, the curtain half drawn, and outside a man is praising his tomatoes."],
    sec: [
      { id: "uyu", ad: ["Uyu, utanmadan", "Sleep, without shame"], fx: { b: 9, h: 2 }, son: ["On dört saat. Uyandığında yastık izi yüzünde bir ülke haritası gibiydi. Vatandaşı oldun.", "Fourteen hours. When you woke, the pillow had printed the map of a country on your face. You took citizenship."] },
      { id: "kontrol", ad: ["Kontrole git, ilacı ayarlat", "Go for a check-up and have the medicine adjusted"], fx: { p: -1, b: 11, h: -2 }, son: ["Hemşire damarını üçüncüde buldu. Hekim bir sayıya sevindi; sen de onun sevinmesine.", "The nurse found a vein at the third try. The doctor was pleased with one of the numbers. You were pleased that the doctor was pleased."] },
    ] },
  { id: "dinlen:hamam", yer: "oda-gun", ad: ["Sıcak su", "Hot water"],
    metin: ["Kemiklerin gürültü yapıyor. Su ısındı.", "Your bones are making a noise. The water is hot."],
    sec: [
      { id: "kuvet", ad: ["Küvette bir roman bitir", "Finish a novel in the bath"], fx: { b: 8, h: 5 }, son: ["Son sayfada su soğumuştu, parmakların kuru üzümdü, katil uşaktı.", "By the last page the water was cold, your fingers were raisins and it was the butler."] },
      { id: "masaj", ad: ["Masöre git", "Go for a massage"], fx: { p: -1.5, b: 10, h: 4 }, son: ["Masör sırtına bastı, bir ses çıktı, ikiniz de durdunuz. \"O bendim,\" dedi masör. Midesiymiş.", "The masseur pressed on your back and there was a noise. You both froze. \"That was me,\" he said. His stomach."] },
    ] },
  { id: "dinlen:balkon", yer: "deniz", ad: ["Güneş", "The sun"],
    metin: ["Hava açtı. Balkonda bir sandalye, senin şeklini almış.", "The weather has cleared. There is a chair on the balcony that has taken on your shape."],
    sec: [
      { id: "otur", ad: ["Otur, güneş gelsin", "Sit and let it come"], fx: { b: 8, h: 4 }, son: ["Güneş önce dizini buldu, sonra karnını, sonra adını unuttuğun bir yerini.", "The sun found your knee first, then your belly, then some part whose name you had forgotten."] },
      { id: "corba", ad: ["Kendine adam gibi yemek pişir", "Cook yourself a proper meal"], fx: { p: -0.5, b: 9, h: 3 }, son: ["Yarısını yaktın, yarısı güzeldi. Bir hayat için de iyi oran.", "You burned half and the other half was good. Not a bad ratio, for a life."] },
    ] },
];

export const CALISMA = [
  { id: "calis:o1", hayat: ["ogretmen"], yer: "sinif", ad: ["Ders günü", "A day at school"],
    metin: ["Otuz iki sınav kâğıdı, bir termos çay, kırmızı kalem.", "Thirty-two exam papers, a flask of tea, a red pen."],
    sec: [
      { id: "ders", ad: ["Dersini anlat, kâğıtları oku", "Teach, then mark the papers"], fx: { p: 5, b: -3, h: 1 }, son: ["Bir kâğıtta soru boş, altında: \"Bilmiyorum ama iyi misiniz?\" Tam puan verdin.", "On one paper the answer was blank. Beneath it: \"I don't know, but are you all right?\" You gave it full marks."] },
      { id: "ozel", ad: ["Zengin çocuğuna özel ders, nakit", "Private lessons for a rich kid, cash"], fx: { p: 9, b: -4, h: -3 }, son: ["Çocuk iki saat telefonuna baktı, sen de saate. İkiniz de para kazandınız sayılır.", "The boy looked at his phone for two hours; you looked at the clock. In a way you both got paid."] },
      { id: "sizdir", ad: ["Deneme sorularını dershaneye sat", "Sell the mock exam to a crammer"], fx: { p: 13, b: -2, h: -4, t: -5 }, defter: ["Sınav sorularını sattın.", "You sold exam questions."], son: ["Dershane sahibi elini sıktı. Kendi elini cebine zor soktun.", "The owner shook your hand. You had trouble putting it back in your pocket."] },
    ] },
  { id: "calis:u1", hayat: ["usta"], yer: "carsi", ad: ["Tezgâh günü", "A day at the bench"],
    metin: ["Altı saat tamir bekliyor. Beşi pil, biri kalp ağrısı.", "Six watches are waiting. Five need batteries. The sixth is a matter of the heart."],
    sec: [
      { id: "tamir", ad: ["Hepsini doğru dürüst tamir et", "Repair them all, properly"], fx: { p: 5, b: -3, h: 2 }, son: ["Altıncının sahibi saati kulağına dayadı, gözünü yumdu. Bahşişi unuttu, sen de.", "The owner of the sixth held it to her ear and closed her eyes. She forgot the tip. So did you."] },
      { id: "toptan", ad: ["Mağazaya toptan pil değiştir", "Change batteries in bulk for a chain store"], fx: { p: 9, b: -5, h: -3 }, son: ["İki yüz saat, aynı vida, aynı pil. Akşam gözünü kapattın, hâlâ vida.", "Two hundred watches, the same screw, the same battery. At night you shut your eyes and saw the screw."] },
      { id: "sise", ad: ["Pil bitmişe \"makine gitmiş\" de", "Call a dead battery a dead movement"], fx: { p: 12, b: -2, h: -3, t: -5 }, defter: ["Pili biten saate \"makinesi bitmiş\" dedin.", "You charged for a new movement when it was only the battery."], son: ["Müşteri \"Siz ne derseniz usta,\" dedi. En çok o \"usta\" ağrıdı.", "\"Whatever you say, you're the master,\" said the customer. It was the word master that hurt."] },
    ] },
  { id: "calis:c1", hayat: ["cevirmen"], yer: "masa", ad: ["Kelime günü", "A day of words"],
    metin: ["Masada üç iş: bir çamaşır makinesi kılavuzu, bir şiir kitabı, bir tez.", "Three jobs on the desk: a washing machine manual, a book of poems and a thesis."],
    sec: [
      { id: "kilavuz", ad: ["Kılavuzu çevir. Dürüst para", "Do the manual. Honest money"], fx: { p: 5, b: -2, h: 0 }, son: ["\"Hassas yıkama\" bölümüne üç satır şiir sızdı. Kimse fark etmedi, bir ev hanımı ağlamış.", "Three lines of poetry slipped into the section on delicates. Nobody noticed. One reader is said to have cried."] },
      { id: "siir", ad: ["Şiiri çevir. Para yok", "Do the poems. No money"], fx: { p: 1, b: -2, h: 8 }, son: ["Bir günde dört dize. Dördü de doğru. Zengin hissettin; değildin.", "Four lines in a day, all four of them right. You felt rich. You were not."] },
      { id: "tez", ad: ["Tezi baştan sona sen yaz", "Write the whole thesis for the student"], fx: { p: 13, b: -5, h: -3, t: -5 }, defter: ["Başkasının tezini yazdın, parasını aldın.", "You wrote somebody else's thesis for money."], son: ["Öğrenci artık doktor. Konusu: akademik etik.", "The student now has a doctorate. The subject: ethics in research."] },
    ] },
];

export const GECELER = [
  { id: "gece:meyhane", yer: "meyhane", ad: ["Martı Meyhanesi", "The Martı tavern"],
    metin: ["Tek kişilik masa. Garson iki kadeh koydu, alışkanlıktan. Birini kaldırmadın.", "A table for one. From habit the waiter put down two glasses. You did not send one back."],
    sec: [
      { id: "ic", ad: ["İkisini de iç", "Drink both"], fx: { p: -2, h: 9, b: -3 }, son: ["Üçüncüde yan masa seninkine birleşti. Dördüncüde hepiniz akrabaydınız.", "By the third the next table had joined yours. By the fourth you were all related."] },
      { id: "ismarla", ad: ["Boş kadehi garsona ısmarla", "Stand the waiter the second glass"], fx: { p: -1.5, h: 7, b: -1 }, son: ["Otuz yıldır servis yapıyormuş, ilk kez oturmuş. \"Buradan bakınca,\" dedi, \"güzel yermiş.\"", "Thirty years of waiting tables and he had never sat at one. \"From here,\" he said, \"it's quite a nice place.\""] },
    ] },
  { id: "gece:pavyon", yer: "meyhane", ad: ["Yıldız Pavyon", "The Yıldız"],
    metin: ["Neonun yarısı yanıyor. Konsomatris Şirin tabağındaki çerezi sana uzattı: \"Ye. Bunun parasını almıyorlar.\"", "Half the neon is lit. Şirin, who sits with the customers for a living, pushed her nuts across: \"Eat. They don't charge for these.\""],
    sec: [
      { id: "ac", ad: ["Bir şişe aç, fiyatını sorma", "Open a bottle and don't ask the price"], fx: { p: -5, h: 11, b: -2 }, son: ["Hesap geldi. Yüz günün yarısı kadar sıfır vardı. Şirin birini sildi, patrona \"hata\" dedi.", "The bill came with nearly as many zeros as you have days. Şirin rubbed one out and told the boss it was a mistake."] },
      { id: "dinle", ad: ["Ona kahve ısmarla, dinle", "Buy her a coffee and listen"], fx: { p: -1, h: 6, t: 2 }, defter: ["Şirin'e kahve aldın ve yalnız dinledin.", "You bought Şirin a coffee and only listened."], son: ["Kızı üniversiteyi kazanmış, veterinerlik. Fotoğrafı gösterdi, pavyonun ortasında, gururla. Ayakkabısını çıkardı, bir sigara yaktı, mesaisi bitmiş gibi oturdu.", "Her daughter has got into university. Veterinary medicine. She showed you the photo, beaming, in the middle of the club, kicked off her shoes and sat as if the shift were over."] },
    ] },
  { id: "gece:amhane", yer: "cikmaz", ad: ["Amvere Çıkmazı No: 2", "2 Amvere Lane"],
    metin: ["Amhane. Zilin altında küçük bir yazı: \"Herkes yetişkin, herkes kendi isteğiyle.\" Nermin Hanım kapıda seni süzdü: \"Sen önce otur bir.\"", "Amhane. Under the bell a small notice: \"All adults, all by choice.\" Nermin looked you over at the door: \"You sit down first.\""],
    sec: [
      { id: "oda", beden: 14, ad: ["Yukarı çık. Prezervatif kapıda satılıyor", "Go upstairs. They sell condoms at the door"], fx: { p: -2, h: 10, b: -3 }, son: ["Adı Leyla'ymış, en azından salıları. \"Acelen mi var?\" dedi. \"Hiç bu kadar olmamıştı,\" dedin. Gerisi kapının arkasında kaldı; gülme sesi hariç.", "Her name was Leyla, at least on Tuesdays. \"In a hurry?\" she said. \"Never more so,\" you said. The rest stayed behind the door, except the laughing."] },
      { id: "saril", ad: ["\"Sadece sarılsak?\"", "\"Could we just hold each other?\""], fx: { p: -2, h: 12, b: 1 }, son: ["\"En çok bunu istiyorlar,\" dedi. \"En az bunu söylüyorlar.\" Bir saat. Kalbini saymış; söylemedi kaçtı.", "\"That's what they mostly want,\" she said, \"and hardly ever ask for.\" One hour. She had been counting your heartbeats and would not tell you the number."] },
      { id: "cay", ad: ["Salonda Nermin Hanım'la çay iç", "Have tea with Nermin in the parlour"], fx: { h: 7, p: -0.5 }, son: ["Torununun karnesini gösterdi: takdir. \"Herkes bir şey anlatıp gider,\" dedi. Anlattın. İçinden bir taş kalktı.", "She showed you her grandson's school report: distinction. \"Everybody tells me something and leaves,\" she said. You told her. A stone came out of you."] },
    ] },
  { id: "gece:sokhane", yer: "cikmaz", ad: ["Sokhane", "Sokhane"],
    metin: ["Bodrum kat, bas göğsüne vuruyor. Yaş ortalaması yirmi beşti; sen girince kırk oldu.", "A basement, the bass beating on your chest. The average age was twenty-five. Then you walked in."],
    sec: [
      { id: "dans", beden: 20, ad: ["Pistin ortasına git", "Go to the middle of the floor"], fx: { p: -1, h: 13, b: -5 }, son: ["Bir ara pist seni ortaya aldı. Ne yaptığını sonra anlattılar; videosu da var, dört bin kişi izlemiş, yorumların çoğu kalp.", "At some point they made a circle round you. You were told later what you did. There is a video. Four thousand views, mostly hearts."] },
      { id: "bar", ad: ["Barda otur, gençlere kötü öğüt ver", "Sit at the bar and give the young bad advice"], fx: { p: -1, h: 8, b: -1 }, son: ["\"Ona yazma,\" dedin birine. \"Hemen yaz,\" dedin ötekine. Sabaha ikisi de haklı çıkardı seni.", "\"Don't text them,\" you told one. \"Text them now,\" you told the other. By morning both had proved you right."] },
    ] },
  { id: "gece:sahil", yer: "deniz", ad: ["Kangele İskelesi, gece", "Kangele pier at night"],
    metin: ["Balıkçılar, bir ateş, yarım şişe bir şey. Yer açtılar, soru sormadılar.", "Fishermen, a fire, half a bottle of something. They made room and asked no questions."],
    sec: [
      { id: "sarki", ad: ["Bir türkü başlat", "Start a song"], fx: { h: 9, b: -1 }, son: ["İkinci kıtayı unuttun. Beş adam ayrı ayrı uydurdu. Balıklar gitti, kimse umursamadı.", "You forgot the second verse. Five men made up five different ones. The fish left. Nobody cared."] },
      { id: "sor", ad: ["\"Siz hiç korktunuz mu denizde?\"", "\"Were you ever afraid out there?\""], fx: { h: 8, t: 1 }, defter: ["Balıkçılara korkuyu sordun, herkes birbirini ilk kez duydu.", "You asked the fishermen about fear, and they heard each other for the first time."], son: ["En yaşlısı uzun sustu. \"Her çıkışta,\" dedi. Ötekiler ona baktı; kırk yıldır bunu ilk kez söylüyormuş.", "The oldest was silent for a long time. \"Every time,\" he said. The others looked at him. In forty years he had never said so."] },
    ] },
  { id: "gece:sinema", yer: "sokak", ad: ["Son seans", "The late show"],
    metin: ["Mahalle sineması kapanıyor, bu gece son. Salonda sen, makinist ve önde öpüşen iki kişi.", "The local cinema is closing; tonight is the last night. In the hall: you, the projectionist, and two people kissing in the front."],
    sec: [
      { id: "izle", ad: ["Filmi sonuna, yazılara kadar izle", "Watch to the very end, credits and all"], fx: { p: -0.5, h: 7, b: 1 }, son: ["Yazılar bitti, ışık yanmadı. Makinist bobini baştan taktı. Öndekiler hâlâ öpüşüyordu; onlar için de iyi oldu.", "The credits ended and the lights stayed off. The projectionist put the first reel back on. The two in front were still kissing. It suited them too."] },
      { id: "perde", ad: ["Perdenin önüne çık, gölge yap", "Step in front of the screen and make shadows"], fx: { h: 9, b: -1 }, son: ["Tavşan, kuş, sonra ayıp bir şey. Makinist ışığı titretti: alkış yerine.", "A rabbit, a bird, then something indecent. The projectionist flickered the lamp. It was applause."] },
    ] },
  { id: "gece:mezarlik", evre: [5, 19], yer: "mezarlik", ad: ["Gece mezarlığı", "The cemetery at night"],
    metin: ["Bekçi seni tanıyor artık. \"Yine mi keşif?\" dedi, kapıyı araladı. Taşların arasında bir kedi, bir de sen.", "The watchman knows you by now. \"Scouting again?\" he said, and opened the gate. Among the stones, one cat and you."],
    sec: [
      { id: "oku", ad: ["Taşları yüksek sesle oku", "Read the stones out loud"], fx: { h: 8, b: -1, t: 1 }, defter: ["Kimsenin uğramadığı taşları adıyla andın.", "You said aloud the names nobody comes for any more."], son: ["\"Hatice, 1931. İbrahim, 1940.\" Kedi her isimde durdu. Belki tesadüf.", "\"Hatice, 1931. İbrahim, 1940.\" The cat stopped at every name. It may have been chance."] },
      { id: "bekci", ad: ["Bekçiyle çay iç", "Have tea with the watchman"], fx: { h: 7 }, son: ["\"En sakin insanlar burada,\" dedi. \"Yalnız biri hariç, C blokta. O sağken de öyleymiş.\"", "\"The calmest people in town,\" he said. \"Except for one in block C. He was the same when he was alive, I'm told.\""] },
    ] },
];
