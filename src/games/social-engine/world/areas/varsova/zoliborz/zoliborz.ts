// ŻOLIBORZ · Mickiewicza'nın iki yanındaki bahçeler.
// Yön: Güney solda, kuzey sağda, doğu aşağıda. Üst hat Mickiewicza’dan plac Wilsona’da kuzeybatıya Słowackiego’ya kıvrılır. Altta Cytadela ve Żoliborz Oficerski’den Kępa Potocka’ya doğu yakası.
// Sıra: Brama Żoliborska > plac Inwalidów > plac Słoneczny > Fort Sokolnickiego > park Żeromskiego > plac Wilsona > sinema > Marymont
// Kaynak: www.openstreetmap.org/#map=17/52.2688/20.986
// Kaynak: zdm.waw.pl/miejski-system-informacji/obszary-msi/dzielnica-zoliborz/
// Kaynak: miastodzis.pl/warszawa/rozklad-jazdy/linia/6/
// Kaynak: mwfc.pl/en/location/wilson-square/
// Kaynak: szrm.pl/inwestycjebrkubaturowe/zakonczone/fort-sokolnickiego-1586/
// Kaynak: www.smfenix.com.pl/
// Tanınan: Brama Żoliborska, Żoliborz Oficerski, Plac Słoneczny, Park Żeromskiego, Fort Sokolnickiego, Plac Wilsona, sinema cephesi, M1 girişi, Św. Stanisława Kostki, Suzina blokları, Kępa Potocka
// Kaynak: go2warsaw.pl/spacer-po-zoliborzu/
// Kaynak: metro.waw.pl/metro-warszawskie/linia-m1/przebieg/
// Kaynak: warszawawiadomosci.pl/rozklady/linia/6
// Kaynak: commons.wikimedia.org/wiki/File:Woodrow_Wilson_Square_in_Warsaw_with_the_entrance_to_the_Plac_Wilsona_metro_station.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Img_7200-_Plac_Wilsona_w_Warszawie_-_Kino_Wisła.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Warszawa_Cytadela_Brama_Żoliborska_01.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Cytadela_Warszawska_Brama_Straceń_2017.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Warszawa_Sułkowskiego_28_(01).JPG
// Kaynak: commons.wikimedia.org/wiki/File:53_Czarnieckiego_Street_in_Warsaw_02.jpg
// Kaynak: commons.wikimedia.org/wiki/File:St._Stanislaus_Kostka_Church,_Warsaw.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Park_Żeromskiego,_Warszawa_(35).jpg
// Kaynak: commons.wikimedia.org/wiki/File:Park_Kępa_Potocka,_Warszawa_(33).jpg
// Kaynak: commons.wikimedia.org/wiki/File:Park_Kępa_Potocka,_Warszawa_(13).jpg
// Kaynak: commons.wikimedia.org/wiki/File:Lacha_Potocka_Kepa_Potocka_Warsaw_2022_aerial.jpg
// Kaynak: commons.wikimedia.org/wiki/File:6_Słoneczny_Square_in_Warsaw.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Suzina_3_róg_próchnika.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Park_Żeromskiego,_Warszawa_(4).jpg
// Kaynak: commons.wikimedia.org/wiki/File:Alina_-_dziewczyna_ze_dzbanem,_1937,_autor_-_Henryk_Kuna.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Kościół_św._Stanisława_Kostki_w_Warszawie_2017a.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Fort_Siergieja_(%22Sokolnickiego%22)_-_01.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Fort_Sokolnickiego_-_Park_Stefana_Żeromskiego_-_Warsaw_(53113088971).jpg
// Kaynak: commons.wikimedia.org/wiki/File:Fort_Sokolnickiego_w_Warszawie_2023.jpg
import { hm } from "../../../../core/time.ts";
import { ALL, SIX, an } from "../../../kisi.ts";
import { bakkal, cayOcagi, daire, dukkan, lokanta } from "../../../oda.ts";
import { halk } from "../../halk.ts";
import { EV_SAHIBI, HALK, KEDILER, SOHBET, SOYLENTI, YOLDA } from "./zoliborz.halk.ts";
import { HIKAYELER } from "./zoliborz.hikayeler.ts";
import type { Semt } from "../../semt.ts";
import { MEKANLAR } from "./zoliborz.mekanlar.ts";
import { MULK } from "./zoliborz.mulk.ts";
import { ev } from "../evler.yapilar.ts";
import { msi } from "../ortak.yapilar.ts";
import { YAPILAR } from "./zoliborz.yapilar.ts";

const signs = msi("STARY ŻOLIBORZ", [
  [6, 25, "BRAMA", "ŻOLIBORSKA"], [8, 12.85, "ULICA", "MICKIEWICZA"],
  [20, 6.5, "PLAC", "INWALIDÓW"], [17, 25, "ULICA", "CZARNIECKIEGO"],
  [30, 25, "PLAC", "SŁONECZNY"], [41, 12.85, "ULICA", "HOZJUSZA"],
  [48, 25, "PARK", "ŻEROMSKIEGO"], [59.9, 12.85, "PLAC", "WILSONA"],
  [63, 4.65, "ULICA", "KRASIŃSKIEGO"], [78, 12.85, "ULICA", "SUZINA"],
  [88, 12.85, "ULICA", "SŁOWACKIEGO"], [82, 25, "ULICA", "TUCHOLSKA"],
  [104, 25, "KĘPA", "POTOCKA", "MARYMONT-POTOK"], [115, 25, "ULICA", "POTOCKA", "MARYMONT-POTOK"],
]);

