/** Beginner guide for Apartman. Polish readers get these through scripts/pl/screen. */
export const HELP_SECTIONS = [
  {
    h: ["Amaç", "The goal"],
    p: [
      [
        "Bir apartmanın yöneticisisin. Kırk sekiz hafta sonra genel kurul var. O güne kadar binayı ayakta, kasayı dolu, komşuları yanında tut.",
        "You run an apartment building. The annual assembly is forty-eight weeks away. Until then keep the building standing, the box full and the neighbours on your side.",
      ],
      [
        "Yıl bitince karneni alırsın. Yönetim el değiştirirse karne erken gelir.",
        "When the year ends you get a report card. If you are voted out, it comes early.",
      ],
    ],
  },
  {
    h: ["Bir hafta nasıl geçer?", "How a week goes"],
    list: [
      [
        "Kapıda: Biri gelir, bir derdi vardır. Seçeneklerin yanındaki küçük yüzler kimin sevinip kimin kızacağını gösterir.",
        "At the door: somebody turns up with a problem. The small faces next to each choice show who will be pleased and who won't.",
      ],
      [
        "Akşamlar: Haftada üç akşamın var. Lambalar kalan akşamlarını gösterir.",
        "Evenings: you have three a week. The lamps show how many are left.",
      ],
      [
        "Toplantı: Haftada bir kere, bir mesele oylanır. Akşam harcamaz.",
        "The meeting: once a week, one matter goes to the vote. It costs no evening.",
      ],
      [
        "Haftayı kapat: Merdiven ışığı söner, pazar günü duvar gazetesi çıkar.",
        "Close the week: the stair light goes out and on Sunday the wall newspaper appears.",
      ],
    ],
  },
  {
    h: ["Akşamını nereye harcarsın?", "What to do with an evening"],
    list: [
      [
        "Dosya hazırla: O meselenin fiyatı yüzde on beş düşer, rakam isteyen komşular ikna olur.",
        "Prepare a file: that matter gets fifteen per cent cheaper and the number people come round.",
      ],
      [
        "Bir kapı çal: Çay iç, oy iste, söz ver ya da borcu taksite böl. Uğradığın komşunun ne oy vereceğini o hafta bilirsin.",
        "Knock on a door: have tea, ask for a vote, make a promise or split a debt into instalments. For that week you will know how that neighbour votes.",
      ],
      [
        "Gece turu: Karanlıkta altı ses duyulur, üçüne bakabilirsin. Erken yakalanan arıza masraf çıkarmaz.",
        "Night round: six sounds in the dark, time to check three. A fault caught early never becomes a bill.",
      ],
    ],
  },
  {
    h: ["Toplantıda ne oluyor?", "What happens at the meeting"],
    p: [
      [
        "Her meselenin kendi çözümleri var. Her çözümün altındaki çubuk oyları gösterir: yeşil evet, kırmızı hayır. Soru işaretliler tahmindir.",
        "Every matter has its own answers. The bar under each one shows the votes: green for yes, red for no. The ones with a question mark are guesses.",
      ],
    ],
    list: [
      [
        "Bir komşuya dokunup onu ikna etmeyi deneyebilirsin. Toplantı başına üç hakkın var.",
        "Tap a neighbour and try to win them over. You have three tries per meeting.",
      ],
      [
        "Eşit oy ret sayılır. Reddedilen mesele panoda kalır, bekledikçe gerilimi artar.",
        "A tie counts as a no. A rejected matter stays on the board and gets tenser the longer it waits.",
      ],
      [
        "Arabuluculuk, taraflar sana güveniyorsa tutar.",
        "Mediation only holds if both sides trust you.",
      ],
      [
        "Acil yetki: Tehlikeli bir arızayı oylamasız yaptırabilirsin. Yüzde yirmi pahalıdır ve bazı komşular kızar.",
        "Emergency powers: you can fix a dangerous fault without a vote. It costs twenty per cent more and some neighbours will mind.",
      ],
    ],
  },
  {
    h: ["Para ve bina", "Money and the building"],
    list: [
      [
        "Aidat her hafta kasaya girer. Işık, temizlik, sözleşmeler ve kışın yakıt kasadan çıkar.",
        "Dues come in every week. Light, cleaning, contracts and winter fuel go out.",
      ],
      [
        "Fiyatlar her dönem yüzde on artar. Aidatı ancak toplantı değiştirebilir.",
        "Prices rise ten per cent every season. Only a meeting can change the dues.",
      ],
      [
        "Sekiz sistem yıpranır. Çatı güzün, kazan kışın, elektrik yazın daha çabuk yorulur.",
        "Eight systems wear out. The roof suffers in autumn, the boiler in winter, the electrics in summer.",
      ],
      [
        "Ucuz yama birkaç hafta sonra geri dönebilir. Gerilimi beşe çıkan mesele krize döner.",
        "A cheap patch may come back in a few weeks. A matter whose tension reaches five turns into a crisis.",
      ],
    ],
  },
  {
    h: ["Sözler, rakip ve oylama", "Promises, rivals and votes"],
    list: [
      [
        "Verdiğin sözün süresi vardır. Tutarsan o komşu kolay kolay unutmaz, tutmazsan hiç unutmaz.",
        "A promise has a deadline. Keep it and that neighbour will remember; break it and they will never forget.",
      ],
      [
        "Güveni düşük ve sözü geçen biri yerine göz dikebilir. Beş imza toplarsa olağanüstü oylama olur.",
        "Somebody influential who has lost faith in you may want your job. Five signatures force an extraordinary vote.",
      ],
      [
        "On iki haftada bir güven oylaması var. İlk kaybında iki haftan olur, ikincide koltuk gider.",
        "There is a confidence vote every twelve weeks. Lose one and you get two weeks. Lose again and you are out.",
      ],
    ],
  },
  {
    h: ["Kayıt ve harita", "Saving and the map"],
    list: [
      [
        "Oyun kendi kendine kaydeder. Üç ayrı kayıt yerin var.",
        "The game saves itself. You have three separate slots.",
      ],
      [
        "Haritayı sürükleyerek döndür, tekerlekle ya da iki parmakla yakınlaş. Bir daireye dokunursan kapısı açılır.",
        "Drag to rotate the map, zoom with the wheel or two fingers. Tap a flat to go to its door.",
      ],
      [
        "Kabul edilen bazı kararlar siteye işler: iskele, güneş paneli, kedi evi, kale. Defterdeki listeden birine dokunursan kamera oraya gider.",
        "Some accepted decisions go up on the estate: scaffolding, solar panels, a cat house, goalposts. Tap one in the ledger and the camera goes there.",
      ],
      [
        "Harita cihazını yorarsa dişli simgesinden kaliteyi düşür ya da 2D plana geç.",
        "If the map is heavy for your device, lower the quality under the gear or switch to the 2D plan.",
      ],
    ],
  },
];
