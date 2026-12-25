// Apartman · people who come and go: a tenant, a guest, a cook, the night
// watchman, a nephew, the man from the block across. The sixteen doors stay as
// they are. First wave of docs/npc/TarikLab_NPC_kadrosu.md under their in-game
// names; everybody is an adult. Each has two door stories (a meeting, then a
// matter with two ways and a refusal), five steps of closeness, a memory of what
// the manager chose and fifteen lines in one voice. [tr, en, pl]

const kayit = (s, id) => s.apt?.konuk?.[id];
const adim = (s, id) => kayit(s, id)?.adim || 0;
const sonAn = (s, id) => (kayit(s, id)?.an || []).at(-1);
/** A guest's door opens when the last step is done, four weeks after their first story, and never the week after another guest. */
const sira = (id, n) => (s) => adim(s, id) === n - 1 && s.week - (s.apt?.konukSon ?? -9) >= 2 && (n === 1 || s.week - kayit(s, id).w >= 4);
/** The body of a second story starts with what the guest remembers. */
const hatirla = (id, govde, an) => (s) => { const a = an[sonAn(s, id)]; return a ? govde.map((x, i) => `${x} ${a[i]}`) : govde; };

export const BASAMAK = [["yabancı", "stranger", "obcy"], ["tanıdık", "acquaintance", "znajomy"], ["dost", "friend", "przyjaciel"], ["sırdaş", "confidant", "powiernik"], ["yoldaş", "companion", "towarzysz"]];
export const basamak = (g) => (g >= 80 ? 4 : g >= 60 ? 3 : g >= 40 ? 2 : g >= 20 ? 1 : 0);

