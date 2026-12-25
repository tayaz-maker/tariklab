// Three lives. Every text in this folder is a pair: [Turkish, English]. Written for TarikLab; no real person, clinic or firm.
// Ids and names are those of the first edition, because older saves know them. Everybody here is an adult.
export const HAYATLAR = [
  {
    id: "ogretmen",
    ad: ["Edebiyat öğretmeni", "Literature teacher"],
    giris: [
      "Otuz bir yıl boyunca başkalarının cümlesini düzelttin. Kendi kitabın çekmecede, yarım.",
      "For thirty-one years you corrected other people's sentences. Your own book lies half-done in a drawer.",
    ],
    iste: ["okul", "the school"],
    bas: { b: 66, p: 24, h: 38, kin: 48, friend: 42, young: 46 },
    gider: 2.3,
    kisi: {
      kin: { ad: "Selma", yas: 55, rol: ["kız kardeşin", "your sister"], ne: ["emekli hemşire, emekli olmayan tek şeyi sesi", "a retired nurse; her voice never retired"], yuz: "selma" },
      friend: { ad: "Ferit", yas: 61, rol: ["eski meslektaşın", "your old colleague"], ne: ["tarihçi, dul, yalanı güzel söyler", "historian, widower, lies beautifully"], yuz: "ferit" },
      young: { ad: "Deniz", yas: 24, rol: ["yeğenin", "your niece"], ne: ["Sokhane'de barmen, annesine göre garson", "bartender at Sokhane; a waitress, if her mother asks"], yuz: "deniz-yegen" },
    },
  },
  {
    id: "usta",
    ad: ["Saat ustası", "Watchmaker"],
    giris: [
      "Kırk yıl herkesin saatini kurdun. Kendininkine bakan hekim yüz gün dedi.",
      "For forty years you set everybody's watch. The doctor who looked at yours said a hundred days.",
    ],
    iste: ["dükkân", "the shop"],
    bas: { b: 60, p: 20, h: 48, kin: 34, friend: 56, young: 50 },
    gider: 2.1,
    kisi: {
      kin: { ad: "Kerem", yas: 36, rol: ["oğlun", "your son"], ne: ["başka şehirde mühendis, telefonu hep şarjda", "an engineer in another city; his phone is always charging"], yuz: "kerem" },
      friend: { ad: "Rıza", yas: 68, rol: ["karşı dükkândaki komşun", "your neighbour across the arcade"], ne: ["tuhafiyeci; çarşının haberini iğneden önce o bilir", "haberdasher; hears the news before the needles do"], yuz: "riza" },
      young: { ad: "Elif", yas: 23, rol: ["çırağın", "your apprentice"], ne: ["az konuşur, saatten iyi anlar, insandan anlamaya çalışır", "says little, knows clocks, is working on people"], yuz: "elif" },
    },
  },
  {
    id: "cevirmen",
    ad: ["Çevirmen", "Translator"],
    giris: [
      "Hayatını başkalarının cümlelerini taşıyarak geçirdin. Kendi söylemen gerekenler birikti.",
      "You spent your life carrying other people's sentences. The ones you owe have piled up.",
    ],
    iste: ["yayınevi", "the publisher"],
    bas: { b: 70, p: 15, h: 32, kin: 54, friend: 26, young: 40 },
    gider: 2.2,
    kisi: {
      kin: { ad: "Hayriye", yas: 79, rol: ["annen", "your mother"], ne: ["her şeyi unutur, işine geleni hatırlar", "forgets everything except what suits her"], yuz: "hayriye" },
      friend: { ad: "Can", yas: 49, rol: ["eski dostun", "your old friend"], ne: ["bir zamanlar aynı grupta çaldınız; on dokuz yıldır konuşmuyorsunuz", "you once played in the same band; you have not spoken for nineteen years"], yuz: "can" },
      young: { ad: "İpek", yas: 26, rol: ["editörün", "your editor"], ne: ["staja geldi, yayınevini yönetiyor, kimse fark etmedi", "came as an intern, runs the place, nobody has noticed"], yuz: "ipek" },
    },
  },
];
