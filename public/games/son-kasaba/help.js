/** Beginner guide for SON KÖY MANAGER. Polish: scripts/pl/screen/son-kasaba.json. */
export const HELP_SECTIONS = [
  {
    h: ["Amaç", "The goal"],
    p: [
      [
        "Köyün boşalıyor. 24 ay boyunca muhtarsın; okul, sağlık, iş ve yol ayakta kaldıkça insanlar kalır.",
        "Your village is emptying. You are its headman for 24 months; people stay as long as the school, the clinic, the jobs and the road hold up.",
      ],
      [
        "Yedi farklı son var. Nüfus, gençler, hizmetler, güven, bütçe, şirket kontrolü ve eşitsizlik birlikte belirler. “Köyün gidişatı” bugün bitse ne olacağını söyler.",
        "There are seven endings. Population, young people, services, trust, budget, company control and inequality decide together. “Where the village is heading” tells you how it would end today.",
      ],
    ],
  },
  {
    h: ["Köye bak", "Look at the village"],
    list: [
      [
        "Yanan pencere, evde birinin olduğunu gösterir. Işığı sönen evin insanları gitmiştir; boş ev zamanla çöker.",
        "A lit window means somebody is home. When a house goes dark, its people have left; an empty house falls apart with time.",
      ],
      [
        "Haritadaki işaretler binalardır. Halkanın rengi durumunu söyler: yeşil sağlam, beyaz idare eder, turuncu yıpranmış, kırmızı dökülüyor, gri kapalı.",
        "The pins on the map are the buildings. The ring tells their condition: green is sound, white will do, orange is worn, red is falling apart, grey is closed.",
      ],
      [
        "Bir binaya dokun: durumu, orada çalışan kişi ve o kapıda yapılacak işler açılır.",
        "Tap a building to see its condition, the person who works there and what can be done at that door.",
      ],
      [
        "Köy üç boyutlu açıldıysa sürükleyerek çevirebilir, tekerlekle ya da iki parmakla yaklaşabilirsin. “Manzara” düğmesi bütün panelleri kaldırır.",
        "Where the village opens in 3D you can drag to turn it and use the wheel or two fingers to come closer. “View” puts all panels aside.",
      ],
      [
        "Konuşma balonu bir taleptir. Son yanıt ayına kadar cevaplamazsan reddetmiş sayılırsın.",
        "A speech balloon is a request. If you do not answer by its last month, it counts as a refusal.",
      ],
    ],
  },
  {
    h: ["Bir ay nasıl geçer?", "How a month passes"],
    list: [
      [
        "Her ay 10 birim saha kapasiten var. İşler 1 ile 3 birim arası tutar; çoğu para da ister.",
        "You have 10 points of field capacity a month. A job takes 1 to 3 points; most cost money too.",
      ],
      [
        "En az 4 birimi boş bırakırsan gelecek ay 2 birim fazla alırsın. Ekibi 3 birime kadar zorlayabilirsin; her biri gelecek aydan düşer.",
        "Leave at least 4 points free and next month brings 2 more. You can stretch the crew by up to 3 points; each one comes off next month.",
      ],
      [
        "Ayı kapatınca gece olur: gelir, gider, göç ve yıpranma o gece işlenir. Bazı kararların sonucu birkaç ay sonra gelir.",
        "Closing the month brings the night: income, costs, migration and wear are settled then. Some decisions show their result a few months later.",
      ],
    ],
  },
  {
    h: ["Neyin neye bağlı olduğu", "What affects what"],
    list: [
      [
        "Kapalı bina para kazandırmaz; yalnız bakım gideri düşer, verdiği hizmet de durur.",
        "A closed building earns nothing; only its upkeep falls, and the service it gave stops.",
      ],
      [
        "Yama ucuzdur ama birkaç ay sonra geri döner ve bakım borcunu büyütür. Borç 20'yi geçince her ay para tutar, 40'ta arızalar başlar.",
        "A patch is cheap, but it comes back a few months later and grows the maintenance backlog. Above 20 the backlog costs money every month; at 40 things start to break.",
      ],
      [
        "Yatırımcı hızlı para ve iş getirir; karşılığında şirket kontrolü, kira ve aylık yük artar. Kontrol %55'e varırsa köy satılmış olur.",
        "An investor brings quick money and jobs; in return company control, rents and the monthly burden rise. At 55% control the village counts as sold.",
      ],
      [
        "Sana en az 35 güvenen iki grup ortak bakım kurabilir; binalar üç ay daha yavaş yıpranır.",
        "Two groups that trust you with at least 35 can share the maintenance; buildings wear more slowly for three months.",
      ],
    ],
  },
  {
    h: ["Telefon", "The phone"],
    p: [
      [
        "Üstteki Telefon'da mesajlar, rehber, harita, banka, araç pazarı, çekiliş, albüm, ay raporu ve manzara var. Talepleri mesajlardan da yanıtlayabilirsin. Traktör ve minibüs para da kazandırır; kamyonet ve tanker yalnızca hizmet verir. Çekiliş uzun vadede kaybettirir.",
        "The Phone at the top holds messages, contacts, the map, bank, vehicle market, draw, album, month report and the view. Requests can be answered from the messages too. The tractor and the minibus also earn money; the pickup and the tanker only serve. The draw loses money over time.",
      ],
    ],
  },
  {
    h: ["Sık yapılan hatalar", "Common mistakes"],
    list: [
      [
        "Bütçeyi denklemek için okulu ya da ocağı kapatmak. Gider düşer, aileler gider.",
        "Closing the school or the clinic to balance the budget. The costs go, and so do the families.",
      ],
      [
        "Bütün kapasiteyi her ay harcamak. Dinlenen ekip gelecek ay daha çok iş yapar.",
        "Spending all the capacity every month. A rested crew gets more done next month.",
      ],
      [
        "Her teklifi imzalamak. İlk imza nefes aldırır, üçüncüsü köyün sahibini değiştirir.",
        "Signing every offer. The first signature lets you breathe; the third changes who owns the village.",
      ],
    ],
  },
  {
    h: ["Albüm ve GIF", "Album and GIF"],
    p: [
      [
        "Kapanan her ay köyün bir resmini albüme ekler. Çubuğu kaydırıp geçmişe bakabilir, “24 ayda köyüm” GIF'ini yapıp paylaşabilirsin.",
        "Every closed month adds a picture of the village to the album. Drag the slider to look back, or make the “My village in 24 months” GIF and share it.",
      ],
    ],
  },
  {
    h: ["Kayıt", "Saving"],
    p: [
      [
        "Oyun her kararda kendiliğinden kaydedilir. Üç kayıt yeri birbirinden bağımsızdır; dolu bir yerin üzerine yazmadan önce sorulur.",
        "The game saves itself after every decision. The three slots are independent; you are asked before a full one is overwritten.",
      ],
    ],
  },
];