export const KONUK = {
  mazlum: {
    ad: "Mazlum Davacı", yas: 70, esin: "Frankland · Baskervillerin Köpeği · A. Conan Doyle",
    rol: ["karşı bloktan emekli; dürbünü ve dilekçesi var", "retired, from the block across; binoculars and petitions", "emeryt z bloku naprzeciwko; lornetka i podania"],
    tanisma: ["“Geçen hafta yedi dilekçe verdim. Bu hafta sakin geçiyor, sekiz.”", "“Last week I filed seven petitions. This week is quiet: eight.”", "„W zeszłym tygodniu złożyłem siedem podań. Ten jest spokojny: osiem.”"],
    an: {
      dinledi: ["“Madde madde okudunuz. Otuz yıldır ilk.”", "“You read it clause by clause. A first in thirty years.”", "„Przeczytał pan punkt po punkcie. Pierwszy raz od trzydziestu lat.”"],
      sira: ["“Sıradayım. Sıra numaram yok ama sıradayım.”", "“I am in the queue. I have no number, but I am in it.”", "„Stoję w kolejce. Numerka nie mam, ale stoję.”"],
      kapi: ["“Kapıyı gösterdiniz. Not ettim: saat, tarih, kapının rengi.”", "“You showed me the door. Noted: time, date, colour of the door.”", "„Pokazał mi pan drzwi. Zapisałem: godzina, data, kolor drzwi.”"],
      kazandi: ["“Konteyner taşındı. Kazandım. Kızıma yazdım; okur belki.”", "“The bin was moved. I won. I wrote to my daughter; she may read it.”", "„Kontener przestawiono. Wygrałem. Napisałem do córki; może przeczyta.”"],
      vazgecti: ["“Sekizini geri çektim. Biri kalsın; insanın bir davası olmalı.”", "“I withdrew eight. One stays; a man needs one case.”", "„Osiem wycofałem. Jedno zostaje; człowiek musi mieć jedną sprawę.”"],
      mahkeme: ["“Mahkemede görüşürüz. Orada en azından dinliyorlar.”", "“See you in court. There, at least, they listen.”", "„Do zobaczenia w sądzie. Tam przynajmniej słuchają.”"],
    },
    sir: ["“O gece bir çocuk gördüm; torbayla ekmek taşıyordu. Elif Hanım'ın kapısına bırakıp kaçtı.”", "“That night I saw a child carrying bread in a bag. Left it at Elif's door and ran.”", "„Tamtej nocy widziałem dziecko z chlebem w torbie. Zostawiło go pod drzwiami Elif i uciekło.”"],
    genel: [
      ["“Yönetim planı, madde 12: gürültü. Fıkra a: sizinkiler. Fıkra b: yine sizinkiler.”", "“House rules, article 12: noise. Clause a: yours. Clause b: yours again.”", "„Regulamin, artykuł 12: hałas. Punkt a: wasz. Punkt b: znowu wasz.”"],
      ["“Balkondan bakmak suç değil. Baktığını yazmak da değil. Baktım, yazdım.”", "“Looking from a balcony is no offence. Nor is writing it down. I looked, I wrote.”", "„Patrzeć z balkonu to nie przestępstwo. Zapisać też nie. Patrzyłem, zapisałem.”"],
      ["“Kızım pazarları arar. Bu pazar aramadı. Hat arızalıdır; dilekçesini verdim.”", "“My daughter rings on Sundays. This Sunday she didn't. The line must be faulty; I have filed for it.”", "„Córka dzwoni w niedziele. W tę nie zadzwoniła. Pewnie awaria linii; złożyłem podanie.”"],
      ["“Toplantınız yedide başlayacaktı. Yediyi dört geçe başladı. Dört dakikayı tutanağa geçirdim.”", "“Your meeting was to begin at seven. It began at four past. I have entered the four minutes in the record.”", "„Zebranie miało się zacząć o siódmej. Zaczęło się cztery po. Te cztery minuty wpisałem do protokołu.”"],
      ["“Dürbün pirinçtir, 1961. Sizin binadan bir yaş büyük, sizin binadan sağlam.”", "“The binoculars are brass, 1961. A year older than your building, and sounder.”", "„Lornetka mosiężna, rok 1961. O rok starsza od waszego domu i solidniejsza.”"],
    ],
    dedikodu: [
      ["“Sevim Hanım'ın kardeşi de pencereden bakıyor. O yatarak, ben ayakta. Rakip sayılmaz.”", "“Sevim's sister watches from a window too. She lying down, I standing. Hardly a rival.”", "„Siostra pani Sevim też patrzy przez okno. Ona na leżąco, ja na stojąco. To żadna konkurencja.”"],
      ["“Bekçiniz gece fidan suluyor. Görev tanımında yok. Şikâyet etmedim; ilk kez.”", "“Your watchman waters saplings at night. Not in his duties. I did not complain; a first.”", "„Wasz stróż podlewa nocą sadzonki. Nie ma tego w obowiązkach. Nie złożyłem skargi; pierwszy raz.”"],
    ],
  },
  leyal: {
    ad: "Leyal Teyze", yas: 66, esin: "Léonie teyze · Kayıp Zamanın İzinde · Marcel Proust",
    rol: ["Sevim Teyze'nin kardeşi; yatağı pencerenin önünde", "Sevim's sister; her bed stands at the window", "siostra Sevim; łóżko stoi przy oknie"],
    tanisma: ["“Kapının önünden bir köpek geçti. Bizim köpek değil. Kimin?”", "“A dog went past the door. Not our dog. Whose?”", "„Pod drzwiami przeszedł pies. Nie nasz. Czyj?”"],
    an: {
      kopek: ["“Köpek üçüncü kattakilerin misafiriymiş. Tasması yeni. Demek kalıcı.”", "“The dog is a guest on the third floor. New collar. So it is staying.”", "„Pies jest gościem tych z trzeciego piętra. Obroża nowa. Czyli zostaje.”"],
      doktor: ["“Doktor geldi, gitti. Tansiyonum iyiymiş. Ona da inanmadım.”", "“The doctor came and went. My pressure is fine, he says. I didn't believe that either.”", "„Lekarz przyszedł i poszedł. Ciśnienie mam dobre, powiada. W to też nie uwierzyłam.”"],
      bos: ["“Vaktiniz yokmuş. Benim var. Hepsi pencerede duruyor.”", "“You had no time. I have. All of it sits at the window.”", "„Pan nie miał czasu. Ja mam. Cały leży na parapecie.”"],
      sordu: ["“Adam eksperdi demek. Paltosu gri değilmiş, bej. Yakından bakınca her şey değişiyor.”", "“So the man was a surveyor. His coat wasn't grey, it was beige. Up close everything changes.”", "„Więc to był rzeczoznawca. Płaszcz nie szary, tylko beżowy. Z bliska wszystko się zmienia.”"],
      grup: ["“Herkes pencereye çıktı. Adam kaçtı. Şimdi sokakta bakacak kimse kalmadı.”", "“Everybody came to the windows. The man fled. Now there is nobody left to watch.”", "„Wszyscy wyszli do okien. Człowiek uciekł. Teraz nie ma już na kogo patrzeć.”"],
      perde: ["“Uyumadım! Yazın bunu: hiç uyumadım.”", "“I did not sleep! Write that down: not a wink.”", "„Nie spałam! Proszę to zapisać: ani chwili.”"],
    },
    sir: ["“Kalksam yürürüm. Ama o zaman pencereden kim bakacak?”", "“If I got up, I could walk. But then who would watch from the window?”", "„Gdybym wstała, tobym chodziła. Ale kto wtedy będzie patrzył przez okno?”"],
    genel: [
      ["“Saat dörtte postacı geçti. Dört buçukta yine geçti. Ya iki postacı var ya biri kayboldu.”", "“The postman passed at four. At half past he passed again. Either there are two, or one is lost.”", "„O czwartej przeszedł listonosz. O wpół do piątej znowu. Albo jest ich dwóch, albo jeden się zgubił.”"],
      ["“Ihlamur soğudu. Soğuk ıhlamur da bir haberdir: Firuze geç kaldı.”", "“The lime tea has gone cold. Cold tea is news too: Firuze is late.”", "„Lipa wystygła. Zimna lipa to też wiadomość: Firuze się spóźnia.”"],
      ["“Karşı kaldırımdaki kedi bugün sola baktı. Dün sağa bakıyordu. Bir şey değişti.”", "“The cat across the street looked left today. Yesterday it looked right. Something has changed.”", "„Kot z naprzeciwka patrzył dziś w lewo. Wczoraj w prawo. Coś się zmieniło.”"],
      ["“Üst kattaki çocuk bugün okula gitmedi. Ya hasta ya tatil. Tatil olsa bilirdim.”", "“The child upstairs did not go to school today. Either ill or a holiday. If it were a holiday, I would know.”", "„Dziecko z góry nie poszło dziś do szkoły. Albo chore, albo święto. O święcie bym wiedziała.”"],
      ["“Hasta mıyım? Elbette hastayım. Neyim olduğunu soran doktoru değiştirdim.”", "“Am I ill? Of course I am. I changed the doctor who asked with what.”", "„Czy jestem chora? Oczywiście. Zmieniłam lekarza, który zapytał na co.”"],
    ],
    dedikodu: [
      ["“Firuze haberi yanlış getirir. Ama kimin üzüleceğini hiç şaşırmaz.”", "“Firuze gets the news wrong. But she never mistakes who will be hurt by it.”", "„Firuze przekręca wiadomości. Ale nigdy się nie myli, kogo zabolą.”"],
      ["“Karşıdaki dürbünlü bey bana bakıyor. Ben de ona. Selamlaşmıyoruz; iş ciddi.”", "“The gentleman with binoculars across the way watches me. I watch him. We do not greet; this is serious.”", "„Pan z lornetką z naprzeciwka patrzy na mnie. Ja na niego. Nie kłaniamy się; sprawa jest poważna.”"],
    ],
  },
  firuze: {
    ad: "Firuze Kadın", yas: 58, esin: "Françoise · Kayıp Zamanın İzinde · Marcel Proust",
    rol: ["Rıza Bey'in aşçısı; mutfağın kanunu onda", "Rıza's cook; the kitchen runs on her law", "kucharka Rızy; w kuchni rządzi jej prawo"],
    tanisma: ["“Efendi yazı yazıyor. Yani uyuyor. Girmeyin.”", "“The master is writing. That is, asleep. Do not go in.”", "„Pan pisze. To znaczy śpi. Proszę nie wchodzić.”"],
    an: {
      bekledi: ["“Yemekten sonra geldiniz. Bu binada saat bilen bir siz varsınız, bir de ben.”", "“You came after the meal. In this building two people can tell the time: you and I.”", "„Przyszedł pan po obiedzie. W tym domu na zegarku znają się dwie osoby: pan i ja.”"],
      birakti: ["“Makbuzu imzalattım. İmza onun, kalem benim.”", "“I had the receipt signed. His signature, my pen.”", "„Dałam mu pokwitowanie do podpisu. Podpis jego, pióro moje.”"],
      uyandirdi: ["“Efendiyi uyandırdınız. Çorba o gün tuzlu oldu. Tesadüf değil.”", "“You woke the master. The soup was salty that day. No accident.”", "„Obudził pan mojego pana. Zupa była tego dnia słona. Nieprzypadkowo.”"],
      konustu: ["“Çocuğa soğan verdim. Kuşkonmazdan terfidir. Sizin hatırınıza.”", "“I gave the boy onions. A promotion from asparagus. For your sake.”", "„Dałam chłopcu cebulę. To awans po szparagach. Ze względu na pana.”"],
      aldi: ["“Benim mutfağımda benim kanunum. İtiraz sofraya.”", "“My kitchen, my law. Appeals go to the table.”", "„Moja kuchnia, moje prawo. Odwołania do stołu.”"],
      karismadi: ["“Karışmadınız. Çocuk kuşkonmazı öğrendi. Artık kimse ona kuşkonmaz yutturamaz.”", "“You stayed out of it. The boy has learnt asparagus. Nobody will ever fool him with one again.”", "„Nie wtrącił się pan. Chłopak nauczył się szparagów. Już nikt go na szparagi nie nabierze.”"],
    },
    sir: ["“Acıyı kitapta okuyunca ağlarım. Yanımda olunca söylenirim. Çocuğun parmaklarına merhemi ben sürdüm; bilmesin.”", "“I cry at suffering in a book. Beside me, I scold it. The ointment on the boy's fingers was mine; he need not know.”", "„Nad cierpieniem w książce płaczę. Przy mnie na nie zrzędzę. Maść na palce chłopaka była ode mnie; niech nie wie.”"],
    genel: [
      ["“Yemek yedide yenir. Yediyi beş geçe yenen şey artık yemek değil, bahanedir.”", "“Dinner is at seven. What is eaten at five past is no longer dinner, it is an excuse.”", "„Obiad jest o siódmej. To, co się je pięć po, to już nie obiad, tylko wymówka.”"],
      ["“Asansör bozukmuş. Ben merdivenle çıkarım; tencere asansöre güvenmez.”", "“The lift is out, they say. I take the stairs; a pot does not trust a lift.”", "„Winda podobno nie działa. Chodzę schodami; garnek windzie nie ufa.”"],
      ["“Efendi otuz yıldır roman yazıyor. Ben otuz yılda dokuz bin yemek pişirdim. Kim yazar, belli.”", "“The master has been writing a novel for thirty years. In thirty years I have cooked nine thousand dinners. Plain enough who the author is.”", "„Pan od trzydziestu lat pisze powieść. Ja przez trzydzieści lat ugotowałam dziewięć tysięcy obiadów. Widać, kto tu jest autorem.”"],
      ["“Pazara ben giderim. Domatesi satıcı seçmez, ben seçerim. Satıcı bunu yirmi yılda öğrendi.”", "“I go to the market myself. The stallholder does not choose the tomatoes, I do. It took him twenty years to learn that.”", "„Na targ chodzę sama. Pomidorów nie wybiera sprzedawca, tylko ja. Uczył się tego dwadzieścia lat.”"],
      ["“Tencerenin kapağını mühürledim. Açan olursa bilirim. Açan olmaz.”", "“I have sealed the lid of the pot. If anyone opens it, I shall know. Nobody will.”", "„Zapieczętowałam pokrywkę. Jeśli ktoś ją podniesie, będę wiedziała. Nikt nie podniesie.”"],
    ],
    dedikodu: [
      ["“Leyal Hanım hasta değil. Ama ıhlamurunu ben götürüyorum; sağlam insana ıhlamur götürülmez, o yüzden hasta.”", "“Leyal is not ill. But I carry her lime tea, and one does not carry tea to the healthy; so she is ill.”", "„Pani Leyal nie jest chora. Ale noszę jej lipę, a zdrowym lipy się nie nosi; więc jest chora.”"],
      ["“Nuran Hoca'nın yeğeni çok terbiyeli. Terbiyesi bu kadar düzgün olan çocuğun cebine bakarım.”", "“Nuran's nephew is very well-mannered. When manners are that tidy, I look at the pockets.”", "„Bratanek pani Nuran jest bardzo dobrze wychowany. Jak ktoś jest aż tak ułożony, zaglądam mu do kieszeni.”"],
    ],
  },
  cabbar: {
    ad: "Cabbar Dede", yas: 76, esin: "Joseph · Uğultulu Tepeler · Emily Brontë",
    rol: ["sitenin gece bekçisi; söylene söylene çalışır", "the estate's night watchman; grumbles as he works", "nocny stróż osiedla; pracuje i zrzędzi"],
    tanisma: ["“Geldi yine. Ayakkabıyı da çıkarmaz bu.”", "“Here he is again. Never takes his shoes off, this one.”", "„Znowu przyszedł. Butów to on nie zdejmie.”"],
    an: {
      muzik: ["“Müzik sustu. Kulağım dinlendi. Senin yüzünden demiyorum; saat geçti, sustu.”", "“The music stopped. My ears had a rest. Not thanks to you, mind; it got late, it stopped.”", "„Muzyka ucichła. Uszy odpoczęły. Nie mówię, że dzięki tobie; zrobiło się późno, to ucichła.”"],
      fener: ["“Cama vurma dedin. Vurmuyorum. Gençler yine uyumuyor; fark yok.”", "“Don't knock on the glass, you said. I don't. The young ones still don't sleep; no difference.”", "„Miałem nie stukać w szybę. Nie stukam. Młodzi i tak nie śpią; żadna różnica.”"],
      saat: ["“On bir. Senin saatin. Ben onu çeyrek geçe sayarım; çeyrek benim.”", "“Eleven. Your hour. I count it at a quarter past; the quarter is mine.”", "„Jedenasta. Twoja godzina. Ja liczę kwadrans po; kwadrans jest mój.”"],
      geri: ["“Radyom geldi. Çalmıyor. Öyle iyi. Çalarsa ne çalacağı belli olmaz.”", "“My radio is back. It doesn't play. Better so. If it played, who knows what.”", "„Radio wróciło. Nie gra. I dobrze. Jakby grało, nie wiadomo co.”"],
      tamir: ["“Bu gidişin sonu belli! Ben söyledim, taşlar duydu.”", "“We know where this ends! I said it, and the stones heard.”", "„Wiadomo, jak to się skończy! Powiedziałem, a kamienie słyszały.”"],
      fidan: ["“Fidanı kim sulamış? Bilmem. Yağmur yağmıştır. Bu ay yağmadı mı? Yağmıştır.”", "“Who watered the saplings? No idea. It must have rained. Not this month? It must have.”", "„Kto podlał sadzonki? Nie wiem. Pewnie padało. W tym miesiącu nie? Pewnie padało.”"],
    },
    sir: ["“Fidanları ben suluyorum. Duyulursa inkâr ederim.”", "“I water the saplings. If it gets out, I shall deny it.”", "„Sadzonki podlewam ja. Jak się wyda, wyprę się.”"],
    genel: [
      ["“Bu kapıdan gece on ikiden sonra giren üç kişi var. Adlarını bilirim. Sormadın; söylemem.”", "“Three people come through this gate after midnight. I know their names. You didn't ask; I won't tell.”", "„Przez tę bramę po północy wchodzą trzy osoby. Znam nazwiska. Nie pytałeś; nie powiem.”"],
      ["“Asansörünüz gıcırdıyor. Benim dizim de. İkimize de yağ lazım; bakan yok.”", "“Your lift creaks. So does my knee. Both want oiling; nobody looks.”", "„Wasza winda skrzypi. Moje kolano też. Obojgu trzeba oliwy; nikt nie zajrzy.”"],
      ["“Eskiden kapıcı vardı, düdüğü vardı. Şimdi grup varmış. Düdük daha kısa konuşurdu.”", "“There used to be a caretaker with a whistle. Now there is a group chat. The whistle was briefer.”", "„Kiedyś był dozorca z gwizdkiem. Teraz jest grupa. Gwizdek mówił krócej.”"],
      ["“Kar yağacak diyorlar. Küreği ben bulurum, tuzu ben atarım. Teşekkürü başkası alır; alışkınım.”", "“Snow is coming, they say. I find the shovel, I spread the salt. Someone else gets the thanks; I am used to it.”", "„Mówią, że spadnie śnieg. Łopatę znajdę ja, sól posypię ja. Podziękują komu innemu; przywykłem.”"],
      ["“Çöpü yanlış güne çıkaran oldu yine. Kim, bilirim. Torbasından bilirim.”", "“Somebody put the rubbish out on the wrong day again. I know who. I know by the bag.”", "„Ktoś znowu wystawił śmieci nie w ten dzień. Wiem kto. Po worku wiem.”"],
    ],
    dedikodu: [
      ["“Karşıdaki dürbünlü beni de yazıyormuş. Yazsın. Otuz yılda bir dakika geç kalmadım.”", "“The one with binoculars across the way writes me down too. Let him. In thirty years I was never a minute late.”", "„Ten z lornetką z naprzeciwka mnie też zapisuje. Niech pisze. Przez trzydzieści lat nie spóźniłem się ani minuty.”"],
      ["“Elif Hanım'ın kiracısının ışığı beşte yanardı. Bir haftadır yanmıyor. Saat çalıyor, susturan yok.”", "“The light of Elif's lodger used to come on at five. Not for a week now. The alarm rings and nobody stops it.”", "„U lokatora pani Elif światło zapalało się o piątej. Od tygodnia nie. Budzik dzwoni i nikt go nie wyłącza.”"],
    ],
  },
  bilal: {
    ad: "Bilal Düzgün", yas: 23, esin: "Blifil · Tom Jones · Henry Fielding",
    rol: ["Nuran Hoca'nın yeğeni; herkes adına üzülür", "Nuran's nephew; sorry on everyone's behalf", "bratanek Nuran; przeprasza za wszystkich"],
    tanisma: ["“Onun adına ben özür dilerim. O dilemez, biliyorsunuz.”", "“I apologise on his behalf. He won't, as you know.”", "„Przepraszam w jego imieniu. On tego nie zrobi, wie pan.”"],
    an: {
      aldi: ["“Listeyi aldınız. İkimiz de binayı düşünüyoruz. Ben biraz daha çok.”", "“You took the list. We both think of the building. I a little more.”", "„Wziął pan listę. Obaj myślimy o domu. Ja trochę bardziej.”"],
      yirtti: ["“Listeyi yırttınız. Kırılmadım. Kopyası var çünkü.”", "“You tore up the list. I am not hurt. There is a copy.”", "„Podarł pan listę. Nie mam żalu. Jest kopia.”"],
      okan: ["“Okan'la konuşmuşsunuz. Ne dedi? Sormuyorum; onun adına merak ediyorum.”", "“You spoke to Okan, I hear. What did he say? I am not asking; I wonder on his behalf.”", "„Podobno rozmawiał pan z Okanem. Co powiedział? Nie pytam; ciekawi mnie to w jego imieniu.”"],
      verdi: ["“Bunu söylemek bana yakışmaz. O yüzden başkasına söyletirim.”", "“It would not become me to say it. So I shall have someone else say it.”", "„Mnie nie wypada tego mówić. Dlatego powie to ktoś inny.”"],
      sessiz: ["“Mektubu sessizce verdiniz. İnceliğinizi teyzeme anlattım. Kendi inceliğim gibi.”", "“You handed the letter over quietly. I told my aunt of your tact. As if it were mine.”", "„Oddał pan list po cichu. Opowiedziałem cioci o pańskim takcie. Jak o własnym.”"],
      kutu: ["“Posta kutusu tamir edildi. Artık hiçbir mektup kaybolmaz. Ne yazık.”", "“The letterbox has been mended. No letter will go astray now. A pity.”", "„Skrzynkę naprawiono. Żaden list już nie zginie. Szkoda.”"],
    },
    sir: ["“Alt kattaki kafesin kapısını ben açtım. Özgürlüğe inandığım için. Öyle yazın.”", "“I opened the cage downstairs. Because I believe in freedom. Put it down like that.”", "„To ja otworzyłem klatkę piętro niżej. Bo wierzę w wolność. Proszę tak zapisać.”"],
    genel: [
      ["“Teyzem beni çok sever. Sevilmek kolay değil; düzenli çalışmak gerek.”", "“My aunt is very fond of me. Being loved is not easy; it takes regular work.”", "„Ciocia bardzo mnie lubi. Być lubianym nie jest łatwo; trzeba pracować systematycznie.”"],
      ["“Merdiveni ben sildim demiyorum. Silindiğini fark eden ben oldum.”", "“I do not say I wiped the stairs. I was the one who noticed they were wiped.”", "„Nie mówię, że to ja umyłem schody. To ja zauważyłem, że są umyte.”"],
      ["“Aidatını geciktirene kızmıyorum. Üzülüyorum. Üzüntümü de tarih sırasıyla yazıyorum.”", "“I am not angry with those behind on their dues. I am sorry for them. I record my sorrow in order of date.”", "„Nie gniewam się na tych, co zalegają. Jest mi ich żal. Żal zapisuję chronologicznie.”"],
      ["“Asansörde kimseyle konuşmam. Kat numaralarına bakarım. Kimin hangi katta indiğini öğrenmek ayıp değil.”", "“I speak to nobody in the lift. I watch the floor numbers. There is no shame in learning who gets out where.”", "„W windzie z nikim nie rozmawiam. Patrzę na numery pięter. To żaden wstyd wiedzieć, kto gdzie wysiada.”"],
      ["“Toplantıda söz almadım. Söz alanları dinledim. Dinlemek de bir tutanaktır.”", "“I did not speak at the meeting. I listened to those who did. Listening is a kind of minute too.”", "„Na zebraniu nie zabierałem głosu. Słuchałem tych, co zabierali. Słuchanie to też protokół.”"],
    ],
    dedikodu: [
      ["“Rıza Bey'in aşçısı bana bakıyor. Kötü bakmıyor; sayar gibi bakıyor.”", "“Rıza's cook looks at me. Not unkindly; as if counting.”", "„Kucharka pana Rızy na mnie patrzy. Nie krzywo; tak, jakby liczyła.”"],
      ["“Elif Hanım'ın kiracısı kirasını geciktirmiş. Onun adına ev sahibine ben haber verdim.”", "“Elif's lodger is late with the rent. I let the landlady know, on his behalf.”", "„Lokator pani Elif spóźnia się z czynszem. Zawiadomiłem właścicielkę, w jego imieniu.”"],
    ],
  },
  gurkan: {
    ad: "Gürkan Hamamcı", yas: 27, esin: "Gregor Samsa · Dönüşüm · Franz Kafka",
    rol: ["Elif Hanım'ın arka odasındaki kiracı; kapısı açılmıyor", "the lodger in Elif's back room; his door stays shut", "lokator z tylnego pokoju Elif; drzwi się nie otwierają"],
    tanisma: ["“(Kapının arkasından) Birazdan kalkıyorum. Söyleyin, birazdan.”", "“(From behind the door) I'm getting up in a moment. Tell them: in a moment.”", "„(Zza drzwi) Zaraz wstaję. Proszę powiedzieć: zaraz.”"],
    an: {
      oturdu: ["“Kapının önünde oturdunuz. Kusura bakmayın, sandalye veremedim.”", "“You sat outside my door. Forgive me, I couldn't offer you a chair.”", "„Siedział pan pod moimi drzwiami. Przepraszam, nie mogłem podać krzesła.”"],
      saat: ["“Saati kapattım. Özür dilerim. Beşte yine uyandım ama; saat içimde çalıyor.”", "“I turned the alarm off. I'm sorry. I still woke at five; it rings inside me.”", "„Wyłączyłem budzik. Przepraszam. O piątej i tak się obudziłem; on dzwoni we mnie.”"],
      acti: ["“Bağırmıyorum. Sesim böyle çıkıyor artık.”", "“I am not shouting. This is how my voice comes out now.”", "„Nie krzyczę. Tak mi teraz wychodzi głos.”"],
      izin: ["“İzin kâğıdı geldi. On dört gün. Özür dilerim, sevinmeyi unutmuşum; deniyorum.”", "“The leave slip has come. Fourteen days. I'm sorry, I have forgotten how to be glad; I am trying.”", "„Przyszedł urlop. Czternaście dni. Przepraszam, zapomniałem, jak się cieszyć; próbuję.”"],
      aile: ["“Babam kapının önüne geldi. ‘Nasılsın’ dedi. Borcu sonra sordu. Sıra değişti; fark ettim.”", "“My father came to the door. ‘How are you,’ he said. He asked about the debt afterwards. The order changed; I noticed.”", "„Ojciec przyszedł pod drzwi. Powiedział: ‘Jak się czujesz’. O dług zapytał potem. Kolejność się zmieniła; zauważyłem.”"],
      kiraci: ["“Yeni kiracı bakıyorlarmış. Haklılar. Oda benden iyi birini hak ediyor.”", "“They are looking for a new lodger. They are right. The room deserves someone better than me.”", "„Szukają nowego lokatora. Mają rację. Pokój zasługuje na kogoś lepszego ode mnie.”"],
    },
    sir: ["“Beş yıldır bir gün bile izin almadım. Beş yılda bir gün hasta oldum.”", "“In five years I have not taken a single day off. In five years I was ill one day.”", "„Przez pięć lat nie wziąłem ani dnia wolnego. Przez pięć lat chorowałem jeden dzień.”"],
    genel: [
      ["“Bugün kapıyı araladım. Koridor yerindeymiş. Özür dilerim, yarın biraz daha.”", "“Today I opened the door a crack. The corridor is still there. I'm sorry; a little more tomorrow.”", "„Dziś uchyliłem drzwi. Korytarz jest na miejscu. Przepraszam; jutro trochę więcej.”"],
      ["“Sabah trenini kaçırdım. Dünya durmadı. Buna şaşırdım, sonra biraz kızdım.”", "“I missed the morning train. The world did not stop. That surprised me; then it made me a little angry.”", "„Spóźniłem się na poranny pociąg. Świat się nie zatrzymał. Zdziwiło mnie to, a potem trochę rozzłościło.”"],
      ["“Numune çantam kapının yanında. Beş yıldır o beni taşıyor sanıyordum.”", "“My sample case is by the door. For five years I thought it was carrying me.”", "„Walizka z próbkami stoi przy drzwiach. Przez pięć lat myślałem, że to ona mnie nosi.”"],
      ["“Beş yılda dört yüz otel odası gördüm. Bu odanın tavanına ilk kez bu hafta baktım. Çatlak var; haber vereyim dedim.”", "“In five years I saw four hundred hotel rooms. This week I looked at this room's ceiling for the first time. There is a crack; I thought I should report it.”", "„Przez pięć lat widziałem czterysta pokoi hotelowych. W tym tygodniu pierwszy raz spojrzałem na sufit tego pokoju. Jest pęknięcie; pomyślałem, że zgłoszę.”"],
      ["“Elif Hanım kapıya çorba bırakıyor. Kâseyi yıkayıp geri koyuyorum. Görüşmeden anlaşıyoruz.”", "“Elif leaves soup at the door. I wash the bowl and put it back. We get on without meeting.”", "„Pani Elif zostawia pod drzwiami zupę. Myję miskę i odstawiam. Dogadujemy się bez spotkań.”"],
    ],
    dedikodu: [
      ["“Gece bekçisi herkesin camına fenerle vuruyor. Benimkine vurmuyor. Sanırım biliyor.”", "“The night watchman raps on everyone's glass with his torch. Not on mine. I think he knows.”", "„Nocny stróż stuka latarką we wszystkie szyby. W moją nie. Chyba wie.”"],
      ["“Karşıdaki bey dürbünle bakıyormuş. Perdem kapalı. Yine de özür dilerim.”", "“The gentleman across the way looks through binoculars, they say. My curtain is drawn. I apologise all the same.”", "„Pan z naprzeciwka podobno patrzy przez lornetkę. Zasłona u mnie zaciągnięta. Mimo to przepraszam.”"],
    ],
  },
};

