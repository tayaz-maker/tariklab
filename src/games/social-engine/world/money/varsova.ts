// Living in Warsaw, in its own money of 2017: what rooms are let for, what a month in the school's hostel costs, what is said when a contract is signed over a
// border, when an employer writes a letter for the office for foreigners, when somebody in a green uniform asks for papers, and when the tax office gives
// something back. The rules are in sim/money/varsova.ts; where the figures come from is in docs/social-engine/KURESEL.md.

/** What each size is called there. The first is a room in somebody else's flat, or a bed in the hostel. */
export const ODALAR = ["Ortak evde bir oda", "Giriş kat 1+1", "Ferah 2+1", "Geniş 3+1", "Avluya bakan 2+1"];
/** Złoty a month where a district costs what Kadıköy does (world/turkiye.ts): 2.500 for a furnished flat of two rooms in the middle of town. */
export const KIRA_ZL = [850, 1900, 2700, 3900, 2200];
/** The hostel of the school: in which quarter, which of its five homes, a month for its own students and for anybody else. */
export const YURT = { semt: "mokotow", tier: 0, ad: "Yurtta bir oda", ogrenci: 480, konuk: 900 };
/** A van does not cross four borders for a sofa: what is in the boxes goes on a pallet. Lira. */
export const PALET = 2400;
/** What changing one's money costs, once each way. */
export const MAKAS = 0.01;

export const TASIN = {
  not: "Kira zloty ile yazılır; yılda bir, Polonya’nın zammı kadar artar. Depozito ve komisyon birer aylık.",
  sinir: "Kamyonet sınır geçmez: imzayı atınca ev o gün senin, kutuların paletle iki haftada gelir. Paran da evinle taşınır, bankan çevirir. Dükkânın, tayfan ve dostların yerinde kalır.",
  imza: ["“Podpis,” dedi, parmağını satıra koydu. Üç yere imza attın, dördüncüsünü o attırdı.", "Sözleşme iki dilde. İkisini de anlamadın ama kira aynı yazıyordu.", "Sayaçların fotoğrafını çektiniz. O da seni çekti, sözleşme için."],
  donus: ["Ev sahibi kimliğine baktı, sonra bavuluna. “Hoş geldin,” dedi. “Orası soğuk muydu?”", "Kontrat tek sayfa. Dördüncü maddeyi elle eklemiş: apartman kapısını çarpma."],
  para: "Evin artık {yer}. Hesabın ve cüzdanın {para} oldu; makas {n}.",
  palet: "Paletin geldi. Kutular kapının önünde, bir tanesinde başka bir ülkenin çıkartması var.",
  dost: ["Dükkâna geldim, seni sordum. “Taşındı,” dediler. İnsan bir haber verir. Hadi hayırlısı, kazak giy.", "Kapındaki isim hâlâ duruyor. Sökmedim. Sen de sökme.", "Gitmişsin. Çayı iki koydum, birini ben içtim. Yaz arada."],
  es: "Eşin bavulu kapıya koydu, içine baktı, geri çekildi. “Bir ülke bu. Önce aramız düzelsin,” dedi.",
  zam: "Merhaba. Sözleşmenin yılı doldu. Yeni kira {n}. Rakamı istatistik kurumu buldu, ben yalnız yuvarladım.",
  yurt: ["Yurt müdürlüğü: öğrenciliğin bitmiş, oda konuk ücretine döndü: ayda {n}. Ütü odasının anahtarı da bizde kalsın.", "Yurt müdürlüğü: öğrenci kaydın görünüyor. Oda ayda {n}. Ütü odası perşembe."],
};
/** Why a contract is not to be had. */
export const KONTRAT = { orada: "imza orada atılır", hakyok: "kalma hakkın yok", kisa: "kısa vizeyle kontrat yok", ogrenci: "yalnız öğrencisine", kredi: "yurt dışına kredi yok",
  tapu: "Noter, alım vergisi ve komisyon yüzde 4; fiyat zloty ile, peşin." };

export const IS = {
  /** The offer, to whoever may not work there yet. */
  teklif: 'Ama kâğıdın yok." Kızmadı, tespit etti. "Mektup yazarım, onunla Yabancılar Dairesi\'ne gidersin. Kart gelene kadar yerin durur."',
  mektup: "Sözleşme mektubu al, kartı bekle",
  kacak: "Kâğıtsız, elden {n} · yakalanırsan sınır dışı",
  aldin: "Mektup cebinde. Yabancılar Dairesi’nde “Çalışma ve oturum” için onu isteyecekler; {t} gününe kadar yerin duruyor.",
  geldi: "Kart gelmiş, duydum. Bu şehirde kart haberi karttan önce gelir. {t} gününe kadar uğra, önlüğün asılı.",
  basla: "Mektubu geri aldı, dosyaya koydu, dosyayı rafa koydu. “Yarın,” dedi.",
  soz: "yerin duruyor, kartını bekliyor",
  dil: "{s} Lehçe istiyor",
  bitti: "İşin bitti, ona bağlı oturumun da: {t} gününe kadar vaktin var. Yeni sözleşme, yeni dosya.",
  haksiz: "Kartının günü geçmiş. Ben yazdım, defter kabul etmedi. Yenilenince gel.",
  baskin: "Yeşil üniformalı iki kişi önce menüye, sonra sana baktı. Belge sordular. Ceza {n}, iş bitti, {t} gününe kadar ülkeden çıkacaksın; bir yıl giriş yasağı. Patronun önlüğünü katladı.",
  hak: "Çalışma hakkı",
};
/** The yearly declaration: what a month without a wage gives back, in złoty, before 2022 and from then on, as the sum everybody may earn untaxed was raised. */
export const PIT = {
  ay: [46.33, 300],
  /** What has been taken a month out of a plain wage, more than which nobody is given back. */
  kesilen: [115, 130],
  iade: "Vergi dairesi: {y} beyanın hazır, kendi kendini doldurmuş. {a} ay çalışmışsın, kalan ayların vergisi geri: {n}.",
  genc: "Vergi dairesi: yirmi altı yaşına kadar maaşından gelir vergisi kesilmeyecek. Tebrikler, gençmişsin.",
};
