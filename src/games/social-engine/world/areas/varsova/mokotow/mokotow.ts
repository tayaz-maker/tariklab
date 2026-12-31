// MOKOTÓW · Yurt odası bir kişilik. Çarşamba akşamları dokuz kişilik.
// Yön: north up. The east face of the avenue is shown front-on. Two street bands compress the distances south to Narbutta and Służewiec.
// Sıra: Pole Mokotowskie > al. Niepodległości > SGH G > garden and library > A > Wiśniowa > Puławska > Gołębnik > Pałac Szustra
// Tanınan: Rakowiecka, Sanktuarium św. Andrzeja Boboli, Pole Mokotowskie, aleja Niepodległości, SGH, Biblioteka SGH, Rakowiecka 37, Kino Iluzjon, Plac Unii Lubelskiej, Służewiec, Domaniewska, Puławska, Królikarnia, Park Morskie Oko, Gołębnik, Pałac Szustra
// Kaynak: www.sgh.waw.pl/en/architectural-accessibility-sgh
// Kaynak: www.sgh.waw.pl/en/campus-history
// Kaynak: www.sgh.waw.pl/budynek-a-wirtualne-muzeum-sgh
// Kaynak: www.sgh.waw.pl/budynek-biblioteki-wirtualne-muzeum-sgh
// Kaynak: www.gov.pl/web/nauka/nowoczesne-centrum-przestrzeni-innowacyjnej-sgh-juz-otwarte
// Kaynak: tramwajdowilanowa.pl/tramwaje-pojechaly-rakowiecka/
// Kaynak: mwfc.pl/lokacja/kladka-przy-al-niepodleglosci-warszawa/
// Kaynak: zzw.waw.pl/nasze-tereny/parki/park-pole-mokotowskie/
// Kaynak: rakowiecka37.pl/en/accessibility-statement/
// Kaynak: www.fina.gov.pl/wynajem-przestrzeni-fina/kino-iluzjon-ul-narbutta-50a/
// Kaynak: zabytek.pl/pl/obiekty/g-225501
// Kaynak: www.ade.niaiu.pl/files/2022-03/poradnik-mokotow-prev.pdf
// Kaynak: www.openstreetmap.org/#map=15/52.2050/21.0111
// Kaynak: zdm.waw.pl/miejski-system-informacji/obszary-msi/dzielnica-mokotow/
// Kaynak: gazeta.sgh.waw.pl/sites/gazeta.sgh.waw.pl/files/Galerie/PDF/329_09_2016_wrzesien_2016_specjalny.pdf#page=3
// Kaynak: www.sgh.waw.pl/kampus
// Kaynak: www.iwaw.pl/obiekt.php?id=pole-mokotowskie
// Kaynak: www.warszawskie-mozaiki.pl/2015/12/willa-pawa-mackiewicza-narbutta-30.html
// Kaynak: zabytek.pl/pl/obiekty/g-262844
// Kaynak: www.sgh.waw.pl/gmach-glowny-wirtualne-muzeum-sgh
// Kaynak: commons.wikimedia.org/wiki/File:Szkoła_Główna_Handlowa_w_Warszawie_2016.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Aula_Spadochronowa_SGH_05.JPG
// Kaynak: commons.wikimedia.org/wiki/File:Biblioteka_SGH_od_strony_al._Niepodległości_2019.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Saint_Andrew_Bobola_Sanctuary_in_Warsaw_1.jpg
// Kaynak: commons.wikimedia.org/wiki/File:DS_Sabinki_śnieg.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Warszawa-Pałac_Szustra_pn.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Warsaw_-_Krolikarnia_palace_%28front%29.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Mordor,_Służew,_Warsaw,_Poland.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Zespół_pałacu_Szustra_gołębnik_z_bramą_od_ulicy,_1780.JPG
// Kaynak: commons.wikimedia.org/wiki/File:Mokotow_Field_in_Warsaw01.jpg
// Kaynak: commons.wikimedia.org/wiki/File:PoleMokotowskie.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Gmach_Główny.jpg
// Kaynak: warsawnow.pl/kawa-warszawie-spacer-morskie-oko-okolice/
// Kaynak: adaptcity.pl/dzien-ziemi-adaptcity/
// Kaynak: commons.wikimedia.org/wiki/Category%3AMetro_Pole_Mokotowskie_bus_and_tram_stop
// Kaynak: commons.wikimedia.org/wiki/File%3APole_Mokotowskie_-_DSCF6595.jpg
// Kaynak: www.sgh.waw.pl/sgh-kontakt
// Kaynak: infrastruktura.um.warszawa.pl/archiwum/sites/infrastruktura.um.warszawa.pl/files/mokotow_mapa.pdf#page=1
// Kaynak: metro.waw.pl/wp-content/uploads/2024/08/RR2023.pdf#page=27
// Kaynak: architektura.um.warszawa.pl/documents/12025039/46066525/Mapa_Mokotow_2022.pdf/9bd1f7fa-8157-d4ea-6a42-8723eb54ec8e?t=1653987508633#page=1
// Kaynak: www.krolikarnia.mnw.art.pl/wizyta/
// Kaynak: pdf.euro.savills.co.uk/poland/offices-and-warehouses/savills-report--sluzewiec-eng-28-06-2017.pdf#page=26
// Kaynak: bobola.jezuici.pl/patron/dzieje-relikwii/
// Kaynak: www.sgh.waw.pl/kontakt-i-lokalizacja-biblioteka-sgh
// Kaynak: commons.wikimedia.org/wiki/File%3ACzytelnia_G%C5%82owna_Biblioteki_SGH_w_Warszawie_2023a.jpg
// Kaynak: mapa.um.warszawa.pl/
import { hm } from "../../../../core/time.ts";
import { SIX, WEEK, an } from "../../../kisi.ts";
import { bakkal, cayOcagi, daire, dukkan, lokanta } from "../../../oda.ts";
import { halk } from "../../halk.ts";
import type { Semt } from "../../semt.ts";
import { ev } from "../evler.yapilar.ts";
import { msi } from "../ortak.yapilar.ts";
import { EV_SAHIBI, HALK, KEDILER, SOHBET, SOYLENTI, YOLDA } from "./mokotow.halk.ts";
import { HIKAYELER } from "./mokotow.hikayeler.ts";
import { MEKANLAR } from "./mokotow.mekanlar.ts";
import { MULK } from "./mokotow.mulk.ts";
import { YAPILAR } from "./mokotow.yapilar.ts";

import { KAMPUS } from "./kampus.yapilar.ts";
import { POLE } from "./pole.yapilar.ts";
import { STARY } from "./stary.yapilar.ts";
import { ULICE, narbutta, pawilon } from "./ulice.yapilar.ts";

const znaki = msi("STARY MOKOTÓW", [
  [17.9, 9.2, "POLE", "MOKOTOWSKIE", "FILTRY"],
  [23.4, 9.4, "ULICA", "RAKOWIECKA"],
  [29.4, 9.45, "ALEJA", "NIEPODLEGŁOŚCI"],
  [57.7, 9.7, "ULICA", "RAKOWIECKA"],
  [98.4, 9.3, "ULICA", "PUŁAWSKA"],
  [107.2, 9.7, "PARK", "MORSKIE OKO"],
  [4.3, 25, "ULICA", "DOMANIEWSKA", "SŁUŻEWIEC"],
  [14, 25, "ULICA", "WOŁOSKA", "WIERZBNO"],
  [29.7, 25, "ALEJA", "NIEPODLEGŁOŚCI"],
  [48.4, 25, "ULICA", "LUDWIKA NARBUTTA"],
  [78, 25, "ULICA", "WIŚNIOWA"],
  [95.3, 25, "ULICA", "PUŁAWSKA", "WIERZBNO"],
]);