const yer: Omit<Semt, "kisiler" | "kadinlar" | "bekar" | "own" | "bio" | "kediler"> = {
  on: "zol.",
  plan: {
    sea: false,
    ground: [
      [2, 9, 118, 13, "COBBLE"], [2, 20, 118, 24, "COBBLE"],
      [1, 13, 119, 20, "ALLEY"], [1, 24, 119, 26, "COBBLE"],
      [22, 8, 26, 9, "COBBLE"], [81, 8, 86, 9, "PLAZA"], [116, 8, 119, 9, "ALLEY"],
      [7, 7, 12, 9, "GRASS"], [9, 7, 10, 9, "ALLEY"], [18, 3, 22, 10, "PLAZA"],
      [32, 8, 38, 10, "ALLEY"], [38, 3, 39, 9, "GRASS"], [72, 8, 81, 9, "GRASS"],
      [74, 8, 75, 9, "COBBLE"], [98, 7, 110, 9, "GRASS"], [101, 8, 105, 9, "COBBLE"],
      [12, 13, 34, 20, "GRASS"], [21, 13, 23, 20, "COBBLE"], [16, 18, 18, 20, "ALLEY"],
      [23, 19, 33, 20, "PLAZA"], [33, 13, 45, 20, "GRASS"],
      // Five arms flare out from the green island. The south-east path leads past Alina to the fort.
      [58, 3, 66, 9, "GRASS"], [60, 3, 62, 9, "COBBLE"], [62, 7, 64, 10, "COBBLE"],
      [64, 5, 66, 8, "COBBLE"], [49, 8, 68, 10, "PLAZA"], [45, 13, 66, 20, "GRASS"],
      [54, 13, 66, 14, "PLAZA"], [57, 14, 65, 15, "PLAZA"], [59, 15, 64, 16, "PLAZA"],
      [56, 15, 59, 17, "ALLEY"], [53, 16, 57, 18, "ALLEY"], [49, 17, 54, 19, "ALLEY"],
      [45, 18, 51, 20, "ALLEY"], [59, 16, 61, 20, "COBBLE"], [63, 15, 65, 18, "COBBLE"],
      [64, 18, 66, 20, "COBBLE"], [66, 13, 76, 14, "PLAZA"],
      [90, 18, 94, 20, "PLAZA"], [94, 17, 112, 20, "GRASS"], [97, 13, 109, 20, "GRASS"],
      [95, 17, 96, 20, "ALLEY"], [110, 17, 111, 20, "ALLEY"], [97, 19, 112, 20, "COBBLE"],
      [1, 25, 119, 26, "GRASS"], [59, 24, 62, 26, "COBBLE"],
    ],
    buildings: [
      { id: "zol.avlu", name: "Armut Avlusu", x0: 1, y0: 3, x1: 7, y1: 9, floors: 3, res: [2, 9], venue: true, door: { out: [4, 9], in: [4, 8] } },
      { id: "zol.turuncu", name: "Portakal Ev", x0: 7, y0: 3, x1: 12, y1: 7, floors: 3, res: [9, 7] },
      { id: "zol.blok", name: "Çifte Blok", x0: 12, y0: 3, x1: 18, y1: 9, floors: 4, res: [13, 9], venue: true, door: { out: [15, 9], in: [15, 8] } },
      { id: "zol.terzi", name: "Kolluk", x0: 22, y0: 3, x1: 26, y1: 8, floors: 3, res: [24, 8] },
      { id: "zol.kitap", name: "Parantez", x0: 26, y0: 3, x1: 32, y1: 9, floors: 3, res: [27, 9], venue: true, door: { out: [29, 9], in: [29, 8] } },
      { id: "zol.mulk", name: "Sırt Yazısı", x0: 32, y0: 3, x1: 38, y1: 8, floors: 2, res: [35, 8] },
      { id: "zol.kilise", name: "Kościół św. Stanisława Kostki", x0: 39, y0: 3, x1: 49, y1: 9, floors: 5, res: [44, 9] },
      { id: "zol.plac", name: "Plac Wilsona", x0: 49, y0: 3, x1: 58, y1: 8, floors: 5, res: [53, 8] },
      { id: "zol.kahve", name: "Arka Bahçe", x0: 66, y0: 3, x1: 72, y1: 9, floors: 2, res: [67, 9], venue: true, door: { out: [69, 9], in: [69, 8] } },
      { id: "zol.wsm", name: "Beyaz Blok", x0: 72, y0: 3, x1: 81, y1: 8, floors: 4, res: [76, 8] },
      { id: "zol.karakol", name: "Żoliborz Polis Merkezi", x0: 81, y0: 3, x1: 86, y1: 8, floors: 3, res: [83, 8] },
      { id: "zol.spor", name: "Çim Kort", x0: 86, y0: 3, x1: 92, y1: 9, floors: 3, res: [87, 9], venue: true, door: { out: [89, 9], in: [89, 8] } },
      { id: "zol.bakkal", name: "Yeşil Torba", x0: 92, y0: 3, x1: 98, y1: 9, floors: 4, res: [93, 9], venue: true, door: { out: [95, 9], in: [95, 8] } },
      { id: "zol.cati", name: "Çatı Penceresi", x0: 98, y0: 3, x1: 102, y1: 8, floors: 4, residential: true, res: [100, 8] },
      { id: "zol.eczane", name: "Papatya", x0: 102, y0: 3, x1: 106, y1: 8, floors: 3, res: [104, 8] },
      { id: "zol.yeni", name: "Çatı Katı", x0: 106, y0: 3, x1: 110, y1: 7, floors: 3, res: [108, 7] },
      { id: "zol.sube", name: "Çınarlı Han", x0: 110, y0: 3, x1: 116, y1: 9, floors: 4, res: [111, 9], venue: true, door: { out: [113, 9], in: [113, 8] } },
      { id: "zol.saglik", name: "Meydan Sağlık Evi", x0: 116, y0: 3, x1: 119, y1: 8, floors: 3, res: [117, 8] },
      { id: "zol.brama", name: "Brama Żoliborska", x0: 1, y0: 14, x1: 12, y1: 20, floors: 3, res: [6, 20] },
      { id: "zol.villa", name: "Çamlı Villa", x0: 13, y0: 14, x1: 21, y1: 18, floors: 3, res: [17, 18] },
      { id: "zol.slonce", name: "Güneş Evleri", x0: 23, y0: 14, x1: 33, y1: 19, floors: 3, res: [28, 19] },
      { id: "zol.fort", name: "Fort Sokolnickiego", x0: 34, y0: 14, x1: 45, y1: 20, floors: 3, res: [39, 20] },
      { id: "zol.kino", name: "Mahalle Sineması", x0: 66, y0: 14, x1: 76, y1: 20, floors: 5, res: [71, 20] },
      { id: "zol.lokanta", name: "Uzun Pazar", x0: 76, y0: 14, x1: 83, y1: 20, floors: 2, res: [77, 20], venue: true, door: { out: [79, 20], in: [79, 19] } },
      { id: "zol.bisiklet", name: "Tek Vites", x0: 83, y0: 14, x1: 90, y1: 20, floors: 2, res: [84, 20], venue: true, door: { out: [86, 20], in: [86, 19] } },
      { id: "zol.cicek", name: "Papatya Çiçek", x0: 90, y0: 14, x1: 94, y1: 18, floors: 2, res: [92, 18] },
      { id: "zol.arka", name: "Servi Köşkü", x0: 94, y0: 14, x1: 97, y1: 17, floors: 3, res: [95, 17] },
      { id: "zol.ev", name: "Bahçeli Ev", x0: 109, y0: 14, x1: 112, y1: 17, floors: 3, res: [110, 17] },
      { id: "zol.berber", name: "Çifte Ayna", x0: 112, y0: 14, x1: 119, y1: 20, floors: 3, res: [115, 20] },
    ],
    odalar: [
      daire("zol.avlu", 1, 3), daire("zol.blok", 12, 3), dukkan("kitap", 26, 3, 6, "books"),
      cayOcagi(66, 3), dukkan("spor", 86, 3, 6, "giysi"), bakkal(92, 3), dukkan("sube", 110, 3, 6, "kutu"),
      lokanta(76, 14), dukkan("bisiklet", 83, 14, 7, "bisiklet"),
    ],
    props: [
      ["pump", 118, 19], ["tree", 2, 13, 0], ["tree", 13, 13, 0], ["tree", 23, 13, 2],
      ["tree", 33, 13, 2], ["tree", 36, 13, 0], ["tree", 46, 13, 2], ["tree", 52, 13, 0],
      ["tree", 58, 4, 2], ["tree", 65, 13, 2], ["tree", 70, 13, 0], ["tree", 82, 13, 2],
      ["tree", 93, 13, 2], ["tree", 102, 13, 0], ["tree", 110, 13, 2], ["tree", 117, 13, 0],
      ["tree", 45, 16, 0], ["tree", 49, 14, 0], ["tree", 57, 19, 2], ["tree", 62, 18, 2],
      ["tree", 97, 15, 0], ["tree", 98, 17, 0], ["tree", 111, 18, 2],
      ["tree", 10, 24, 0], ["tree", 24, 24, 2], ["tree", 37, 24, 0], ["tree", 44, 24, 2],
      ["tree", 53, 24, 0], ["tree", 72, 24, 0], ["tree", 87, 24, 2], ["tree", 98, 24, 0], ["tree", 110, 24, 2],
      ["bikes", 90, 24], ["bikes", 40, 24], ["crate", 46, 19, 0],
    ],
    benches: [["b0", 3, 24, "y"], ["b1", 21, 24, "y"], ["b2", 46, 17, "y"], ["b3", 49, 19, "y"],
      ["b4", 54, 14, "y"], ["b5", 52, 24, "y"], ["b6", 69, 24, "y"], ["b7", 85, 24, "y"],
      ["b8", 98, 19, "y"], ["b9", 109, 19, "y"], ["b10", 118, 24, "y"]],
    tables: [["sofra0", "teaOut", "ttable", 51, 15, "x"], ["sofra1", "teaOut", "ttable", 68, 13, "x"],
      ["sofra2", "teaOut", "ttable", 75, 24, "x"]],
    spots: [
      ["w.bal", "work", 48.5, 17.5, 0, 1], ["w.cicek", "work", 61.5, 17.5, 0, 1], ["w.busk", "work", 53.5, 17.5, 0, 1],
      ["meet0", "meet", 4, 12.5, 1, 0], ["meet1", "meet", 15, 22, -1, 0], ["meet2", "meet", 31.5, 12.5, 1, 0],
      ["meet3", "meet", 50.5, 14.5, -1, 0], ["meet4", "meet", 56, 19.5, 1, 0], ["meet5", "meet", 60.5, 12.5, -1, 0],
      ["meet6", "meet", 69, 23.5, 1, 0], ["meet7", "meet", 76.5, 12.5, -1, 0], ["meet8", "meet", 94.5, 21.5, 1, 0],
      ["meet9", "meet", 97.5, 17.5, -1, 0], ["meet10", "meet", 110, 18.5, 1, 0], ["feed", "feed", 55.5, 17.5, 0, 1],
      ["aud15", "aud", 52.5, 18.5, 1, 0], ["aud16", "aud", 54.5, 18.5, -1, 0], ["aud17", "aud", 53.5, 19.5, 0, -1],
    ],
    solid: [[55, 24, 58, 25], [58, 8, 61, 9], [56, 14, 58, 16], [99, 14, 109, 19], [47, 16, 49, 17]],
    lamps: [[2, 12.85], [11, 12.85], [26, 12.85], [34, 12.85], [49, 12.85], [55, 12.85],
      [63, 12.85], [71, 12.85], [85, 12.85], [99, 12.85], [113, 12.85], [2, 23.95],
      [13, 23.95], [24, 23.95], [34, 23.95], [42, 23.95], [54, 23.95], [68, 23.95],
      [78, 23.95], [89, 23.95], [100, 23.95], [111, 23.95]],
    services: [
      { id: "karakol", label: "Żoliborz Polis Merkezi · İçeri gir", x: 83.5, y: 8.5 },
      { id: "sube", label: "Şube · Çınarlı Han", x: 114.5, y: 6.5 },
      { id: "benzin", label: "Pompaya yanaş · Çıkış", x: 117.5, y: 20.5 },
      { id: "ibadet", label: "Kościół św. Stanisława Kostki · İbadet et", x: 44.5, y: 9.5 },
      { id: "berber", label: "Çifte Ayna · Tıraş ol", x: 115.5, y: 20.5 },
      { id: "eczane", label: "Papatya · İlaç al", x: 104.5, y: 8.5 },
      { id: "terzi", label: "Kolluk · Ölçü ver", x: 24.5, y: 8.5 },
      { id: "saglik", label: "Meydan Sağlık Evi · Muayene ol", x: 117.5, y: 8.5 },
      { id: "atm", label: "Bankamatik · Çınarlı Han", x: 111.5, y: 9.5 },
      { id: "atm", label: "Bankamatik · Yeşil Torba", x: 93.5, y: 9.5 },
    ],
    homes: ["zol.avlu", "zol.avlu", "zol.blok", "zol.blok", "zol.blok"],
    bins: [[12, 24], [41, 19], [54, 13], [74, 24], [95, 13], [110, 18]],
    stroll: [[4, 11], [11, 11], [19, 11], [27, 11], [35, 11], [42, 11], [49, 11], [56, 11], [64, 11],
      [71, 11], [79, 11], [86, 11], [94, 11], [102, 11], [110, 11], [116, 11], [116, 22], [109, 22],
      [101, 22], [94, 22], [87, 22], [79, 22], [72, 22], [65, 22], [58, 22], [51, 22], [44, 22],
      [37, 22], [30, 22], [23, 22], [16, 22], [9, 22], [4, 22]],
    routes: {
      sweep: [[4, 11], [19, 11], [35, 11], [49, 11], [64, 11], [79, 11], [94, 11], [110, 11], [116, 22],
      [101, 22], [87, 22], [72, 22], [58, 22], [44, 22], [30, 22], [16, 22], [4, 22]],
      devriye: [[9, 22], [23, 22], [37, 22], [51, 22], [65, 22], [79, 22], [94, 22], [109, 22], [116, 11],
      [102, 11], [86, 11], [71, 11], [56, 11], [42, 11], [27, 11], [11, 11]],
      posta: [[4, 11], [27, 11], [49, 11], [71, 11], [94, 11], [116, 11], [101, 22], [79, 22],
      [58, 22], [37, 22], [16, 22]],
    },
    naps: [[97.5, 14.5], [109.5, 17.5], [49.5, 17.5], [51.5, 14.5], [56.5, 18.5]],
    hours: {
      cay: [420, 1380], bakkal: [420, 1320], lokanta: [420, 900],
      "zol.kitap": [600, 1080], "zol.kahve": [420, 1380], "zol.spor": [420, 1260],
      "zol.bakkal": [420, 1320], "zol.lokanta": [420, 900], "zol.sube": [480, 1200],
      "zol.bisiklet": [480, 960],
    },
    boxes: [
      { id: "zol.atm", ad: "Bankamatiğin", x: 111.5, y: 9, yon: 0, r: 3.4, kimin: "" },
      { id: "zol.durak", ad: "Durak kamerasının", x: 56.4, y: 23.75, yon: 2, r: 3.8, kimin: "" },
    ],
    names: [
      [16, 9, 23, 13, "Plac Inwalidów"], [54, 8, 68, 15, "Plac Wilsona"],
      [1, 9, 54, 13, "Mickiewicza"], [68, 9, 119, 13, "Słowackiego"], [57, 3, 66, 9, "Krasińskiego"],
      [38, 3, 49, 9, "Hozjusza"], [72, 3, 81, 9, "Suzina"], [1, 14, 12, 21, "Cytadela Warszawska"],
      [23, 14, 33, 21, "Plac Słoneczny"], [1, 13, 34, 20, "Żoliborz Oficerski"], [1, 20, 45, 26, "Czarnieckiego"],
      [34, 13, 59, 20, "Park Żeromskiego"], [59, 13, 66, 20, "Krasińskiego"], [45, 20, 78, 26, "Mickiewicza"],
      [97, 13, 112, 20, "Kępa Potocka"], [78, 20, 90, 26, "Tucholska"], [90, 20, 119, 26, "Potocka"],
      [0, 0, 120, 36, "Żoliborz"],
    ],
    park: { arabalar: [[23, 23.1, 0],[38, 23.2, 0],[81, 23.1, 0],[94, 23.35, 0]], motorlar: [[43, 23.45, 0],[86, 23.5, 0]] },
    trafik: [[6, 10, 22, 1],[98, 11, 22, 1]],
    hat: { yeni: true, duraklar: [[18.5, "Plac Inwalidów"], [61.5, "Plac Wilsona"], [105.5, "Metro Marymont"]], soz: "Köpek pencereye burnunu dayadı. Meydana gelmeden kuyruğu koltuğa vurmaya başladı." },
    look: {
      houses: {
        "zol.brama": { wall: "#e5dace", trim: "#fff2d5", roof: "tile", top: "#697669", anit: "brama" },
        "zol.villa": { wall: "#c1cad0", trim: "#fff2d5", roof: "tile", top: "#566279", anit: "villa" },
        "zol.avlu": { wall: "#e4ae91", trim: "#fff2d5", roof: "flat", top: "#965443", balcony: true, shutter: "#965443" },
        "zol.kitap": { wall: "#d6d4b4", trim: "#fff2d5", roof: "tile", top: "#8a4d3b", sign: ["KSIĄŻKI", "#355646", "#e7f9d5"], goods: "plain", awning: ["#355646", "#fff1d0"] },
        "zol.terzi": { wall: "#eac498", trim: "#fff2d5", roof: "tile", top: "#865248", sign: ["IGŁA", "#78394c", "#fbecca"], goods: "cloth" },
        "zol.slonce": { wall: "#c6c8b3", trim: "#fff2d5", roof: "flat", top: "#7e5548", anit: "slonce" },
        "zol.kino": { wall: "#e5dace", trim: "#fff2d5", roof: "tile", top: "#697669", anit: "kino" },
        "zol.plac": { wall: "#c1cad0", trim: "#fff2d5", roof: "tile", top: "#566279", anit: "plac" },
        "zol.karakol": { wall: "#e4ae91", trim: "#fff2d5", roof: "flat", top: "#965443", sign: ["POLICJA", "#23485e", "#fdd6a2"], goods: "plain" },
        "zol.kahve": { wall: "#d6d4b4", trim: "#fff2d5", roof: "tile", top: "#8a4d3b", sign: ["KAWA", "#355646", "#e7f9d5"], goods: "tea", awning: ["#355646", "#fff1d0"] },
        "zol.kilise": { wall: "#eac498", trim: "#fff2d5", roof: "tile", top: "#865248", anit: "kilise" },
        "zol.spor": { wall: "#c6c8b3", trim: "#fff2d5", roof: "flat", top: "#7e5548", sign: ["TENIS", "#305a52", "#fff0ce"], goods: "plain" },
        "zol.bakkal": { wall: "#e5dace", trim: "#fff2d5", roof: "tile", top: "#697669", sign: ["TORBA", "#28485a", "#f3e7c3"], goods: "food", awning: ["#28485a", "#fff1d0"] },
        "zol.wsm": { wall: "#c1cad0", trim: "#fff2d5", roof: "tile", top: "#566279", anit: "wsm" },
        "zol.cati": { anit: "domCati", wall: "#e4ae91", trim: "#fff2d5", roof: "flat", top: "#965443", balcony: true, shutter: "#965443" },
        "zol.eczane": { wall: "#d6d4b4", trim: "#fff2d5", roof: "tile", top: "#8a4d3b", sign: ["APTEKA", "#355646", "#e7f9d5"], goods: "drug", awning: ["#355646", "#fff1d0"] },
        "zol.turuncu": { anit: "domTuruncu", wall: "#eac498", trim: "#fff2d5", roof: "tile", top: "#865248", balcony: true, shutter: "#865248" },
        "zol.blok": { wall: "#c6c8b3", trim: "#fff2d5", roof: "flat", top: "#7e5548", balcony: true, shutter: "#7e5548" },
        "zol.arka": { anit: "domArka", wall: "#e5dace", trim: "#fff2d5", roof: "tile", top: "#697669", balcony: true, shutter: "#697669" },
        "zol.ev": { anit: "domEv", wall: "#c1cad0", trim: "#fff2d5", roof: "tile", top: "#566279", balcony: true, shutter: "#566279" },
        "zol.mulk": { wall: "#e4ae91", trim: "#fff2d5", roof: "flat", top: "#965443", anit: "mulk" },
        "zol.fort": { wall: "#d6d4b4", trim: "#fff2d5", roof: "tile", top: "#8a4d3b", anit: "fort" },
        "zol.lokanta": { wall: "#eac498", trim: "#fff2d5", roof: "tile", top: "#865248", sign: ["RANO", "#78394c", "#fbecca"], goods: "food" },
        "zol.yeni": { anit: "domYeni", wall: "#c6c8b3", trim: "#fff2d5", roof: "flat", top: "#7e5548", balcony: true, shutter: "#7e5548" },
        "zol.sube": { wall: "#e5dace", trim: "#fff2d5", roof: "tile", top: "#697669", sign: ["BIURO", "#28485a", "#f3e7c3"], goods: "plain", awning: ["#28485a", "#fff1d0"] },
        "zol.saglik": { wall: "#c1cad0", trim: "#fff2d5", roof: "tile", top: "#566279", sign: ["ZDROWIE", "#592f49", "#ffefbf"], goods: "plain" },
        "zol.bisiklet": { wall: "#e4ae91", trim: "#fff2d5", roof: "flat", top: "#965443", sign: ["ROWER", "#23485e", "#fdd6a2"], goods: "plain" },
        "zol.cicek": { wall: "#d6d4b4", trim: "#fff2d5", roof: "tile", top: "#8a4d3b", sign: ["KWIATY", "#355646", "#e7f9d5"], goods: "plain", awning: ["#355646", "#fff1d0"] },
        "zol.berber": { wall: "#eac498", trim: "#fff2d5", roof: "tile", top: "#865248", sign: ["LUSTRO", "#78394c", "#fbecca"], goods: "hair" },
      },
      floors: {
        "zol.avlu": ["#785766", "#553549"], "zol.kitap": ["#599178", "#84ac99"],
        "zol.kahve": ["#b66d45", "#d09964"], "zol.spor": ["#97714e", "#674938"],
        "zol.bakkal": ["#8ca8b5", "#617e82"], "zol.blok": ["#785766", "#553549"],
        "zol.lokanta": ["#599178", "#84ac99"], "zol.sube": ["#b66d45", "#d09964"],
        "zol.bisiklet": ["#97714e", "#674938"],
      },
      tones: {
        walk: ["#cfc8ad", "#e0d6ba", "#bfbfa9"], walkJ: "#978b77", road: "#666860", roadD: "#535956",
        plaza: ["#dacea9", "#e9d6b2", "#d0bfaa", "#d2baa1"], plazaJ: "#a3897a", grass: ["#649459", "#7aa558", "#94b86a"],
        alley: ["#b49078", "#cfb59c", "#cba386"], alleyJ: "#856753",
      },
      resimler: {
        ...signs.resimler,
        domTuruncu: ev("kamienica", 5, 2, 1),
        domCati: ev("uzun", 4, 2, 1),
        domYeni: ev("panel", 4, 2, 2),
        domArka: ev("modern", 3, 1, 1),
        domEv: ev("modern", 3, 1, 0),
        ...YAPILAR,
        sundurma: {
          w: 66, h: 42, ox: 0, oy: -42, sh: [33, 39, 32, 3],
          ciz: [
            ["blok", 5, 9, 54, 26, "#b32035"], ["r", 7, 11, 32, 18, "#76aeba"], ["r", 8, 12, 30, 16, "#528297"],
            ["l", 9, 20, 15, 13, "#a3d5d1"], ["l", 11, 22, 19, 13, "#a3d5d1"], ["r", 23, 11, 2, 20, "#b32035"],
            ["blok", 41, 12, 15, 20, "#fae4b6"], ["r", 45, 16, 2, 13, "#aa1e32"], ["r", 44, 18, 8, 1, "#3d5171"], ["r", 44, 23, 7, 1, "#3d5171"],
            ["r", 5, 25, 2, 15, "#172a41"], ["r", 57, 26, 2, 14, "#172a41"], ["blok", 10, 31, 25, 5, "#c57a48"],
            ["blok", 2, 2, 62, 10, "#aa1e32"], ["harf", 9, 3, "WILSONA", "#fffeca"],
          ],
          gece: [["r", 6, 11, 50, 1, "#9fefff"]], parlak: [[3, 2, 60, 9], [41, 12, 15, 20]], projektor: [[24, 21, 36, "#82dcec"]],
        },

        pasy: {
          w: 60, h: 15, ox: 0, oy: 0,
          ciz: Array.from({ length: 6 }, (_, i) => ["r", 10 * i + 1, 2, 5, 11, "#ccc9b9"] as const),
        },
        balci: {
          w: 45, h: 39, ox: 0, oy: -39, ciz: [
            ["blok", 2, 17, 41, 21, "#865837"], ["r", 4, 19, 37, 3, "#e5b253"],
            ...[0, 1, 2, 3].flatMap((i): ["r", number, number, number, number, string][] => [
              ["r", 5 + 9 * i, 9, 7, 9, "#f4a81e"], ["r", 5 + 9 * i, 7, 7, 2, "#6b3922"], ["r", 6 + 9 * i, 12, 5, 3, "#fff0c5"],
            ]),
            ["harf", 9, 26, "MIÓD", "#ffefc6"],
          ],
        },
      },
      levhalar: signs.levhalar,
      yazilar: { bufe: "PRASA" },
      decor: [
        { k: "pasy", x: 59, y: 20 }, { k: "pasy", x: 59, y: 23 },
        { k: "pasy", x: 19, y: 9 }, { k: "pasy", x: 19, y: 12 },
        ...signs.decor,
        { k: "sundurma", x: 54.85, y: 25 }, { k: "merdiven", x: 57.95, y: 9 }, { k: "fontanna", x: 55, y: 16.1 },
        { k: "kanal", x: 99, y: 18.8 }, { k: "balci", x: 47, y: 16.9 },
        { k: "flowers", x: 60, y: 16, a: 0 }, { k: "flowers", x: 61, y: 16, a: 1 }, { k: "flowers", x: 62, y: 16, a: 0 },
        { k: "flowers", x: 68, y: 25, a: 1 }, { k: "flowers", x: 94, y: 24, a: 1 },
        { k: "pot", x: 1.2, y: 9.65, a: 0 }, { k: "notice", x: 26.2, y: 9.65, a: 1 },
        { k: "board", x: 22.2, y: 8.65, a: 0 }, { k: "pot", x: 66.2, y: 9.65, a: 1 },
        { k: "notice", x: 86.2, y: 9.65, a: 0 }, { k: "board", x: 92.2, y: 9.65, a: 1 },
        { k: "pot", x: 98.2, y: 8.65, a: 0 }, { k: "notice", x: 102.2, y: 8.65, a: 1 },
        { k: "pot", x: 17.2, y: 18.65, a: 1 }, { k: "board", x: 76.2, y: 20.65, a: 1 },
        { k: "notice", x: 116.2, y: 8.65, a: 1 }, { k: "board", x: 83.2, y: 20.65, a: 0 },
        { k: "pot", x: 90.2, y: 18.65, a: 1 }, { k: "notice", x: 112.2, y: 20.65, a: 0 },
      ],
      flags: [[73, 25.5, 5, "fener"]], birds: [55.5, 17.5],
      short: {
        "zol.brama": "Cytadela", "zol.villa": "Villa", "zol.avlu": "Armut", "zol.kitap": "Kitap", "zol.terzi": "Terzi",
        "zol.slonce": "Güneş", "zol.kino": "Sinema", "zol.plac": "Meydan", "zol.karakol": "Polis", "zol.kahve": "Kahve",
        "zol.kilise": "Kilise", "zol.spor": "Kort", "zol.bakkal": "Bakkal", "zol.wsm": "Blok", "zol.cati": "Çatı",
        "zol.eczane": "Eczane", "zol.turuncu": "Portakal", "zol.blok": "Çifte", "zol.arka": "Servi", "zol.ev": "Bahçe",
        "zol.mulk": "Ciltçi", "zol.fort": "Fort", "zol.lokanta": "Lokanta", "zol.yeni": "Kat", "zol.sube": "Şube",
        "zol.saglik": "Sağlık", "zol.bisiklet": "Bisiklet", "zol.cicek": "Çiçek", "zol.berber": "Berber",
      },
      labels: [[6, 21, "Cytadela"], [48, 16, "Park"], [60, 11, "Wilsona"], [104, 18, "Kępa Potocka"]],
    },
  },
  mekanlar: MEKANLAR, mulk: MULK,
  kapilar: [
    { tur: "durak", ad: "Plac Wilsona · Mickiewicza", x: 58.5, y: 23.5 },
    { tur: "metro", ad: "Plac Wilsona · M1", x: 61.5, y: 8.5 },
  ],
  imza: {
    yer: "Meydandan çıkınca bahçe çitleri başlar. Kapı zilinin altında bazen kalemle çizilmiş bir pati var.",
    ses: "sinemanın ağır kapısı, ağaçtan düşen bir armut, bisiklet zili",
    hava: "ıslak çim ve kahvaltı için kızartılan ekmek",
    gun: "sabah ilk köpeğini gezdirenle gece son filmden dönen aynı sokaktan geçer",
    gecim: "bir matine, bir çeviri, bir de ay sonuna kadar dayanacak bahçe",
  },
  bilir: ["tramvay", "köprü", "heykel"],
  ibadet: { hristiyan: "Kościół św. Stanisława Kostki" },
  karakol: {
    masa: "Bankta bulunan defterin ilk satırını hatırlamanı istediler.",
    cikis: "Dışarıda sahibi gelene kadar bir köpeğin tasmasını tutan memur var.",
  },
  kose: {
    yer: "Perde arkası", tayfa: "Son Sıra", reis: "Yakası Kalkık", renk: "#477256", at: [71.5, 23.5], kuvvet: 3,
    look: [{ skin: 1, hair: 2, style: 4, top: 2, bottom: 1, build: 1, extra: 2 }, { skin: 0, hair: 4, style: 5, top: 3, bottom: 2, build: 1, extra: 4 }],
    soz: {
      tanimaz: "“Sırayı mı arıyorsun?” Duvara dayanmış adam yerinden kıpırdamadı.",
      selam: [
        "Film kaçta?",
        "Defteri evde mi bıraktın?",
        "Parktan mı geliyorsun?",
      ],
      dost: [
        "Otur, sana da battaniye var.",
        "Kurabiyenin yarısı senin.",
        "Kitabı sonra getirirsin.",
      ],
      cay: "İnce bardaktan eline sıcaklık yayıldı. Yağmurdan kaçanlar yanınıza geldi.",
      nobet: "Gösterim bitti. Bütün akşam kapının önünde dikildin.",
      yendi: "Işıklar yanınca herkes yüzünü gördü. Kimse yanına gelmedi.",
      yenildi: "Bir düğmen koptu. Olayı anlatırken iki seansı kaçırdın.",
      senin: "Sıra sana kaldı. Gişedeki kadın artık adını sormuyor.",
      geldi: "Son Sıra kapıya dayandı. Salon seni içeri almadı.",
      aldi: "Bileti aldı, parasını vermedi. Kendi koltuğuna uzaktan baktın.",
    },
  },
  isler: [
    {
      id: "zol.bilet", way: "hizmet", name: "Mahalle Sineması", at: "Mahalle Sineması’nda", x: 71.5, y: 20.5, boss: "zol.olek", mate: "zol.kamil",
      from: hm(14), to: hm(22), days: ALL, tired: 32, open: 36,
      rungs: [{ title: "Yer gösterici", pay: 3140, weeks: 0 }, { title: "Gişe görevlisi", pay: 3790, weeks: 17, need: ["karizma", 4] }, { title: "Salon amiri", pay: 4580, weeks: 49, need: ["irade", 5] }],
      card: "Plac Wilsona’da öğleden geceye üç seans. İlk ikisini geç gelenlere, sonuncuyu çıkmak istemeyenlere anlatacak biri lazım.",
      anlar: [
        an("cift", "Bir çiftin biletleri yan yana. Aralarında bir koridor var. “Korku filmi alırken elimi tutacağına söz vermişti.”",
          ["Yer değiştirmek isteyenleri sor", ["karizma", 4], "Arka sıradan bir kadın kalktı. “Ben zaten en korktuğum yerde çıkarım.” Koridora geçti.", "n6 i2", "İki sıra da aynı anda yer değiştirmek istedi. Olek ışığı açtı.", "n-2 e-3"],
          ["Gişeden ön sırayı göster", null, "İlk sıraya oturdular. Film başlamadan elleri birleşti. “Biraz fazla yakınmış.”", "n3 m2"]),
        an("golge", "Kamil kabinden işaret ediyor. Perdede uzun ince bir gölge dolaşıyor. Salondaki herkes onu da filmden sanıyor.",
          ["Işığın önünü kontrol et", ["zihin", 4], "Kapıdaki süsün ipi sallanıyormuş. İpi bağladın. Bir kişi gölge nereye gitti diye sordu.", "n6 a3", "Elini kaldırdın. Gölgeler beş parmak arttı. Kamil kendi perdesini çekti.", "n-1 a-1"],
          ["Yan kapıyı ört", null, "Cereyan kesildi. Gölge perdenin kıyısında öylece kaldı.", "n3 e-1"]),
        an("fragman", "Bir kadın gişeye geri döndü. “Başta gösterdiğiniz kısacık filmin devamı var mıydı?” Olek elindeki tarih çizelgesini sana uzattı.",
          ["Hatırladığı sahneyi sor", null, "İki dakika boyunca bir evi anlattı. Kendi sinemanızın tanıtımıymış.", "n3 i2"],
          ["Kamil’le gösterim sırasına bak", ["irade", 4], "Fragmanı buldunuz. Kadın vizyon gününü ajandasına yazdı. “Bu kez başını kaçırmam.”", "n6 a2", "İki fragmanda da beyaz ev çıktı. İki ayrı günün programını yazdın.", "n-1 e-2"]),
        an("alkis", "Film bitti. Jenerik de bitti. Arka sırada üç kişi hâlâ oturuyor. Olek “Koltukların altında bir şey mi kaldı?” diye fısıldadı.",
          ["Işıkları biraz daha açık tut", null, "Üçü birden not alıyor. Yarınki film sohbetinde aynı soruyu sormamak için karşılaştırdılar.", "n3 m2"],
          ["Çıkışta sohbet etmeye çağır", ["karizma", 5], "Afişin önünde on kişi daha katıldı. Olek katlanır sandalyeleri çıkardı.", "n6 b2", "Yazanlardan biri gözlüğünü arıyormuş. En arkaya kadar geri döndün.", "n-1 e-3"]),
      ],
    },
    {
      id: "zol.kahvalti", way: "hizmet", name: "Uzun Pazar", at: "Uzun Pazar’da", x: 79.5, y: 20.5, boss: "zol.renia", mate: "zol.lidia",
      from: hm(7), to: hm(15), days: ALL, tired: 35, eats: true, open: 49,
      rungs: [{ title: "Kahvaltı yardımcısı", pay: 3090, weeks: 0 }, { title: "Sıcakçı", pay: 3650, weeks: 15, need: ["irade", 4] }, { title: "Mutfak sorumlusu", pay: 4430, weeks: 46, need: ["zihin", 5] }],
      card: "Hafta içi acele edenlere, pazar sabahı eve dönmek istemeyenlere kahvaltı. Yumurta siparişini Lidia’ya iki kez oku.",
      anlar: [
        an("kivam", "Dört yumurta, dört ayrı kıvam. Bir müşteri yumurtayı kaşıkla tarif etti. “Şurada duracak, şuradan aşağı akacak.”",
          ["Siparişleri zaman sırasına koy", ["zihin", 4], "Renia tabağı uzattı. Adam kaşığı yan yatırıp tam tarif ettiği yerde durdurdu.", "n6 b2", "İki zamanlayıcı aynı anda çaldı. Birini yeniden hazırladın.", "n-1 e-3"],
          ["Lidia’yla masaları paylaş", null, "Lidia kaşık tarifini aldı. Kendi önlüğüne küçük bir şekil çizdi.", "n3 a2"]),
        an("avlu", "Bir grup avludaki masaları birleştirdi. Ağacın gövdesi tam ortaya geldi. Reçel isteyen ayağa kalkıp ağacı dolaşıyor.",
          ["İkinci bir kahvaltı takımı çıkar", null, "İki tarafa da erik reçeli gitti. “Şimdi de öteki taraftakilerle konuşmak için kalkarız.”", "n3 m2"],
          ["Masaları yarım ay gibi diz", ["beden", 4], "Herkes birbirini görüyor. Tam ortaya yeni gelen sandalyesini çekti.", "n6 i2", "Bir masa taşların üstünde oynadı. Lidia altına karton katladı.", "n-1 a-1"]),
        an("kovan", "Elinde boş reçel kavanozuyla biri geldi. “Bu balı kimden alıyorsunuz?” Renia’nın rafında dört kavanoz aynı renk bal var.",
          ["Kapağın altındaki yazıyı ara", ["sokak", 4], "İki küçük harf çıktı. Arka sokakta oturan arıcının kapısını tarif ettin.", "n6 i2", "Kapakların hepsi aynıymış. Satıcının defterini aradın.", "n-1 e-2"],
          ["Renia’yı çağır", null, "Bir kere kokladı. “Bunu sen bana getirmiştin.” Adam güldü. “Doğru, ben kuryeyim. Hangi bahçedendi onu soruyorum.”", "n3 b2"]),
        an("sepet", "Bir sepet kahvaltı tezgâhta kalmış. Etikette yalnız “Pazar, parkın kapısı” yazıyor. Sipariş defteri açık, telefon çalıyor.",
          ["Lidia’yla adresi netleştir", null, "“Pazar, lokantanın adıymış.” Kapıda bekleyen kuryeyi buldunuz.", "n3 a3"],
          ["Telefonu aç, sepeti tarif et", ["karizma", 4], "“İki yeşil peçete koyduk mu?” Peçeteleri görünce doğru kapıyı söylediler.", "n6 m2", "Arayan yeni bir sepet istiyormuş. Bu kez önce adresi yazdın.", "n1 e-2"]),
      ],
    },
    {
      id: "zol.raf", way: "market", name: "Parantez", at: "Parantez’de", x: 29.5, y: 9.5, boss: "zol.klara", mate: "zol.liliana",
      from: hm(10), to: hm(18), days: SIX, tired: 27, smart: true, open: 32,
      rungs: [{ title: "Kitapçı yardımcısı", pay: 2640, weeks: 0 }, { title: "Kitapçı", pay: 3260, weeks: 18, need: ["zihin", 4] }, { title: "Dükkân sorumlusu", pay: 4160, weeks: 55, need: ["karizma", 5] }],
      card: "Żoliborz’da kitabı yazanla ona kızan aynı saatte gelebilir. Çayı Liliana demler. Tartışma uzarsa kepengi sen indirirsin.",
      anlar: [
        an("kapak", "Kapıda iki köpek bekliyor. İçeride sahipleri iki ayrı rafa aynı kitabı koymaya çalışıyor. Biri polisiye diyor, öbürü bahçe kitabı.",
          ["Klara’ya kitabın konusunu oku", null, "“Ben bu kitabı düzelttim. Katili söylemeyeyim, güller sağ kalıyor.” Polisiye rafını gösterdi.", "n3 b2"],
          ["Her rafa birer nüsha öner", ["karizma", 4], "İki yazar ilk kez anlaşabildi. Kitaplarını yan yana imzaladılar.", "n6 i2", "Dükkânda bir tek nüsha kalmış. Liliana sipariş geçti.", "n-1 a-1"]),
        an("yer", "Bir adam kitap getirip aynı rafta yerine koydu. Liliana elini alnına götürdü. “Beni yine eski kütüphaneden hatırladı.”",
          ["Kitabın içindeki damgaya bak", ["zihin", 4], "Arka cepteki kartta Liliana’nın imzası var. “Bunu iş çıkışı ben götürürüm.”", "n6 a3", "Damga silinmiş. Hangi şube olduğunu öğrenmek için adamın peşinden gittin.", "n-1 e-2"],
          ["Adamın yanına bir sandalye çek", null, "Biraz oturduktan sonra yeni yerin adresini yazdı. “Buradan da kendime bir tane alayım.”", "n3 m2"]),
        an("baski", "Yeni baskı geldi. Dükkâna uğrayan yazar kendi adındaki Ł harfine bakıp kalem istedi. Klara çoktan yayınevini aramış.",
          ["Dizgi hatası kaç kitapta, ayır", ["irade", 5], "Sadece dış kapaklar hatalıymış. Yayınevi yenilerini yollayacak. Kalemi kapağıyla birlikte geri aldın.", "n6 b2", "Üst üste aynı satırı okuyunca sen de çizgiyi seçemedin. Liliana kaldığın yerden başladı.", "n-1 e-3"],
          ["Yazara imza kâğıdı uzat", null, "Kendi imzasına da çizgiyi koymayı unutmuş. Bu sefer ikiniz birden fark ettiniz.", "n3 i2"]),
        an("kutu", "Bir koli kitabın içinden üç kuru yaprak çıktı. Birinin üstüne incecik bir kalemle sayfa numarası yazılmış.",
          ["Önce o sayfayı aç", null, "Ağaç türleri anlatılıyor. Yaprağın izi hâlâ sayfanın ortasında. Liliana bir zarf getirdi.", "n3 a2"],
          ["Yaprakların hangi kitaba ait olduğunu araştır", ["zihin", 4], "Aynı el yazısı üç ayrı sırt etiketinde var. Kitapların sahibine haber verdin.", "n6 m2", "Yüzlerce sayfa çevirdin. Bir yaprak daha buldun.", "n-1 e-3"]),
      ],
    },
    {
      id: "zol.pedal", way: "zanaat", name: "Tek Vites", at: "Tek Vites’te", x: 86.5, y: 20.5, boss: "zol.walenty", mate: "zol.sylwan",
      from: hm(8), to: hm(16), days: SIX, tired: 37, open: 43,
      rungs: [{ title: "Bisikletçi çırağı", pay: 2700, weeks: 0 }, { title: "Kalfa", pay: 3430, weeks: 19, need: ["beden", 4] }, { title: "Bisiklet ustası", pay: 4270, weeks: 52, need: ["zihin", 5] }],
      card: "Parkta tura çıkanın sepeti de zili de yerinde dursun. Sabahları Sylwan’a yardım, öğleden sonra teslim. Deneme turuna usta çıkar.",
      anlar: [
        an("zil", "Bir müşterinin bisikletinde iki zil var. “Sağdakine hiç dokunmayın.” Bisiklet ters, gidon sana dönük.",
          ["Bisikletin arkasına geçip işaretle", null, "“İşte o. Köpeğim yalnız o sesi tanıyor.” Kapının önünde bir kuyruk sallandı.", "n3 m2"],
          ["Müşteriye iki zilin sesini sor", ["karizma", 4], "Birini ince, birini tok sesle taklit etti. Pan Walenty çekmeceden doğru kutuyu çıkardı.", "n6 b2", "İki ses de aynı geldi. Sylwan kendisi sordu.", "n-1 a-1"]),
        an("sepet", "Çiçekçi, bisikletini yanına yirmi boş saksıyla getirdi. Dar bahçe kapısından geçebileceği bir sepet arıyor.",
          ["Kapının enini birlikte ölç", ["beden", 4], "Pan Walenty’nin eski dar sepetlerinden ikisi yan yana sığdı. Saksıları yerleştirdiniz.", "n6 i2 e-2", "İki kapı varmış. Ölçtüğün, komşunun bahçesine açılıyor.", "n-1 e-3"],
          ["Sylwan’la saksıları iç içe koy", null, "Saksılar tek sepete sığdı. “Toprağı ikinci turda götürürüm.”", "n3 a3"]),
        an("cizgi", "İki kiralık bisiklet aynı renge boyanmış. Parktan dönen çift eşyalarını farklı sepetlere bırakmış. Birinde kitap, öbüründe termos.",
          ["Eşyaları tarif etmelerini iste", null, "Kitabın arasındaki notun hangi sayfada olduğunu bile söylediler. Termos ortakmış.", "n3 m2"],
          ["Teslim fotoğrafındaki çiziklere bak", ["zihin", 4], "Sepetlerin birinde yıldız gibi bir çizik seçtin. Eşyaları sahiplerine verirken yıldızı gösterdin.", "n6 i2", "İki sepet teslimden sonra değişmiş. Fotoğrafı Sylwan’a götürdün.", "n-1 e-2"]),
        an("saat", "Öğleden sonra son teslim. Adam bisikletini almaya patenle geldi. Kapı önünde durdu. “Sabah buraya nasıl geldiğimi unuttum.”",
          ["Patenler için bir torba bul", ["sokak", 4], "Ayakkabıları dükkânda bıraktığını da hatırladı. Kutusu hâlâ taburenin altında.", "n6 m2", "Torbaların hepsi küçük. Sylwan boş bir sırt çantası getirdi.", "n-1 a-1"],
          ["Yarın için emanete al", null, "Fişin altını iki kez çizdi. “Yarın yürüyerek geleceğim. Siz de hatırlatın.”", "n3 i2"]),
      ],
    },
  ],
  gunu: {
    ad: "Açık havada kahvaltı", ay: 6, gun: 10, from: hm(8), to: hm(13), x: 51, y: 18, r: 6, moral: 8,
    etiket: "Ortak sofraya yer aç",
    anlat: "Önce masayı ağacın gölgesine taşıdınız. Sonra güneş kaydı. Bir uçtan daha tutman gerekti.",
    soz: "Reçel kavanozu sofranın sonuna varmadan bitti. Dönerken içi kiraz doluydu.",
  },
};

export const semt: Semt = {
  ...yer, ...halk(HALK, yer.plan, yer.kapilar), kediler: KEDILER, evSahibi: EV_SAHIBI, yolda: YOLDA, soylenti: SOYLENTI, sohbet: SOHBET, hikayeler: HIKAYELER,
};