/** Two stories each. `konuk` on a choice: [who, change in closeness, what is remembered]. */
export const KONUK_OLAY = [
  { id: "konuk-mazlum-1", hafta: [3, 20], olasi: 3, kim: ["r4", "r7"], sart: sira("mazlum", 1),
    b: ["Sekizinci dilekçe", "The eighth petition", "Ósme podanie"],
    g: ["Toplantı salonunun kapısında karşı bloktan bir adam: Mazlum Davacı, elinde dosya. “Geçen hafta yedi dilekçe verdim. Bu hafta sakin geçiyor, sekiz.” Sekizincisi sizin balkon demirlerinin rengi hakkında. Kemal Bey kapıyı göstermenizi istiyor.", "A man from the block across stands at the door of the meeting hall: Mazlum Davacı, a file in his hand. “Last week I filed seven petitions. This week is quiet: eight.” The eighth concerns the colour of your balcony rails. Kemal wants you to show him the door.", "W drzwiach sali zebrań stoi człowiek z bloku naprzeciwko: Mazlum Davacı, z teczką. „W zeszłym tygodniu złożyłem siedem podań. Ten jest spokojny: osiem.” Ósme dotyczy koloru waszych balustrad. Kemal chce, żeby pokazać mu drzwi."],
    sec: [
      { id: "oku", ad: ["Oturt, dilekçeyi madde madde oku", "Seat him and read it clause by clause", "Posadź go i przeczytaj punkt po punkcie"], etki: { guven: { r4: -4, r7: 3 } }, konuk: ["mazlum", 25, "dinledi"] },
      { id: "sira", ad: ["“Yazıyla cevap veririm” de, sıraya koy", "Promise an answer in writing, put him in the queue", "Obiecaj odpowiedź na piśmie, niech czeka"], etki: { guven: { r4: 2 } }, konuk: ["mazlum", 10, "sira"] },
      { id: "kapi", ad: ["Toplantı sakinlerin; kapıyı göster", "The meeting is for residents; show him the door", "Zebranie jest dla mieszkańców; pokaż mu drzwi"], etki: { guven: { r4: 5, r7: -3 } }, konuk: ["mazlum", -8, "kapi"] },
    ] },
  { id: "konuk-mazlum-2", hafta: [12, 46], olasi: 3, kim: ["r4", "r10"], sart: sira("mazlum", 2),
    b: ["Dürbün", "The binoculars", "Lornetka"],
    g: hatirla("mazlum", ["Mazlum Davacı bu kez dilekçesiz geldi. Dürbünüyle gece otoparkta bir şey görmüş; söylemiyor. “Önce dokuz şikâyetimden biri kabul edilsin. Madde 3, fıkra b: karşılıklılık.” Dokuzun biri haklı: çöp konteyneri gerçekten onun penceresinin dibinde duruyor.", "This time Mazlum Davacı comes without a petition. Through his binoculars he saw something in the car park one night, and he won't say what. “First let one of my nine complaints be upheld. Article 3, clause b: reciprocity.” One of the nine is fair: the bin really does stand under his window.", "Tym razem Mazlum Davacı przychodzi bez podania. Przez lornetkę widział nocą coś na parkingu i nie chce powiedzieć co. „Najpierw niech jedna z moich dziewięciu skarg zostanie uznana. Artykuł 3, punkt b: wzajemność.” Jedna z dziewięciu jest słuszna: kontener naprawdę stoi pod jego oknem."], {
      dinledi: ["“Geçen sefer madde madde okudunuz. Usule uygundu.”", "“Last time you read it clause by clause. That was in order.”", "„Ostatnio przeczytał pan punkt po punkcie. Zgodnie z procedurą.”"],
      sira: ["“Yazılı cevabınız gelmedi. Kayda geçti.”", "“Your written answer never came. It is on record.”", "„Pańska odpowiedź na piśmie nie przyszła. Odnotowano.”"],
      kapi: ["“Kapıyı göstermiştiniz. Yine buradayım; kapı değişmedi.”", "“You showed me the door. Here I am again; the door has not changed.”", "„Pokazał mi pan drzwi. Jestem znowu; drzwi się nie zmieniły.”"],
    }),
    sec: [
      { id: "kazandir", ad: ["Konteyneri taşıt; bir davayı kazansın", "Have the bin moved; let him win one", "Każ przestawić kontener; niech jedną wygra"], etki: { kasa: -90, guven: { r4: -3 }, bil: 2 }, konuk: ["mazlum", 30, "kazandi"] },
      { id: "vazgecir", ad: ["Çay koy, şikâyetlerini geri çektir", "Pour tea and talk him out of them", "Nalej herbaty i namów, żeby je wycofał"], etki: { hepsi: 2 }, konuk: ["mazlum", 8, "vazgecti"] },
      { id: "mahkeme", ad: ["“Mahkemede görüşürüz” de", "Tell him: see you in court", "Powiedz: do zobaczenia w sądzie"], etki: { kasa: -60, guven: { r4: 4 } }, konuk: ["mazlum", -15, "mahkeme"] },
    ] },
  { id: "konuk-leyal-1", hafta: [4, 22], olasi: 3, kim: ["r1"], sart: sira("leyal", 1),
    b: ["Kimin köpeği?", "Whose dog?", "Czyj to pies?"],
    g: ["Sevim Teyze'nin kapısı aralık. İçeride, pencerenin önündeki yatakta kız kardeşi Leyal: “Kapının önünden bir köpek geçti. Bizim köpek değil. Kimin?” Sevim fısıldıyor: “İki gündür bunu soruyor. Bir de doktor diyorum, doktoru istemiyor.”", "Sevim's door is ajar. Inside, in the bed at the window, her sister Leyal: “A dog went past the door. Not our dog. Whose?” Sevim whispers: “She has been asking for two days. I say doctor, and a doctor she won't have.”", "Drzwi Sevim są uchylone. W środku, w łóżku przy oknie, jej siostra Leyal: „Pod drzwiami przeszedł pies. Nie nasz. Czyj?” Sevim szepcze: „Pyta o to od dwóch dni. Mówię: lekarz, a lekarza nie chce.”"],
    sec: [
      { id: "ogren", ad: ["Köpeğin sahibini öğrenip gel", "Find out whose dog it is and come back", "Dowiedz się, czyj to pies, i wróć"], etki: { guven: { r1: 4 } }, konuk: ["leyal", 25, "kopek"] },
      { id: "doktor", ad: ["Doktor çağıralım", "Call a doctor", "Wezwij lekarza"], etki: { kasa: -40, guven: { r1: 3 } }, konuk: ["leyal", -6, "doktor"] },
      { id: "bos", ad: ["Vaktim yok; Sevim Teyze idare eder", "No time; Sevim will manage", "Nie mam czasu; Sevim sobie poradzi"], etki: { guven: { r1: -4 } }, konuk: ["leyal", -4, "bos"] },
    ] },
  { id: "konuk-leyal-2", hafta: [13, 46], olasi: 3, kim: ["r1", "r9"], sart: sira("leyal", 2),
    b: ["Gri paltolu adam", "The man in the grey coat", "Człowiek w szarym płaszczu"],
    g: hatirla("leyal", ["Leyal Teyze üç gündür aynı adamı görüyor: gri paltolu, elinde metre, binaya bakıp not alıyor. Sakinler huzursuz: müteahhit mi, icra mı, hırsız mı?", "For three days Leyal has seen the same man: grey coat, a tape measure, looking up at the building and taking notes. The neighbours are uneasy: a developer, a bailiff, a burglar?", "Od trzech dni Leyal widzi tego samego człowieka: szary płaszcz, miarka w ręku, patrzy na dom i notuje. Sąsiedzi są niespokojni: deweloper, komornik, złodziej?"], {
      kopek: ["“Köpeği bulmuştunuz. Bunu da bulursunuz.”", "“You found out about the dog. You will find this out too.”", "„Z psem pan sobie poradził. Z tym też pan sobie poradzi.”"],
      doktor: ["“Doktor ‘bir şeyiniz yok’ dedi. İnanmadım; siz de inanmayın.”", "“The doctor said there is nothing wrong with me. I did not believe him; nor should you.”", "„Lekarz powiedział, że nic mi nie jest. Nie uwierzyłam; pan też niech nie wierzy.”"],
      bos: ["“Geçen sefer vaktiniz yoktu. Adamın var; üç gündür burada.”", "“Last time you had no time. The man has; he has been here three days.”", "„Ostatnio nie miał pan czasu. Ten człowiek ma; stoi tu trzeci dzień.”"],
    }),
    sec: [
      { id: "sor", ad: ["İn, adama kim olduğunu sor", "Go down and ask the man who he is", "Zejdź i zapytaj, kim jest"], etki: { hepsi: 2, bil: 1, guven: { r4: -3 } }, konuk: ["leyal", 30, "sordu"] },
      { id: "gruba", ad: ["Gruba yaz, herkes pencereye çıksın", "Write to the group; let everyone come to the windows", "Napisz na grupie; niech wszyscy wyjdą do okien"], etki: { hepsi: -1, guven: { r7: -3, r9: 3 } }, konuk: ["leyal", 8, "grup"] },
      { id: "perde", ad: ["Perdeyi çektir; görmezse sormaz", "Have the curtain drawn; unseen, unasked", "Każ zasłonić okno; nie zobaczy, nie zapyta"], etki: { guven: { r1: 3 } }, konuk: ["leyal", -15, "perde"] },
    ] },
  { id: "konuk-firuze-1", hafta: [5, 24], olasi: 3, kim: ["r13"], sart: sira("firuze", 1),
    b: ["Efendi yazıyor", "The master is writing", "Pan pisze"],
    g: ["Aidat makbuzu için Rıza Bey'in kapısını çaldınız. Kapıyı önlüklü bir kadın açtı: “Efendi yazı yazıyor. Yani uyuyor. Girmeyin.” Elinde kapağı mühürlü bir tencere. Makbuz imzalanacak; yemek de saatinde yenecek. İkisi aynı saate denk geliyor.", "You ring Rıza's bell about the dues receipt. A woman in an apron opens: “The master is writing. That is, asleep. Do not go in.” She holds a pot with a sealed lid. The receipt wants signing; dinner wants eating on time. Both fall at the same hour.", "Dzwonisz do Rızy w sprawie pokwitowania. Otwiera kobieta w fartuchu: „Pan pisze. To znaczy śpi. Proszę nie wchodzić.” W rękach trzyma garnek z zapieczętowaną pokrywką. Pokwitowanie trzeba podpisać, obiad trzeba zjeść o czasie. Jedno i drugie o tej samej godzinie."],
    sec: [
      { id: "bekle", ad: ["Yemekten sonra gelirim", "I'll come back after dinner", "Przyjdę po obiedzie"], etki: { guven: { r13: 3 } }, konuk: ["firuze", 25, "bekledi"] },
      { id: "birak", ad: ["Makbuzu ona bırak, o imzalatsın", "Leave the receipt with her to get signed", "Zostaw jej pokwitowanie do podpisu"], etki: { guven: { r13: 1 } }, konuk: ["firuze", 10, "birakti"] },
      { id: "uyandir", ad: ["İş iştir; Rıza Bey'i uyandır", "Business is business; wake Rıza", "Sprawa to sprawa; obudź Rızę"], etki: { guven: { r13: -4 } }, konuk: ["firuze", -10, "uyandirdi"] },
    ] },
  { id: "konuk-firuze-2", hafta: [14, 46], olasi: 3, kim: ["r10", "r13"], sart: sira("firuze", 2),
    b: ["Kuşkonmaz", "Asparagus", "Szparagi"],
    g: hatirla("firuze", ["Rıza Bey'in mutfağına bir çırak alınmış: Cemal Usta'nın yeğeni, yirmi yaşında. Firuze Kadın ona bir aydır yalnız kuşkonmaz ayıklatıyor; çocuğun parmakları yara içinde. Cemal Usta kapınızda: “Yönetici, bir şey de.”", "Rıza's kitchen has taken on an apprentice: Cemal's nephew, twenty years old. For a month Firuze has had him doing nothing but trimming asparagus; the boy's fingers are raw. Cemal is at your door: “Manager, say something.”", "Do kuchni Rızy przyjęto ucznia: bratanka Cemala, dwadzieścia lat. Od miesiąca Firuze każe mu tylko obierać szparagi; chłopak ma poranione palce. Cemal stoi pod twoimi drzwiami: „Zarządco, powiedz coś.”"], {
      bekledi: ["Firuze sizi görünce tencereyi indirdi: “Siz saat bilen adamsınız.”", "Seeing you, Firuze puts the pot down: “You are a man who can tell the time.”", "Na twój widok Firuze odstawia garnek: „Pan się zna na zegarku.”"],
      birakti: ["Firuze başını kaldırmadı: “Makbuz imzalandı. Ben imzalattım.”", "Firuze does not look up: “The receipt is signed. I saw to it.”", "Firuze nie podnosi głowy: „Pokwitowanie podpisane. Dopilnowałam.”"],
      uyandirdi: ["Firuze kaşığı bıraktı: “Efendiyi uyandıran sizdiniz. Unutmadım.”", "Firuze lays the spoon down: “It was you who woke the master. I have not forgotten.”", "Firuze odkłada łyżkę: „To pan obudził mojego pana. Nie zapomniałam.”"],
    }),
    sec: [
      { id: "konus", ad: ["Mutfakta konuş: çocuğa başka iş versin", "Talk to her in the kitchen: other work for the boy", "Porozmawiaj z nią w kuchni: inna praca dla chłopaka"], etki: { guven: { r10: 5, r13: -2 } }, konuk: ["firuze", 8, "konustu"] },
      { id: "cikar", ad: ["Çırağı mutfaktan al, Cemal Usta'nın yanına ver", "Take the boy out of the kitchen, give him to Cemal", "Zabierz chłopaka z kuchni, oddaj Cemalowi"], etki: { guven: { r10: 6, r13: -3 } }, konuk: ["firuze", -14, "aldi"] },
      { id: "karisma", ad: ["Mutfak onun; karışma", "It is her kitchen; stay out of it", "To jej kuchnia; nie wtrącaj się"], etki: { guven: { r10: -5, r13: 2 } }, konuk: ["firuze", 20, "karismadi"] },
    ] },
  { id: "konuk-cabbar-1", hafta: [3, 21], olasi: 3, kim: ["r12", "r7"], sart: sira("cabbar", 1),
    b: ["Bekçinin feneri", "The watchman's torch", "Latarka stróża"],
    g: ["Gece yarısı, bahçe kapısındaki kulübe. Cabbar Dede fenerini yüzünüze tuttu: “Geldi yine. Ayakkabıyı da çıkarmaz bu.” Şikâyeti hazır: Selin'in evinden müzik geliyor, saat on biri geçmiş. Selin ise bekçinin camına fenerle vurmasından şikâyetçi.", "Midnight, the hut at the garden gate. Cabbar Dede shines his torch in your face: “Here he is again. Never takes his shoes off, this one.” His complaint is ready: music from Selin's flat, and it is past eleven. Selin complains that the watchman raps on her window with his torch.", "Północ, budka przy bramie ogrodu. Cabbar Dede świeci ci latarką w twarz: „Znowu przyszedł. Butów to on nie zdejmie.” Skargę ma gotową: od Selin gra muzyka, a jest po jedenastej. Selin z kolei skarży się, że stróż stuka latarką w jej okno."],
    sec: [
      { id: "muzik", ad: ["Selin'e söyle, müziği kıssın", "Tell Selin to turn the music down", "Powiedz Selin, żeby ściszyła muzykę"], etki: { guven: { r12: -4, r7: 3 } }, konuk: ["cabbar", 25, "muzik"] },
      { id: "saat", ad: ["On bire kadar müzik; sonra fener", "Music until eleven; the torch after", "Muzyka do jedenastej; potem latarka"], etki: { guven: { r12: 1, r7: 1 } }, konuk: ["cabbar", 10, "saat"] },
      { id: "fener", ad: ["Bekçiye söyle, cama vurmasın", "Tell the watchman to leave the glass alone", "Powiedz stróżowi, żeby nie stukał w szybę"], etki: { guven: { r12: 4 } }, konuk: ["cabbar", -8, "fener"] },
    ] },
  { id: "konuk-cabbar-2", hafta: [12, 46], olasi: 3, kim: ["r8", "r12"], sart: sira("cabbar", 2),
    b: ["Pilsiz radyo", "The radio without batteries", "Radio bez baterii"],
    g: hatirla("cabbar", ["Cabbar Dede'nin kulübesindeki radyo kayıp. Otuz yıldır çalmayan, pilsiz bir radyo. “Çalındı! Bu gidişin sonu belli!” Öğrencilerin bahçesindeki fidanlar ise bu kurak ayda nasılsa yemyeşil. Barış itiraf etti: radyoyu tamir etmek için o almış. “Sürpriz yapacaktım.”", "The radio in Cabbar Dede's hut is gone. A radio without batteries that has not played for thirty years. “Stolen! We know where this ends!” Meanwhile the saplings in the students' garden are somehow green in this dry month. Barış owns up: he took the radio to mend it. “It was meant as a surprise.”", "Z budki Cabbara zniknęło radio. Bez baterii, nie gra od trzydziestu lat. „Ukradli! Wiadomo, jak to się skończy!” Tymczasem sadzonki w ogródku studentów są w tym suchym miesiącu jakimś cudem zielone. Barış się przyznaje: wziął radio do naprawy. „To miała być niespodzianka.”"], {
      muzik: ["Cabbar Dede size döndü: “Müziği kıstırmıştın. Bir işe yaradın.”", "Cabbar Dede turns to you: “You had the music turned down. You were of some use.”", "Cabbar Dede zwraca się do ciebie: „Kazałeś ściszyć muzykę. Na coś się przydałeś.”"],
      saat: ["Cabbar Dede size döndü: “On bir kuralın tutuyor. Şaşırdım.”", "Cabbar Dede turns to you: “Your eleven o'clock rule holds. I am surprised.”", "Cabbar Dede zwraca się do ciebie: „Twoja zasada jedenastej działa. Zdziwiłem się.”"],
      fener: ["Cabbar Dede size döndü: “Cama vurmayacakmışım. Vurmuyorum. Bakıyorum.”", "Cabbar Dede turns to you: “I was not to knock on the glass. I don't. I look.”", "Cabbar Dede zwraca się do ciebie: „Miałem nie stukać w szybę. Nie stukam. Patrzę.”"],
    }),
    sec: [
      { id: "geri", ad: ["Radyo tamir edilmeden geri verilsin", "Give the radio back unmended", "Niech radio wróci nienaprawione"], etki: { guven: { r8: -3 } }, konuk: ["cabbar", 20, "geri"] },
      { id: "tamir", ad: ["Tamir edilsin; pilini yönetim alsın", "Have it mended; the building buys the batteries", "Niech je naprawi; baterie kupi wspólnota"], etki: { kasa: -15, guven: { r8: 4, r12: 2 } }, konuk: ["cabbar", -10, "tamir"] },
      { id: "fidan", ad: ["Radyoyu bırak; fidanları kimin suladığını sor", "Never mind the radio; ask who waters the saplings", "Mniejsza o radio; zapytaj, kto podlewa sadzonki"], etki: { hepsi: 2, guven: { r12: 3 } }, konuk: ["cabbar", -6, "fidan"] },
    ] },
  { id: "konuk-bilal-1", hafta: [6, 25], olasi: 3, kim: ["r7", "r6"], sart: sira("bilal", 1),
    b: ["Onun adına", "On his behalf", "W jego imieniu"],
    g: ["Nuran Hoca'nın yeğeni Bilal merdivende yolunuzu kesti; ütülü gömlek, elinde bir liste. “Onun adına ben özür dilerim. O dilemez, biliyorsunuz.” Okan'ın aidatı iki aydır gecikmiş; Bilal “üzülerek” not almış. Listede dört komşunun daha adı var: kimin misafiri geç çıkmış, kim çöpü karıştırmış.", "Nuran's nephew Bilal stops you on the stairs: ironed shirt, a list in his hand. “I apologise on his behalf. He won't, as you know.” Okan is two months behind on his dues; Bilal has noted it “with regret”. Four more neighbours are on the list: whose guest left late, who went through the rubbish.", "Bratanek Nuran, Bilal, zatrzymuje cię na schodach: wyprasowana koszula, w ręku lista. „Przepraszam w jego imieniu. On tego nie zrobi, wie pan.” Okan zalega z opłatami od dwóch miesięcy; Bilal zanotował to „z przykrością”. Na liście jest jeszcze czworo sąsiadów: czyj gość wyszedł późno, kto grzebał w śmieciach."],
    sec: [
      { id: "al", ad: ["Listeyi al, teşekkür et", "Take the list and thank him", "Weź listę i podziękuj"], etki: { bil: 2, guven: { r6: -4, r7: 2 } }, konuk: ["bilal", 25, "aldi"] },
      { id: "okana", ad: ["Okan'la kendim konuşurum; liste sende kalsın", "I'll talk to Okan myself; keep your list", "Sam porozmawiam z Okanem; listę zatrzymaj"], etki: { guven: { r6: 2 } }, konuk: ["bilal", 6, "okan"] },
      { id: "yirt", ad: ["Listeyi önünde yırt", "Tear the list up in front of him", "Podrzyj listę na jego oczach"], etki: { hepsi: 1, guven: { r6: 3, r7: -3 } }, konuk: ["bilal", -12, "yirtti"] },
    ] },
  { id: "konuk-bilal-2", hafta: [15, 46], olasi: 3, kim: ["r6", "r9"], sart: sira("bilal", 2),
    b: ["Mühürlü mektup", "The sealed letter", "Zapieczętowany list"],
    g: hatirla("bilal", ["Okan'a noterden bir mektup gelmiş; üç haftadır Bilal'in cebinde. Fatma Teyze görmüş. Bilal sakin: “Posta kutusu kırıktı. Kaybolmasın diye aldım. Vermeyi unuttum; Okan adına üzülüyorum.” Mektup açılmamış görünüyor.", "A letter from the notary came for Okan; for three weeks it has been in Bilal's pocket. Fatma saw it. Bilal is calm: “The letterbox was broken. I took it so it wouldn't get lost. I forgot to hand it over; I am sorry on Okan's behalf.” The letter looks unopened.", "Do Okana przyszedł list od notariusza; od trzech tygodni leży w kieszeni Bilala. Fatma to widziała. Bilal jest spokojny: „Skrzynka była zepsuta. Wziąłem, żeby nie zginął. Zapomniałem oddać; przykro mi w imieniu Okana.” List wygląda na nieotwarty."], {
      aldi: ["“Listemi almıştınız. Bunu da size verebilirim; siz uygun görürsünüz.”", "“You took my list. I could give you this too; you will know best.”", "„Wziął pan moją listę. To też mogę panu dać; pan będzie wiedział najlepiej.”"],
      okan: ["“Okan'la kendiniz konuşacaktınız. Konuştunuz mu?”", "“You were going to talk to Okan yourself. Did you?”", "„Miał pan sam porozmawiać z Okanem. Rozmawiał pan?”"],
      yirtti: ["“Listemi yırtmıştınız. Bu yırtılmaz; mühürlü.”", "“You tore up my list. This cannot be torn; it is sealed.”", "„Podarł pan moją listę. Tego się nie podrze; jest zapieczętowane.”"],
    }),
    sec: [
      { id: "ver", ad: ["Mektubu şimdi, herkesin önünde Okan'a versin", "He hands it to Okan now, in front of everyone", "Niech odda list Okanowi teraz, przy wszystkich"], etki: { guven: { r6: 6, r7: -5, r9: 3 } }, konuk: ["bilal", -15, "verdi"] },
      { id: "sessiz", ad: ["Mektubu al, Okan'a sessizce sen ver", "Take the letter and give it to Okan quietly", "Weź list i oddaj go Okanowi po cichu"], etki: { guven: { r6: 4, r7: 2, r9: -2 } }, konuk: ["bilal", 20, "sessiz"] },
      { id: "kutu", ad: ["Posta kutusunu tamir ettir, konuyu kapat", "Have the letterbox mended and close the matter", "Każ naprawić skrzynkę i zamknij sprawę"], etki: { kasa: -25, guven: { r6: -3, r9: -3 } }, konuk: ["bilal", 6, "kutu"] },
    ] },
  { id: "konuk-gurkan-1", hafta: [4, 23], olasi: 3, kim: ["r3"], sart: sira("gurkan", 1),
    b: ["Beşe kurulu saat", "An alarm set for five", "Budzik nastawiony na piątą"],
    g: ["Elif Hanım kapınızda: arka odadaki kiracısı Gürkan bir haftadır çıkmıyor. Saati her sabah beşte çalıyor, uzun uzun; alt kat şikâyetçi. Kapıyı çaldınız. Arkadan bir ses: “Birazdan kalkıyorum. Söyleyin, birazdan.”", "Elif is at your door: Gürkan, the lodger in her back room, has not come out for a week. His alarm rings at five every morning, on and on; the floor below complains. You knock. A voice from behind the door: “I'm getting up in a moment. Tell them: in a moment.”", "Elif stoi pod twoimi drzwiami: Gürkan, lokator z tylnego pokoju, od tygodnia nie wychodzi. Budzik dzwoni co rano o piątej, długo; piętro niżej się skarży. Pukasz. Głos zza drzwi: „Zaraz wstaję. Proszę powiedzieć: zaraz.”"],
    sec: [
      { id: "otur", ad: ["Kapının önüne otur; kapı açılmadan konuş", "Sit down outside; talk through the closed door", "Usiądź pod drzwiami; rozmawiaj przez zamknięte"], etki: { guven: { r3: 3 } }, konuk: ["gurkan", 25, "oturdu"] },
      { id: "saat", ad: ["Saati kapatsın, o kadar", "Let him turn the alarm off; that is all", "Niech wyłączy budzik i tyle"], etki: { guven: { r3: 1, r2: 2 } }, konuk: ["gurkan", 4, "saat"] },
      { id: "anahtar", ad: ["Elif Hanım'ın yedek anahtarıyla aç", "Open it with Elif's spare key", "Otwórz zapasowym kluczem Elif"], etki: { guven: { r3: -3 } }, konuk: ["gurkan", -15, "acti"] },
    ] },
  { id: "konuk-gurkan-2", hafta: [13, 46], olasi: 3, kim: ["r3", "r0"], sart: sira("gurkan", 2),
    b: ["Maaş günü", "Payday", "Dzień wypłaty"],
    g: hatirla("gurkan", ["Gürkan'ın işyeri aramış: bir hafta daha gelmezse çıkışı verilecek. Babası aşağıda, Elif Hanım'ın salonunda oturuyor; borcun taksitini soruyor, oğlunu değil.", "Gürkan's firm has rung: one more week away and he is out. His father sits downstairs in Elif's front room, asking about the instalment on the debt, not about his son.", "Dzwonili z pracy Gürkana: jeszcze tydzień nieobecności i zwolnienie. Ojciec siedzi na dole, w salonie Elif; pyta o ratę długu, nie o syna."], {
      oturdu: ["Kapının arkasından: “Geçen gün oturmuştunuz. Sesinizi tanıdım.”", "From behind the door: “You sat here the other day. I know your voice.”", "Zza drzwi: „Siedział pan tu ostatnio. Poznaję głos.”"],
      saat: ["Kapının arkasından: “Saati kapattım. Dediğiniz gibi.”", "From behind the door: “I turned the alarm off. As you said.”", "Zza drzwi: „Wyłączyłem budzik. Tak jak pan mówił.”"],
      acti: ["Kapının arkasından: “Kapıyı açmıştınız. Kilidi değiştirmedim; gücüm yetmedi.”", "From behind the door: “You opened this door once. I did not change the lock; I hadn't the strength.”", "Zza drzwi: „Otworzył pan kiedyś te drzwi. Zamka nie wymieniłem; nie miałem siły.”"],
    }),
    sec: [
      { id: "isyeri", ad: ["İşyeriyle konuş: beş yılın izni, şimdi", "Ring his firm: five years of leave, now", "Zadzwoń do firmy: urlop za pięć lat, teraz"], etki: { guven: { r3: 3, r0: -2 } }, konuk: ["gurkan", 30, "izin"] },
      { id: "aile", ad: ["Babasını kapıya getir: önce oğlunu sorsun", "Bring the father to the door: let him ask after his son first", "Przyprowadź ojca pod drzwi: niech najpierw zapyta o syna"], etki: { guven: { r3: 2, r0: -3 } }, konuk: ["gurkan", 14, "aile"] },
      { id: "kira", ad: ["Elif Hanım'a söyle, yeni kiracı baksın", "Tell Elif to look for a new lodger", "Powiedz Elif, żeby szukała nowego lokatora"], etki: { guven: { r3: 4 } }, konuk: ["gurkan", -20, "kiraci"] },
    ] },
];