const yer: Omit<Semt, "kisiler" | "kadinlar" | "bekar" | "own" | "bio" | "kediler"> = {
  on: "mok.",
  plan: {
    sea: false,
    ground: [
      [0, 3, 120, 26, "ALLEY"], [0, 3, 38, 9, "GRASS"], [0, 13, 10, 20, "GRASS"],
      [15, 3, 17, 9, "PLAZA"], [16, 4, 38, 5, "PLAZA"], [2, 8, 16, 9, "PLAZA"],
      [18, 6, 23, 7, "ALLEY"], [17, 7, 19, 8, "ALLEY"], [22, 5, 24, 6, "ALLEY"],
      [25, 3, 35, 20, "PLAZA"], [26, 5, 34, 9, "ALLEY"], [29, 14, 31, 19, "GRASS"],
      [36, 7, 50, 9, "PLAZA"], [50, 3, 60, 9, "GRASS"], [51, 6, 52, 9, "PLAZA"], [51, 8, 60, 9, "PLAZA"],
      [39, 13, 57, 20, "GRASS"], [47, 16, 52, 20, "PLAZA"], [39, 13, 40, 20, "ALLEY"],
      [73, 17, 79, 20, "GRASS"], [76, 17, 77, 20, "PLAZA"], [94, 3, 99, 20, "PLAZA"],
      [99, 3, 120, 9, "GRASS"], [99, 8, 119, 9, "PLAZA"], [108, 6, 109, 9, "PLAZA"],
      [0, 9, 120, 13, "COBBLE"], [0, 20, 120, 26, "COBBLE"],
      // A passage from the south pavement into the residential courtyard.
      [98, 26, 120, 34, "ALLEY"], [98, 30, 105, 34, "GRASS"], [97, 26, 98, 34, "COBBLE"], [113, 26, 114, 34, "COBBLE"],
    ],
    buildings: [
      { id: "mok.karakol", name: "Rakowiecka Karakolu", x0: 69, y0: 4, x1: 72, y1: 9, floors: 3 },
      { id: "mok.buk", name: "Kayın Evi", x0: 48, y0: 17, x1: 51, y1: 20, floors: 3, res: [49, 20] },
      { id: "mok.kosciol", name: "Sanktuarium św. Andrzeja Boboli", x0: 9, y0: 14, x1: 18, y1: 20, floors: 4 },
      { id: "mok.yurt", name: "Sabinki Öğrenci Yurdu", x0: 18, y0: 14, x1: 26, y1: 20, floors: 5, res: [20, 20], venue: true, door: { out: [22, 20], in: [22, 19] } },
      { id: "mok.tamir", name: "Radyo Tamiri Lehim", x0: 34, y0: 14, x1: 39, y1: 20, floors: 2, res: [34, 20], venue: true, door: { out: [36, 20], in: [36, 19] } },
      { id: "mok.tugla", name: "Tuğla Kamienica", x0: 62, y0: 14, x1: 68, y1: 20, floors: 4, res: [63, 20], venue: true, door: { out: [65, 20], in: [65, 19] } },
      { id: "mok.firin", name: "Fırın Altı Buçuk", x0: 68, y0: 14, x1: 73, y1: 20, floors: 2, res: [69, 20], venue: true, door: { out: [70, 20], in: [70, 19] } },
      { id: "mok.sgh", name: "SGH Varşova Ekonomi Okulu", x0: 36, y0: 3, x1: 50, y1: 7, floors: 4, res: [43, 7], venue: true, door: { out: [43, 7], in: [43, 6] } },
      { id: "mok.kutuphane", name: "SGH Kütüphanesi", x0: 50, y0: 3, x1: 60, y1: 6, floors: 4, res: [51, 6], venue: true, door: { out: [51, 6], in: [51, 5] } },
      { id: "mok.tenis", name: "Tenis Kulübü Toprak", x0: 57, y0: 14, x1: 62, y1: 20, floors: 2, res: [58, 20], venue: true, door: { out: [59, 20], in: [59, 19] } },
      { id: "mok.brzoza", name: "Huş Apartmanı", x0: 54, y0: 17, x1: 57, y1: 20, floors: 4, res: [55, 20] },
      { id: "mok.sube", name: "Yeşil Merdiven İş Hanı", x0: 72, y0: 3, x1: 77, y1: 9, floors: 5, res: [73, 9], venue: true, door: { out: [74, 9], in: [74, 8] } },
      { id: "mok.kres", name: "Anaokulu Kirpi", x0: 104, y0: 26, x1: 107, y1: 29, floors: 3, res: [105, 29] },
      { id: "mok.bar", name: "Bar Çim Saat", x0: 91, y0: 16, x1: 94, y1: 20, floors: 2, res: [92, 20] },
      { id: "mok.eczane", name: "Kestane Eczanesi", x0: 107, y0: 26, x1: 113, y1: 32, floors: 3, res: [109, 32], venue: true, door: { out: [109, 32], in: [109, 31] } },
      { id: "mok.klinik", name: "Mokotów Polikliniği", x0: 108, y0: 14, x1: 114, y1: 20, floors: 4, res: [112, 20], venue: true, door: { out: [112, 20], in: [112, 19] } },
      { id: "mok.blok", name: "Puławska Bloğu", residential: true, x0: 114, y0: 26, x1: 120, y1: 32, floors: 10, res: [116, 32], venue: true, door: { out: [116, 32], in: [116, 31] } },
      { id: "mok.ofis", name: "Domaniewska Ofisleri", x0: 1, y0: 14, x1: 6, y1: 20, floors: 5, res: [3, 20] },
      { id: "mok.levha", name: "Büyük Levha Blok", x0: 101, y0: 26, x1: 104, y1: 29, floors: 7, res: [102, 29] },
      { id: "mok.market", name: "Market Kavanoz", x0: 90, y0: 3, x1: 96, y1: 9, floors: 3, res: [91, 9], venue: true, door: { out: [93, 9], in: [93, 8] } },
      { id: "mok.sutbari", name: "Süt Barı Kepçe", x0: 77, y0: 3, x1: 84, y1: 9, floors: 2, res: [78, 9], venue: true, door: { out: [80, 9], in: [80, 8] } },
      { id: "mok.bisiklet", name: "Bisikletçi Jant", x0: 79, y0: 14, x1: 84, y1: 20, floors: 2, res: [80, 20], venue: true, door: { out: [81, 20], in: [81, 19] } },
      { id: "mok.mulk", name: "Bisiklet Atölyesi", x0: 84, y0: 14, x1: 91, y1: 20, floors: 2, res: [87, 20] },
      { id: "mok.kahve", name: "Kafe Virgül", x0: 84, y0: 3, x1: 90, y1: 9, floors: 2, res: [85, 9], venue: true, door: { out: [87, 9], in: [87, 8] } },
      { id: "mok.muze", name: "Królikarnia", x0: 96, y0: 14, x1: 108, y1: 20, floors: 3, res: [102, 20] },
      { id: "mok.sosna", name: "Çam Konutu", x0: 98, y0: 26, x1: 101, y1: 29, floors: 4, res: [99, 29] },
      { id: "mok.yeni", name: "Yeni Site", residential: true, x0: 114, y0: 14, x1: 120, y1: 20, floors: 3, res: [118, 20], venue: true, door: { out: [118, 20], in: [118, 19] } },
      { id: "mok.gotyk", name: "Gołębnik", x0: 99, y0: 4, x1: 107, y1: 8, floors: 3 },
      { id: "mok.szuster", name: "Pałac Szustra", x0: 110, y0: 3, x1: 120, y1: 7, floors: 3 },
      { id: "mok.villa", name: "Bahçeli Villa", x0: 73, y0: 14, x1: 79, y1: 17, floors: 2, res: [76, 17] },
      { id: "mok.a", name: "SGH · Kampüs · Budynek A", x0: 60, y0: 5, x1: 69, y1: 9, floors: 4 },
      { id: "mok.mur", name: "Muzeum · Rakowiecka 37", x0: 44, y0: 13, x1: 57, y1: 16, floors: 2 },
      { id: "mok.iluzjon", name: "Kino Iluzjon · Sinema", x0: 39, y0: 17, x1: 47, y1: 20, floors: 2 },
    ],
    odalar: [
      dukkan("berber", 114, 14, 6),
      dukkan("saglik", 108, 14, 6),
      dukkan("eczane", 107, 26, 6),
      dukkan("terzi", 114, 26, 6),
      daire("mok.yurt", 19, 14),
      dukkan("tamir", 34, 14, 5, "elektrik"),
      dukkan("firin", 68, 14, 5, "shelf"),
      daire("mok.tugla", 62, 14),
      dukkan("tenis", 57, 14, 5, "giysi"),
      dukkan("sube", 72, 3, 5, "kutu"),
      bakkal(90, 3),
      lokanta(77, 3),
      dukkan("bisiklet", 79, 14, 5, "bisiklet"),
      cayOcagi(84, 3),
      // The gallery follows the courtyard. Keep the stair and the two central aisles open.
      { props: [["aula", 36, 3], ["table", 38, 5], ["stool", 39, 5], ["table", 47, 5], ["stool", 46, 5], ["books", 49, 3]] },
      { props: [["czytelnia", 50, 3], ["table", 54, 4], ["chair", 55, 4], ["table", 56, 4], ["chair", 57, 4], ["books", 59, 3]] },
    ],
    props: [
      ["mal", 114, 18, 206], ["mal", 114, 16, 207],
      ["mal", 108, 19, 203], ["mal", 109, 19, 204], ["mal", 113, 14, 207],
      ["mal", 107, 30, 206], ["mal", 111, 26, 207],
      ["mal", 114, 29, 207],
      ["tree", 98, 31, 2], ["tree", 104, 32, 3], ["planter", 100, 32, 0], ["bikes", 118, 33],
      ["pump", 115, 20], ["bikes", 20, 24], ["crate", 2, 24, 1],
      ["tree", 1, 4, 1], ["tree", 2, 7, 2], ["tree", 14, 6, 0], ["tree", 13, 3, 3],
      ["tree", 17, 3, 2], ["tree", 19, 7, 1], ["tree", 22, 7, 3], ["tree", 24, 3, 1],
      ["tree", 35, 3, 3], ["tree", 34, 5, 0], ["tree", 35, 6, 1], ["tree", 7, 15, 3], ["tree", 8, 18, 1],
      ["tree", 59, 7, 1], ["tree", 50, 7, 2], ["tree", 107, 4, 1], ["tree", 109, 4, 3], ["tree", 119, 8, 2],
      ["tree", 73, 18, 2], ["tree", 78, 19, 1], ["tree", 101, 32, 0],
      ["tree", 18, 24, 3], ["tree", 32, 24, 2], ["tree", 53, 24, 0], ["tree", 63, 24, 2],
      ["tree", 90, 24, 0], ["tree", 102, 24, 3], ["tree", 117, 24, 2],
      ["fridge", 18, 14], ["shelf", 25, 14, 1], ["table", 19, 16], ["stool", 20, 16],
      ["rug", 36, 17], ["crate", 34, 18, 0], ["planter", 38, 19, 0], ["rug", 59, 17], ["crate", 57, 18, 1],
      ["planter", 61, 19, 1], ["rug", 74, 6], ["crate", 72, 7, 2], ["planter", 76, 8, 2],
    ],
    benches: [
      ["b0", 12, 8, "y"], ["b1", 22, 24, "y"], ["b2", 34, 24, "y"], ["b3", 26, 19, "y"],
      ["b4", 17, 7, "y"], ["b5", 58, 7, "y"], ["b6", 105, 8, "y"], ["b7", 110, 24, "y"],
    ],
    tables: [
      ["sofra0", "teaOut", "ttable", 81, 24, "x"], ["sofra1", "teaOut", "ttable", 85, 24, "x"],
    ],
    spots: [
      ["w.sebze", "work", 89.5, 9.5, 0, 1], ["w.bufe", "work", 14.5, 9.5, 0, 1],
      ["feed", "feed", 108.5, 7.5, 0, 1], ["meet0", "meet", 10.5, 8.5, 1, 0],
      ["meet1", "meet", 17.5, 12.5, -1, 0], ["meet2", "meet", 51.5, 8.5, 1, 0], ["meet3", "meet", 53.5, 8.5, -1, 0],
      ["meet4", "meet", 56.5, 8.5, 1, 0], ["meet5", "meet", 94.5, 17.5, -1, 0], ["meet6", "meet", 109.5, 7.5, 1, 0],
      ["meet7", "meet", 113.5, 8.5, -1, 0],
    ],
    solid: [
      [6, 3, 12, 4], [5, 4, 12, 5], [4, 5, 13, 6], [3, 6, 13, 7], [3, 7, 11, 8], [3, 8, 9, 9],
      [23, 7, 26, 8], [32, 13, 35, 14], [36, 7, 41, 8], [47, 7, 48, 8], [40, 13, 44, 16],
      [107, 5, 110, 6], [5, 24, 8, 25],
    ],
    lamps: [
      [3, 12.9], [12, 12.9], [20, 12.9], [24, 12.9], [36, 12.9], [58, 12.9], [69, 12.9],
      [81, 12.9], [96, 12.9], [104, 12.9], [117, 12.9], [6, 23.9], [18, 23.9], [23, 23.9], [32, 23.9],
      [46, 23.9], [54.4, 23.9], [63, 23.9], [76, 23.9], [86, 23.9], [98, 23.9], [109, 23.9], [117, 23.9],
    ],
    services: [
      { id: "karakol", label: "Rakowiecka Karakoluna gir", x: 70.5, y: 9.5 },
      { id: "sube", label: "Şube · Yeşil Merdiven İş Hanı", x: 75.5, y: 6.5 },
      { id: "benzin", label: "Pompaya yanaş · Doğu çıkışı", x: 116.5, y: 20.5 },
      { id: "ibadet", label: "Sanktuarium św. Andrzeja Boboli · İbadet et", x: 13.5, y: 20.5 },
      { id: "berber", label: "Yeni Site Berberi · Tıraş ol", x: 118.5, y: 17.5 },
      { id: "eczane", label: "Kestane Eczanesi · İlaç al", x: 109.5, y: 32.5 },
      { id: "saglik", label: "Mokotów Polikliniği · Muayene ol", x: 112.5, y: 20.5 },
      { id: "terzi", label: "Puławska Terzisi · Ölçü ver", x: 118.5, y: 29.5 },
      { id: "atm", label: "Bankamatik · İş hanı", x: 76.5, y: 9.5 },
      { id: "atm", label: "Bankamatik · Wołoska", x: 15.5, y: 9.5 },
      { id: "saglik", label: "Mokotów Polikliniği · Muayene sırası", x: 112.5, y: 17.5 },
      { id: "eczane", label: "Kestane Eczanesi · İlaç tezgâhı", x: 111.5, y: 29.5 },
    ],
    homes: ["mok.yurt", "mok.tugla", "mok.tugla", "mok.tugla", "mok.tugla"],
    bins: [[14, 12], [27, 12], [62, 12], [108, 12], [17, 24], [73, 24], [108, 24]],

    stroll: [
      [4, 11], [11, 11], [19, 11], [27, 11], [35, 11], [42, 11], [49, 11], [56, 11], [64, 11], [71, 11],
      [79, 11], [86, 11], [94, 11], [102, 11], [110, 11], [116, 11], [116, 22], [109, 22], [101, 22], [94, 22],
      [87, 22], [79, 22], [72, 22], [65, 22], [58, 22], [51, 22], [44, 22], [37, 22], [30, 22], [23, 22],
      [16, 22], [9, 22], [4, 22],
    ],
    routes: {
      sweep: [[4, 11], [19, 11], [35, 11], [49, 11], [64, 11], [79, 11], [94, 11], [110, 11], [116, 22], [101, 22], [87, 22], [72, 22], [58, 22], [44, 22], [30, 22], [16, 22], [4, 22]],
      devriye: [[4, 10], [9, 22], [23, 22], [37, 22], [51, 22], [65, 22], [79, 22], [94, 22], [109, 22], [116, 11], [102, 11], [86, 11], [71, 11], [56, 11], [42, 11], [27, 11], [11, 11]],
      posta: [[4, 11], [27, 11], [42, 11], [49, 11], [71, 11], [79, 11], [94, 11], [116, 11], [101, 22], [87, 22], [79, 22], [58, 22], [51, 22], [37, 22], [16, 22]],
    },
    naps: [[11.5, 8.5], [54.5, 7.5], [96.5, 12.5], [56.5, 8.5], [107.5, 7.5]],
    hours: {
      "mok.yeni": [540, 1170], "mok.klinik": [540, 1170], "mok.eczane": [540, 1140], "mok.blok": [570, 1110],
      "mok.sgh": [360, 1320], "mok.kutuphane": [480, 1200],
      cay: [450, 960], bakkal: [360, 1200], lokanta: [420, 960],
      "mok.tamir": [540, 1020], "mok.tenis": [480, 1020], "mok.sube": [480, 1200], "mok.market": [360, 1200],
      "mok.sutbari": [420, 960], "mok.kahve": [450, 960], "mok.bisiklet": [600, 1080], "mok.firin": [390, 720],
    },
    boxes: [
      { id: "mok.bankamatik", ad: "Bankamatiğin", x: 76.5, y: 9, yon: 0, r: 3.4, kimin: "" },
      { id: "mok.goz", ad: "Şubenin üst katındaki büronun", x: 72.4, y: 9, yon: 0, r: 4, kimin: "" },
      { id: "mok.durakgoz", ad: "Durağın yanındaki direğin", x: 32.9, y: 13.1, yon: 2, r: 3.8, kimin: "" },
    ],
    names: [
      [0, 3, 26, 9, "Pole Mokotowskie"], [26, 3, 34, 26, "Aleja Niepodległości"],
      [34, 3, 69, 9, "SGH · Ogrody Rektorskie"], [96, 3, 99, 13, "Puławska"], [94, 13, 96, 26, "Puławska"],
      [99, 3, 120, 13, "Park Morskie Oko"], [0, 9, 96, 13, "Rakowiecka"],
      [0, 13, 7, 26, "Służewiec · Domaniewska"], [7, 13, 9, 26, "Wołoska"],
      [9, 13, 18, 20, "Rakowiecka · Św. Andrzeja Boboli"], [18, 13, 26, 21, "Sabinki"],
      [40, 13, 57, 17, "Rakowiecka 37"], [39, 17, 48, 21, "Skwer Antoniego Słonimskiego"],
      [76, 13, 79, 26, "Wiśniowa"], [9, 17, 94, 26, "Ludwika Narbutta"],
      [96, 13, 108, 26, "Królikarnia"], [108, 13, 120, 26, "Park Arkadia"],
      [0, 0, 120, 36, "Mokotów"],
    ],
    // The new eastern link carries line 19. The western track continues to the sanctuary.
    hat: { yeni: true, duraklar: [[8.5, "Rakowiecka-Sanktuarium"], [20.5, "Kielecka"], [37.5, "Metro Pole Mokotowskie"], [65.5, "Mokotów-Ratusz"], [94.5, "Rakowiecka"]],
      soz: "Metro Pole Mokotowskie. Cam tepenin altında sınav, öbür yanda çimlerde son tekrar." },
    park: { arabalar: [[25.3, 23.35, 0], [52, 23.1, 0], [82, 23.15, 0], [112.6, 23.1, 0]], motorlar: [[5.5, 23.3, 0], [96, 23.25, 0], [105, 23.4, 0]] },
    trafik: [[31, 11, 22, 1], [59, 13, 22, 1]],
    look: {
      houses: {
        "mok.a": { wall: "#cc9e85", trim: "#ecc9a9", roof: "flat", top: "#985f51", anit: "pavyonA" },
        "mok.mur": { wall: "#b4a394", trim: "#bdaca1", roof: "flat", top: "#6b6062", anit: "rakowiecka" },
        "mok.iluzjon": { wall: "#dcdac4", trim: "#efddce", roof: "flat", top: "#848789", anit: "iluzjon" },
        "mok.karakol": { wall: "#c0d5e9", trim: "#fff3da", roof: "flat", top: "#416499", sign: ["POLICJA", "#123b90", "#fffdf5"], goods: "plain" },
        "mok.buk": { wall: "#e4c99e", trim: "#fff3da", roof: "flat", top: "#906452", anit: "buk" },
        "mok.kosciol": { wall: "#a98c7e", trim: "#fff3da", roof: "flat", top: "#553948", anit: "kosciol" },
        "mok.yurt": { wall: "#ddd4bf", trim: "#fff3da", roof: "flat", top: "#766977", anit: "akademik" },
        "mok.tamir": { wall: "#b8a999", trim: "#fff3da", roof: "flat", top: "#744e4e", sign: ["SERWIS RADIA", "#324352", "#ffd395"], awning: ["#744e4e", "#fff3da"], goods: "makine" },
        "mok.tugla": { wall: "#e3b480", trim: "#fff3da", roof: "flat", top: "#994f44", sign: ["POKÓJ", "#6c3952", "#ffecd2"], balcony: true, shutter: "#994f44" },
        "mok.firin": { wall: "#d5cfcd", trim: "#fff3da", roof: "flat", top: "#767687", sign: ["PIEKARNIA", "#4a3461", "#fbe1f1"], awning: ["#767687", "#fff3da"], goods: "bread", chimney: true },
        "mok.sgh": { wall: "#c6ccaa", trim: "#fff3da", roof: "flat", top: "#585965", anit: "sgh" },
        "mok.kutuphane": { wall: "#cfada5", trim: "#fff3da", roof: "flat", top: "#5f5363", anit: "biblioteka" },
        "mok.tenis": { wall: "#bbcbd1", trim: "#fff3da", roof: "flat", top: "#415974", sign: ["KORTY", "#264565", "#aef4ff"], goods: "cloth" },
        "mok.brzoza": { wall: "#e4c99e", trim: "#fff3da", roof: "flat", top: "#906452", anit: "brzoza" },
        "mok.sube": { wall: "#a98c7e", trim: "#fff3da", roof: "flat", top: "#553948", sign: ["BIURA", "#6e2f3e", "#fff8cd"], goods: "plain" },
        "mok.kres": { wall: "#ddd4bf", trim: "#fff3da", roof: "flat", top: "#766977", anit: "jez" },
        "mok.bar": { wall: "#b8a999", trim: "#fff3da", roof: "flat", top: "#744e4e", sign: ["TRAWA", "#324352", "#ffd395"], awning: ["#744e4e", "#fff3da"], goods: "tea", chimney: true },
        "mok.eczane": { wall: "#b7ddd7", trim: "#fff3da", roof: "flat", top: "#378b91", anit: "apteka" },
        "mok.klinik": { wall: "#d5cfcd", trim: "#fff3da", roof: "flat", top: "#767687", anit: "klinika" },
        "mok.blok": { wall: "#c6ccaa", trim: "#fff3da", roof: "flat", top: "#585965", anit: "blok" },
        "mok.ofis": { wall: "#cfada5", trim: "#fff3da", roof: "flat", top: "#5f5363", anit: "mordor" },
        "mok.levha": { wall: "#bbcbd1", trim: "#fff3da", roof: "flat", top: "#415974", anit: "plyta" },
        "mok.market": { wall: "#e4c99e", trim: "#fff3da", roof: "flat", top: "#906452", sign: ["SPOŻYWCZY", "#334669", "#ffeabb"], awning: ["#906452", "#fff3da"], goods: "food", chimney: true },
        "mok.sutbari": { wall: "#a98c7e", trim: "#fff3da", roof: "flat", top: "#553948", sign: ["BAR MLECZNY", "#6e2f3e", "#fff8cd"], awning: ["#553948", "#fff3da"], goods: "food", chimney: true },
        "mok.bisiklet": { wall: "#ddd4bf", trim: "#fff3da", roof: "flat", top: "#766977", sign: ["ROWERY", "#34304c", "#ffe3a1"], goods: "tools" },
        "mok.mulk": { wall: "#b8a999", trim: "#fff3da", roof: "flat", top: "#744e4e", anit: "mulk" },
        "mok.kahve": { wall: "#e3b480", trim: "#fff3da", roof: "flat", top: "#994f44", sign: ["PRZECINEK", "#6c3952", "#ffecd2"], awning: ["#994f44", "#fff3da"], goods: "tea", chimney: true },
        "mok.muze": { wall: "#d5cfcd", trim: "#fff3da", roof: "flat", top: "#767687", anit: "krolikarnia" },
        "mok.sosna": { wall: "#c6ccaa", trim: "#fff3da", roof: "flat", top: "#585965", anit: "sosna" },
        "mok.yeni": { wall: "#cfada5", trim: "#fff3da", roof: "flat", top: "#5f5363", anit: "nowy" },
        "mok.gotyk": { wall: "#bbcbd1", trim: "#fff3da", roof: "flat", top: "#415974", anit: "gotyk" },
        "mok.szuster": { wall: "#e4c99e", trim: "#fff3da", roof: "flat", top: "#906452", anit: "szuster" },
        "mok.villa": { wall: "#a98c7e", trim: "#fff3da", roof: "flat", top: "#553948", anit: "willa" },
      },
      floors: {
        "mok.yeni": ["#7e5246", "#bd8b67"],
        "mok.klinik": ["#87babe", "#d1dfd1"],
        "mok.eczane": ["#86aa97", "#d2d8b2"],
        "mok.blok": ["#6d495f", "#a37b73"],
        "mok.sgh": ["#d2ccc4", "#e5dfce"], "mok.kutuphane": ["#c79257", "#ca995c"],
        "mok.yurt": ["#cca46f", "#995643"], "mok.firin": ["#c79056", "#e1c07a"],
        "mok.tamir": ["#78474e", "#915960"],
        "mok.tugla": ["#edb562", "#ab4431"],
        "mok.tenis": ["#80a398", "#d7e6b6"],
        "mok.sube": ["#ce8760", "#bb6d51"],
        "mok.market": ["#45587c", "#667990"],
        "mok.sutbari": ["#894f4d", "#e5b581"],
        "mok.bisiklet": ["#7faca7", "#d5d9b3"],
        "mok.kahve": ["#b08862", "#996449"],
      },
      tones: {
        walk: ["#d9dbcb", "#ddd2be", "#cbc7c1"], walkJ: "#a0968b", road: "#505861", roadD: "#384450",
        plaza: ["#ddd8b6", "#f1e2bc", "#e0d2c3", "#afc4bc"], plazaJ: "#8e9382",
        grass: ["#6da45c", "#72a265", "#92b665"], alley: ["#bbb4a8", "#cec6b2", "#d7c2b0"], alleyJ: "#827e78",
      },
      resimler: {
        ...YAPILAR, ...KAMPUS, ...STARY, ...POLE, ...ULICE, ...znaki.resimler,
        aleja: { ...ULICE.aleja, oy: -44 }, pulawska: { ...ULICE.pulawska, oy: -44 },
        pavyonS: { ...KAMPUS.pavyonS, oy: -108 },
        rogatki: { ...STARY.rogatki, ox: -100, oy: -134 },
        mur: { ...STARY.mur, oy: -86 },
        buk: narbutta("#d2b999", "#8d7267", 3),
        brzoza: narbutta("#efe9d5", "#9e8d7f", 3),
        blok: ev("panel", 6, 2, 2, "KRAWIEC"),
        plyta: ev("panel", 3, 1, 0),
        sosna: narbutta("#efe0c5", "#97705e"),
        nowy: ev("yeni", 6, 4, 1, "FRYZJER"),
        apteka: ev("modern", 6, 2, 1, "APTEKA"),
        klinika: ev("mdm", 6, 4, 0, "KLINIKA"),
        jez: pawilon("JEŻ", "#a14f46", 21),
        sebze: {
          w: 27, h: 17, ox: -12, oy: -14, sh: [13, 15, 13, 2],
          ciz: [
            ["blok", 1, 3, 25, 12, "#825743"], ["r", 2, 4, 23, 6, "#463438"],
            ["e", 5, 6, 3, 3, "#87c859"], ["e", 9, 5, 3, 3, "#559d50"], ["e", 6, 8, 3, 2, "#379467"],
            ["r", 12, 4, 1, 6, "#d8ad6a"], ["e", 16, 6, 2, 2, "#ff7846"], ["e", 20, 5, 2, 2, "#ed5750"],
            ["e", 23, 8, 2, 2, "#f87744"], ["e", 18, 8, 2, 2, "#c63546"], ["r", 2, 11, 23, 2, "#ebb569"],
          ],
        },
        sundurma: {
          w: 66, h: 42, ox: 0, oy: -42, sh: [33, 39, 32, 3],
          ciz: [
            ["blok", 5, 9, 54, 26, "#5d6763"], ["r", 7, 11, 32, 18, "#76aeba"], ["r", 8, 12, 30, 16, "#528297"],
            ["l", 9, 20, 15, 13, "#a3d5d1"], ["l", 11, 22, 19, 13, "#a3d5d1"], ["r", 23, 11, 2, 20, "#5d6763"],
            ["blok", 41, 12, 15, 20, "#fae4b6"], ["r", 45, 16, 2, 13, "#b91f39"], ["r", 44, 18, 8, 1, "#3d5171"], ["r", 44, 23, 7, 1, "#3d5171"],
            ["r", 5, 25, 2, 15, "#172a41"], ["r", 57, 26, 2, 14, "#172a41"], ["blok", 10, 31, 25, 5, "#c57a48"],
            ["blok", 2, 2, 62, 10, "#b91f39"], ["harf", 9, 3, "POLE", "#fffeca"],
          ],
          gece: [["r", 6, 11, 50, 1, "#9fefff"]], parlak: [[3, 2, 60, 9], [41, 12, 15, 20]], projektor: [[24, 21, 36, "#82dcec"]],
        },
        merdiven: {
          w: 68, h: 51, ox: 0, oy: -51, sh: [34, 46, 32, 4],
          ciz: [
            ["blok", 2, 27, 64, 21, "#777282"], ["r", 7, 28, 54, 19, "#211d3c"],
            ["r", 8, 32, 52, 1, "#4c465d"], ["r", 8, 36, 52, 2, "#6f677e"], ["r", 8, 41, 52, 2, "#938899"], ["r", 7, 45, 54, 2, "#b4b4b1"],
            ["r", 9, 11, 3, 19, "#43364a"], ["r", 56, 11, 3, 19, "#43364a"], ["levha", 34, 4, "M1", "#b72239", "#fff8ec"],
            ["l", 5, 18, 5, 39, "#cad4db"], ["l", 62, 18, 62, 39, "#cad4db"], ["l", 5, 18, 62, 18, "#d4ddd9"],
            ["l", 34, 36, 34, 49, "#ffe288"], ["l", 35, 36, 35, 49, "#978a59"],
          ],
          gece: [["r", 9, 27, 50, 2, "#ffe597"], ["r", 12, 36, 45, 1, "#c28a65"]],
          parlak: [[3, 3, 60, 13]], projektor: [[34, 32, 40, "#ffc290"]],
        },
      },

      levhalar: znaki.levhalar,
      yazilar: { bufe: "PRASA" },
      araclar: [
        { k: "araba", x: 37.6, y: 7.81, a: 0, col: 2 },
        { k: "araba", x: 39.8, y: 7.81, a: 0, col: 5 },
      ],
      decor: [
        { k: "koru", x: 0, y: 2.96 }, { k: "koru", x: 12, y: 2.96 }, { k: "koru", x: 24, y: 2.91 },
        { k: "narodowa", x: 17.8, y: 2.99 }, { k: "staw", x: 8, y: 6 },
        { k: "aleja", x: 30, y: 2.93 }, { k: "poludnie", x: 30, y: 13 }, { k: "kladka", x: 30, y: 4 },
        { k: "pulawska", x: 97.5, y: 2.93 }, { k: "tor", x: 95, y: 13 },
        { k: "merdiven", x: 22.9, y: 8 }, { k: "merdiven", x: 32.5, y: 8.5 },
        { k: "sundurma", x: 31.8, y: 14 }, { k: "parking", x: 36, y: 7 }, { k: "pompka", x: 47.5, y: 8.5 },
        { k: "koc", x: 54.1, y: 8.45 }, { k: "serwis", x: 17.3, y: 5.9 }, { k: "stol", x: 107, y: 6 },
        { k: "sebze", x: 88.8, y: 9.9 }, { k: "kioskm", x: 13.3, y: 9 }, { k: "busik", x: 4.7, y: 25 },
        { k: "pavyonS", x: 50.95, y: 2.99 }, { k: "rogatki", x: 97.2, y: 3.1 }, { k: "mur", x: 40, y: 16 },
        { k: "rabat", x: 52.8, y: 7.2 }, { k: "rabat", x: 56.7, y: 7.4 }, { k: "rowery", x: 37.5, y: 25 },
        { k: "plot", x: 73.2, y: 19.9 }, { k: "plot", x: 77, y: 19.9 },
        { k: "pas", x: 29, y: 9 }, { k: "pas", x: 29, y: 20 },
        { k: "pas", x: 96.35, y: 9 }, { k: "pas", x: 94, y: 20 }, { k: "pas", x: 7.35, y: 20 },
        ...znaki.decor,
        { k: "flowers", x: 58.2, y: 8.7, a: 1 }, { k: "flowers", x: 85, y: 25, a: 2 },
        { k: "pot", x: 83.4, y: 9.64, a: 0 }, { k: "notice", x: 77.24, y: 9.64, a: 1 },
        { k: "pot", x: 90.24, y: 19.64, a: 0 }, { k: "notice", x: 25.24, y: 20.64, a: 0 },
        { k: "board", x: 57.24, y: 20.64, a: 0 }, { k: "pot", x: 67.24, y: 20.64, a: 1 },
        { k: "notice", x: 72.84, y: 20.64, a: 1 }, { k: "board", x: 83.24, y: 20.64, a: 0 },
      ],
      flags: [[63, 25.5, 3, "isik"], [85, 25.5, 3, "isik"]],
      birds: [108, 7],
      short: {
        "mok.a": "SGH A", "mok.iluzjon": "Iluzjon", "mok.mur": "Rakowiecka 37",
        "mok.karakol": "Karakol", "mok.buk": "Buk", "mok.kosciol": "Kilise", "mok.yurt": "Sabinki",
        "mok.tamir": "Radyo", "mok.tugla": "Kamienica", "mok.firin": "Fırın", "mok.sgh": "SGH",
        "mok.kutuphane": "Kütüphane", "mok.tenis": "Kort", "mok.brzoza": "Brzoza", "mok.sube": "Han",
        "mok.kres": "Kreş", "mok.bar": "Bar", "mok.eczane": "Eczane", "mok.klinik": "Klinik",
        "mok.blok": "Terzi", "mok.ofis": "Mordor", "mok.levha": "Levha", "mok.market": "Market",
        "mok.sutbari": "Süt barı", "mok.bisiklet": "Jant", "mok.mulk": "Atölye", "mok.kahve": "Kafe",
        "mok.muze": "Müze", "mok.sosna": "Sosna", "mok.yeni": "Berber", "mok.gotyk": "Kule",
        "mok.szuster": "Saray", "mok.villa": "Villa",
      },
      labels: [[3, 22, "Służewiec"], [10, 9, "Pole"], [19, 11, "Rakowiecka"],
        [54, 8, "Ogrody"], [95, 11, "Puławska"], [108, 9, "Morskie Oko"]],
    },
  },
  mekanlar: MEKANLAR, mulk: MULK,
  kapilar: [
    { tur: "durak", ad: "Pole Mokotowskie · Rakowiecka", x: 30.5, y: 14.5 },
    { tur: "metro", ad: "Pole Mokotowskie · M1", x: 41.5, y: 7.5 },
  ],
  imza: {
    yer: "Bir yanda yurdun açık pencereleri, bir yanda kimsenin açamadığı ofis camları.",
    ses: "kütüphanede sayfa hışırtısı, çimde gitar teli, yokuştan çıkan bisiklette zincir sesi",
    hava: "yağmurdan sonra kiremitten toprak, yurdun kat mutfağından dereotu kokusu",
    gun: "sekizde servis durur, öğleye doğru çimlerin üstü ceket dolar",
    gecim: "bir oda için üç maaş bordrosu, iki arkadaş ve bir kefil konuşuluyor",
  },
  bilir: ["sahaf", "heykel", "çınar"],
  ibadet: { hristiyan: "Sanktuarium św. Andrzeja Boboli" },
  karakol: {
    masa: "Bir bisiklet sepeti, bir eldiven, bir de ağzına kadar dolu kalemlik. Nöbetçi, “Koca bir dönemi burada unuttular,” dedi.",
    cikis: "Memur sokağı çizdi. Kâğıdın arkasında yarım bırakılmış bir sudoku var.",
  },
  kose: {
    yer: "arka sahanlık", tayfa: "Geç Kalanlar", reis: "Tek Kollu Saat", renk: "#634c88", at: [85.5, 11.5], kuvvet: 3,
    look: [{ skin: 0, hair: 3, style: 1, top: 4, bottom: 2, build: 1, extra: 1 }, { skin: 1, hair: 2, style: 3, top: 4, bottom: 1, build: 0, extra: 8 }],
    soz: {
      tanimaz: "Elindeki saatin tek ibresi var. “Seni kaçta bekliyorlardı?”",
      selam: [
        "Servisin mi kaçtı?",
        "Birini mi bekledin?",
        "Zil yukarıda.",
      ],
      dost: [
        "Geç otur, kenar kuru.",
        "Kimin termosu kaldı sende?",
        "Aç şu haritayı da bakalım.",
      ],
      cay: "Termosun kapağını bardak yaptınız. “Şekeri yok ama daha sıcak.”",
      nobet: "Sahanlıkta beklerken servis kaçtı. O günün fazlası taksiye gitti.",
      yendi: "Elinde kalan saat, üç dakika sonra durdu. Tamir parasını da sen verdin.",
      yenildi: "Sahanlık boş. Kırılan kilidi ödeyip işine geç kaldın.",
      senin: "Anahtar sende. Uyku yok. Sabah ücretinden de oldun.",
      geldi: "Geç Kalanlar son servisten indi, masanın iki yanına dağıldı.",
      aldi: "Tek Kollu Saat cebinden bozuklukları çıkardı. “Şunu bir de sen say.”",
    },
  },
  isler: [
    {
      id: "mok.tabak", way: "hizmet", name: "Süt Barı Kepçe", at: "Süt Barı Kepçe’de", x: 80.5, y: 9.5, boss: "mok.dariusz", mate: "mok.wiesia",
      from: hm(7), to: hm(16), days: SIX, tired: 35, eats: true, open: 54,
      rungs: [{ title: "Mutfak yardımcısı", pay: 1720, weeks: 0 }, { title: "Aşçı", pay: 2100, weeks: 14, need: ["irade", 4] }, { title: "Mutfak şefi", pay: 2950, weeks: 48, need: ["zihin", 5] }],
      card: "Sabah yedide süt barının önlüğünü bağla. İlk dersten önce sıcak kahvaltı, öğlen pancar çorbası. Wiesia’nın elinde bir tebeşir, sattıkça siliyor.",
      anlar: [
        an("krep", "Bir masaya on dört lorlu krep lazım. Dariusz ilkini tadımlık diye ayırdı. Tepside on üç tane kaldı.",
          ["Dariusz’la bir tava daha yap", null, "Dariusz yenisini pişirirken sen lorları paylaştırdın. Tadımlık ikinize de yetti.", "n3 b2"],
          ["Kalan hamurla bir tane de sen çevir", ["irade", 4], "Krep havada bir tur atıp tavaya indi. Dariusz aynı hareketi görmeye yeniden hamur getirdi.", "n6 m3", "Yarısı kıvrıldı. Dariusz tadımlıkları ikiye çıkardı.", "n-1 e-2"]),
        an("fihrist", "Öğle sırası kapıya dayandı. SGH’den bir grup, on iki siparişi bir deftere yazıp tek seferde getirmiş. Sayfanın arkasında denklem var.",
          ["Aynı yemekleri çizgi çizgi say", ["zihin", 4], "Her sıra tam bir tepsi tuttu. Öğrencilerden biri defteri geri isteyip yöntemini kopyaladı.", "n6 a2", "Bir çorba eksik. Son satırın altını defterin çizgisi sanmışsın.", "n-2 e-3"],
          ["Wiesia okusun, sen tabakları çıkar", null, "İş bölümü tuttu. Son satırda ikinize birden teşekkür yazıyormuş.", "n3 a3"]),
        an("kavanoz", "Biri boş bir kavanoz getirdi. Ev arkadaşı pankek istemiş, yolu da uzun. “Reçelini buna koysanız, hamuru ıslanmasın.”",
          ["Kapağına bir peçete bağla", null, "Kavanozu iki eliyle taşıdı. Çatalı unutup döndüğünde peçete hâlâ bembeyazdı.", "n2 i2"],
          ["Küçük paket kaplarını getir", ["sokak", 4], "Reçelle kremayı ayırdın. Arkadaki iki masadan daha paket istediler.", "n6 b2", "Kapların hepsi çorba boyu. Reçel dibinde bir türlü görünmedi.", "n-1 e-2"]),
        an("tertip", "Öğlen en dip masadan sekiz ayrı anahtar çıktı. Herkes kendi yurduna dönmüş, kimse daha odasına varmamış.",
          ["Masayı ayırıp Wiesia’yla sırala", null, "İlk dönen kendi anahtarını tanıdı. Diğerlerinin sahiplerini aramaya başladı.", "n3 a2 e-2"],
          ["Grubu pencereye yetişip çağır", ["karizma", 5], "“Klucze! Anahtarlar!” Sekiz el birden ceplere gitti.", "n6 i2", "Anahtarı cebinde olan iki kişi döndü. Öbürlerini bir süre beklediniz.", "n-1 e-4"]),
      ],
    },
    {
      id: "mok.jant", way: "zanaat", name: "Bisikletçi Jant", at: "Bisikletçi Jant’ta", x: 81.5, y: 20.5, boss: "mok.michal", mate: { name: "Kalfa", look: { skin: 1, hair: 4, style: 2, top: 9, bottom: 2, build: 0, extra: 8 } },
      from: hm(10), to: hm(18), days: SIX, tired: 33, open: 42, small: true,
      rungs: [{ title: "Bisikletçi çırağı", pay: 1800, weeks: 0 }, { title: "Atölye ustası", pay: 2600, weeks: 16, need: ["zihin", 4] }, { title: "Servis sorumlusu", pay: 3500, weeks: 50, need: ["beden", 5] }],
      card: "Parmakların yağa alışacak. Pole Mokotowskie’de bir tur atan ya lastik sorar ya zil. Dükkânın arkasında sabahları teker döner.",
      anlar: [
        an("ses", "Bisiklet dönemeçte tıkırdıyor. Kalfa çarkı çevirdi, ses yok. Sahibi seleye oturunca başladı.",
          ["Ceketinin sarkan ucuna bak", ["zihin", 4], "Fermuarın metal ucu kadroya vuruyormuş. Kalfa yeni parça siparişini yırttı.", "n6 a3", "Adam ceketini çıkardı. Ses hâlâ orada. Kalfa çantanın tokasını gösterdi.", "n-1 e-2"],
          ["Sahibiyle kısa bir tur at", null, "İlk virajda çantanın tokası demire değdi. Geri dönüş sessizdi.", "n3 e-3"]),
        an("renk", "Aynı öğrenci evinden iki mavi bisiklet. Birinde sepet yenilenecek. İkisi de sepetli. Michał sipariş fişine yalnızca ‘mavi’ yazmış.",
          ["Fişteki numarayı ara", null, "“Benimkinin arkasında turuncu bir çorap bağlı.” Bunu fişe de ekledin.", "n3 m1"],
          ["Eski kabul fotoğrafını bul", ["irade", 4], "Selenin dikişini büyüttün. Michał yeni fişlere bir de kadro numarası satırı açtı.", "n6 b2", "Fotoğraf da iki bisikleti yan yana gösteriyor. Telefona sarıldın.", "n-1 e-3"]),
        an("sepet", "Bir kadın bisikletini getirdi. Sepetin kapağı açılınca zil çalıyor. “Köşedeki arkadaş artık her sabah cama çıkıyor. Bir sabah da uyusun.”",
          ["Zili gidonun öbür yanına almayı öner", null, "Kapağı dört kere açıp kapadı. Giderken zili ilk kez kendi çaldı.", "n3 m2"],
          ["Kalfayla farklı sepetleri dene", ["zihin", 5], "Kapağı yana açılan bir sepet buldunuz. Gidona bir karış bile yaklaşmıyor.", "n7 a2", "Her denemede zil çaldı. Kapıya üç kere müşteri geldi sandınız.", "n-2 e-3"]),
        an("yagmur", "Yağmur birden bastırdı. Teşhirdeki bisikletleri içeri toplarken kapı önüne sığınanların sayısı iki katına çıktı.",
          ["İçerideki askıları boşalt", ["beden", 5], "Son bisikleti kaldırınca bir şemsiye daha açacak yer çıktı.", "n6 e-5", "Askıların arası dar geldi. Michał son ikisini depoya çekti.", "n-1 e-5"],
          ["İçeriye sırayla al, yolu açık tut", null, "Yağmur dinene kadar kalfa kapıdakilere reflektör gösterdi. İki tane sattı.", "n3 a2"]),
      ],
    },
    {
      id: "mok.sefer", way: "hizmet", name: "Mordor Ofis Servisi", at: "Domaniewska Ofisleri’nde", x: 3.5, y: 20.5, boss: { name: "Sefer amiri", look: { skin: 0, hair: 3, style: 3, top: 4, bottom: 1, build: 2, extra: 32 } }, mate: "mok.grzegorz",
      from: hm(5, 30), to: hm(13, 30), days: SIX, tired: 35, open: 46,
      rungs: [{ title: "Servis görevlisi", pay: 2100, weeks: 0 }, { title: "Sefer sorumlusu", pay: 2700, weeks: 18, need: ["sokak", 4] }, { title: "Hareket amiri", pay: 3600, weeks: 52, need: ["irade", 5] }],
      card: "Beş buçukta burada ol. Mordor dedikleri ofislerin camları daha karanlıkken ilk yolcuları alacaksın. Grzegorz direksiyonda, liste sende.",
      anlar: [
        an("saat", "İlk yolcu koltuğa gömülürken üç kişi birden “Beni son duraktan bir önce uyandır” dedi. Üçünün de başka son durağı var.",
          ["Listeye koltuk numaralarını düş", null, "Her birine vaktinde dokundun. Sonuncu adam teşekkür edip öbür koltuğa geçti.", "n3 i1"],
          ["Durağı her seferinde iki dilde seslen", ["karizma", 4], "Üçü de aynı anda başını kaldırdı. En arkadan bir de “Günaydın!” geldi.", "n6 m3", "İlkinde üçünü de uyandırdın. Sonrakilerde uyanık beklediler.", "n-2 m-2"]),
        an("eski", "Grzegorz’un yeni yolcu listesinde bina numaraları var, giriş harfi yok. Bir ofisin dört kapısı birden caddeye bakıyor.",
          ["Şirketlere sırayla telefon et", ["irade", 4], "Kalemin bitti ama son harfi de yazdın. Grzegorz listeyi ertesi sabah için çoğalttı.", "n6 a3", "Sabah altıda yalnız bir santral açıldı. Sefer amirine de iş çıktı.", "n-1 b-2"],
          ["Araçtakilerden girişlerini göstermelerini iste", null, "Eski çalışanlar yeni başlayanlarla eşleşti. Her kapıda bir çift indi.", "n3 i2"]),
        an("termos", "Boş araçta beş tane çelik termos. Birinde etiket var. Üzerinde ‘Benim’ yazıyor. Grzegorz’un tek bildiği, birinin dün de burada olduğu.",
          ["Hangi koltukta bulduğunu kayda geçir", null, "İlk arayan “Sol arkadaki!” dedi. İki termosun daha sahibini buldu.", "n3 a2"],
          ["Bürodaki eşya defterini karıştır", ["zihin", 4], "Sapındaki ince çatlak dünkü kayıtta var. Tam onu soran bir çalışan kapıda belirdi.", "n6 b2", "Defterde üç satır üst üste yalnızca “çelik” yazıyor.", "n-1 e-2"]),
        an("yeni", "Öğle servisinde bir yolcu kucağında saksıyla ayakta kaldı. En arkada boş bir koltuk var ama çiçek iki sıra arasından geçmiyor.",
          ["Saksıyı yerleştirene kadar aracı beklet", null, "Ön sıradaki yolcu arkaya geçti. Yolcu da saksısı da rahatça oturdu.", "n2 i2"],
          ["Grzegorz’la bagajdaki boş kasayı getir", ["beden", 4], "Saksıyı kasaya yerleştirdiniz. Tek yaprak kıpırdamadan vardınız.", "n6 a2 e-3", "Kasa küçük geldi. Ön sıraya yer açmak için biraz daha beklediniz.", "n-2 e-4"]),
      ],
    },
    {
      id: "mok.cogal", way: "buro", name: "Kütüphane Kopya Odası", at: "SGH Kütüphanesi’nde", x: 51.5, y: 6.5, boss: "mok.gosia", mate: "mok.defne",
      from: hm(10), to: hm(16), days: WEEK, tired: 25, open: 49,
      rungs: [{ title: "Fotokopi görevlisi", pay: 1650, weeks: 0 }, { title: "Baskı ustası", pay: 2110, weeks: 19, need: ["zihin", 4] }, { title: "Sipariş sorumlusu", pay: 2570, weeks: 46, need: ["karizma", 5] }],
      card: "Defne tezini yazarken kopya odasına da yardım ediyor. Kampüsten gelen dosyaları çoğalt, ciltle, paketle. Son sürüm, son sürüm iki, asıl son sürüm. Üçünü ayırabilen biri lazım.",
      anlar: [
        an("grafik", "Renkli grafiğin siyah beyaz çıktısında altı dilim de aynı gri. Öğrenci cüzdanına baktı. “Renkliye param yetmez.”",
          ["İzniyle çizgileri ve noktaları ayır", ["zihin", 5], "Taramalı desenler çok iyi çıktı. Öğrenci ödevin içine bir de açıklama ekledi.", "n7 i2", "Beklerken çıktının bir kenarı kırıştı. Defne yeni bir sayfa verdi.", "n-2 e-2"],
          ["Deneme baskısına dilim adlarını yazdır", null, "Grafiğin etrafına altı ince ok çıktı. Masadaki son kurşunkalem de tükendi.", "n3 a1"]),
        an("kat", "İki öğrenci bir şehir planını aynı anda tutuyor. Biri “Ortadan katla”, öbürü “Metro çizgisi tam orada” diyor.",
          ["Defne’yle geniş bir rulo bul", null, "Plan hiç katlanmadı. Biri iki kapıyı da açtı, diğeri planla yan yan çıktı.", "n2 a3"],
          ["Boş bir sayfada kat yerlerini göster", ["sokak", 4], "İki cep yaptın. Haritayı açınca ilk iş Pole Mokotowskie göründü.", "n6 m2", "Kenar boşluğu yetmedi. Öğrenciler sırayla katları geri açtılar.", "n-1 e-2"]),
        an("cilt", "Spiral takılmış elli sayfalık bir rapor. Sahibi elinde bir sayfayla döndü. “Hocam kapak sayılmıyor dedi.”",
          ["Spirali açıp ek sayfayı tak", ["irade", 5], "Tek bir deliği bile yırtmadın. Gosia maşayı sana bıraktı.", "n7 b2", "Plastik spiral büküldü. Baştan bir tane daha taktın.", "n-2 e-3"],
          ["Defne’yle yeni cilt hazırla", null, "Eski kapağı da kurtardınız. Öğrenci bu kez saymadan çıkmadı.", "n3 a2"]),
        an("pazar", "Paydosa beş dakika var. Bir müşteri on kopya ilan istiyor. İngilizce satırda oda kiralık, Lehçe satırda oda aranıyor.",
          ["Önce hangisini istediğini sor", null, "“İkisini de. Ev arkadaşım gidiyor, ben de daha küçük bir yer bakıyorum.”", "n3 m2"],
          ["İki ayrı ilan hazırlamayı öner", ["karizma", 5], "Birindeki numarayı bile değiştirdi. “İkisini karıştırıp kendimi arıyordum.”", "n6 i2", "Acelesi varmış. İlk dosyayı yeniden açıp sıraya aldın.", "n-1 e-2"]),
      ],
    },
  ],
  gunu: {
    ad: "Dünya Günü pikniği", ay: 6, gun: 4, from: hm(11), to: hm(17), x: 10.5, y: 8.5, r: 7, moral: 8,
    etiket: "Fidanı eve taşıyacak birini bul",
    anlat: "Göletin yanındaki şenlikte eline küçücük bir fidan verdiler. Yurt odasında iki kişisiniz. Ağaç üçüncü olacak.",
    soz: "Alt kattaki komşu camın önünde yer açtı. Sulama çizelgesine ikiniz de adınızı yazdınız.",
  },
};

export const semt: Semt = {
  ...yer, ...halk(HALK, yer.plan, yer.kapilar), kediler: KEDILER, evSahibi: EV_SAHIBI, yolda: YOLDA, soylenti: SOYLENTI, sohbet: SOHBET, hikayeler: HIKAYELER,
};