/** Writes a choice into the guest's memory: closeness, the last five things, the week. */
export function konukKarar(s, [id, fark, an]) {
  const k = ((s.apt.konuk ||= {})[id] ||= { adim: 0, g: 10, an: [], w: s.week });
  k.adim += 1;
  k.g = Math.max(0, Math.min(100, k.g + fark));
  k.an = k.an.concat(an).slice(-5);
  k.w = s.week;
  k.kirgin = fark < 0;
  s.apt.konukSon = s.week;
}

/** What a guest says this week: first what they remember, then news of the others, then themselves. */
export function konukSozu(s, id) {
  const k = kayit(s, id), P = KONUK[id];
  if (!k) return P.tanisma;
  const gecen = s.week - k.w;
  if (gecen <= 1) return P.an[k.an.at(-1)] || P.tanisma;
  if (k.g >= 60 && gecen === 3) return P.sir;
  const sira = [P.dedikodu[0], P.genel[0], P.genel[1], P.dedikodu[1], P.genel[2], P.genel[3], P.genel[4]];
  return sira[(gecen - 2) % sira.length];
}

/** The guests the manager has met, for the phone's Building page. */
export function konukListesi(s) {
  return Object.keys(KONUK).filter((id) => kayit(s, id)).map((id) => { const k = kayit(s, id); return { id, ad: KONUK[id].ad, rol: KONUK[id].rol, basamak: BASAMAK[basamak(k.g)], g: k.g, soz: konukSozu(s, id), kirgin: !!k.kirgin }; });
}
