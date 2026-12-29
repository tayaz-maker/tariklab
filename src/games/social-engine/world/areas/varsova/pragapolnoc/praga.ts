// PRAGA-PÓŁNOC · Sağ yaka. Fabrika çevrili, henüz çarşı değil.
// Yön: Soldan sağa tramvayla doğuya, plac Wileński'den Targowa boyunca güneye, sonra yürüyerek Ząbkowska'dan doğuya.
// Sıra: Park Praski karşısında św. Florian > cerkiew > plac Wileński > Targowa (üstte doğu yakası) > Ząbkowska > Brzeska > Markowska > Koneser
// Tanınan: Park Praski ve çelik zürafa, Katedra św. Floriana, Cerkiew św. Marii Magdaleny, Dworzec Wileński, Targowa 61/63, Bazar Różyckiego, Muzeum Warszawskiej Pragi, Ząbkowska 13, avlu şapeli, Koneser
// Kaynak: www.openstreetmap.org/#map=16/52.2528/21.0365
// Kaynak: zdm.waw.pl/miejski-system-informacji/obszary-msi/dzielnica-praga-polnoc/
// Kaynak: zzw.waw.pl/nasze-tereny/parki/park-praski/
// Kaynak: commons.wikimedia.org/wiki/File:Park_Praski_w_Warszawie_2017a.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Rze%C5%BAba_%C5%BByrafa_z_Parku_Praskiego.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Warszawa_Wile%C5%84ska_2015_07.jpg
// Kaynak: commons.wikimedia.org/wiki/File:C15_Dworzec_Wile%C5%84ski_-_wej%C5%9Bcie%2C_Dzie%C5%84_Otwarty_Metra%2C_2014-11-09.jpg
// Kaynak: koneser.eu/o-koneserze/
// Kaynak: go2warsaw.pl/spacer-po-pradze-polnoc/
// Kaynak: muzeumpragi.pl/o-muzeum/
// Kaynak: metro.waw.pl/metro-warszawskie/linia-m2/odcinek-centralny-ii-linii-metra/
// Kaynak: commons.wikimedia.org/wiki/File:Cerkiew_Św._Marii_Magdaleny_w_Warszawie.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Warszawa_katedra_sw_Floriana.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Ogrodzenie_Koneser_ul.Ząbkowska_27%2731.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Koneser_warszawa_praga.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Bazar_Różyckiego_wejście_od_ulicy_Targowej.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Warszawa_ul_Ząbkowska_13.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Targowa_61_i_63_warszawa.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Kapliczka_ul._Ząbkowska_12_w_Warszawie.JPG
// Kaynak: commons.wikimedia.org/wiki/File:Muzeum_Warszawskiej_Pragi_2015.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Sw_Florian.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Cerkiew_św._Marii_Magdaleny_Warszawa_01.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Koneser_8.jpg
// Kaynak: jechac.pl/warszawa/linia/26
import { hm } from "../../../../core/time.ts";
import { ALL, SIX, an } from "../../../kisi.ts";
import { bakkal, cayOcagi, daire, dukkan, lokanta } from "../../../oda.ts";
import { halk } from "../../halk.ts";
import { EV_SAHIBI, HALK, KEDILER, SOHBET, SOYLENTI, YOLDA } from "./praga.halk.ts";
import { HIKAYELER } from "./praga.hikayeler.ts";
import type { Semt } from "../../semt.ts";
import { MEKANLAR } from "./praga.mekanlar.ts";
import { MULK } from "./praga.mulk.ts";
import { msi } from "../ortak.yapilar.ts";
import { ev } from "../evler.yapilar.ts";
import { YAPILAR } from "./praga.yapilar.ts";

// Al. Solidarności divides Nowa and Stara Praga. Across Markowska, the enamel strip changes again.
const signs = msi("STARA PRAGA", [
  [3.8, 8.5, "PARK", "PRASKI", "NOWA PRAGA"],
  [3.7, 14.4, "ALEJA", "SOLIDARNOŚCI"],
  [15.6, 25.2, "ULICA", "JAGIELLOŃSKA"],
  [24.6, 14.6, "PLAC", "WILEŃSKI"],
  [37.45, 14.9, "ULICA", "TARGOWA"],
  [59.6, 24.9, "BAZAR", "RÓŻYCKIEGO"],
  [54, 13, "ULICA", "ZĄBKOWSKA"],
  [79.4, 13.65, "ULICA", "BRZESKA"],
  [97.65, 8, "ULICA", "MARKOWSKA"],
  [106.7, 12.25, "ULICA", "ZĄBKOWSKA", "SZMULOWIZNA"],
  [113.45, 12.27, "ULICA", "NIEPORĘCKA", "SZMULOWIZNA"],
]);

const yer: Omit<Semt, "kisiler" | "kadinlar" | "bekar" | "own" | "bio" | "kediler"> = {
  on: "prg.",
  plan: {
    sea: false,
    ground: [
      [1, 3, 119, 20, "ALLEY"], [1, 20, 119, 26, "COBBLE"],
      // Tram 26 bends at plac Wileński. Unroll the turn and end the rails at the Ząbkowska stop.
      [1, 9, 45, 13, "COBBLE"], [1, 3, 13, 9, "GRASS"], [1, 6, 8, 7, "PLAZA"], [7, 5, 12, 6, "PLAZA"],
      [11, 5, 12, 9, "PLAZA"], [14, 13, 17, 20, "PLAZA"], [21, 3, 32, 9, "PLAZA"], [23, 13, 27, 20, "PLAZA"],
      [36, 13, 39, 20, "PLAZA"], [48, 7, 52, 9, "PLAZA"], [46, 9, 60, 11, "PLAZA"], [44, 13, 51, 14, "PLAZA"],
      // Targowa 50/52 and the gate at 54 edge the market to the south of Ząbkowska.
      [50, 18, 67, 20, "PLAZA"], [60, 13, 67, 19, "PLAZA"], [57, 10, 70, 12, "PLAZA"],
      [67, 11, 82, 13, "PLAZA"], [78, 3, 83, 20, "PLAZA"], [80, 12, 97, 14, "PLAZA"],
      [70, 14, 74, 19, "PLAZA"], [96, 3, 99, 14, "PLAZA"], [96, 11, 115, 13, "PLAZA"],
      [112, 10, 119, 12, "PLAZA"], [93, 14, 97, 16, "PLAZA"],
    ],
    buildings: [
      { id: "prg.cerkiew", name: "Cerkiew św. Marii Magdaleny", x0: 13, y0: 3, x1: 21, y1: 9, floors: 4, res: [17, 9] },
      { id: "prg.karakol", name: "Praga Polis Merkezi", x0: 32, y0: 3, x1: 36, y1: 8, floors: 4, res: [34, 8] },
      { id: "prg.blok", name: "Beş Balkon", x0: 36, y0: 3, x1: 42, y1: 9, floors: 5, res: [37, 9], venue: true, door: { out: [39, 9], in: [39, 8] } },
      { id: "prg.bakkal", name: "Kese", x0: 42, y0: 3, x1: 48, y1: 9, floors: 3, res: [43, 9], venue: true, door: { out: [45, 9], in: [45, 8] } },
      { id: "prg.cati", name: "Mavi Pencere", x0: 48, y0: 3, x1: 52, y1: 7, floors: 4, residential: true, res: [50, 7] },
      { id: "prg.kitap", name: "Kâğıt Fener", x0: 52, y0: 3, x1: 58, y1: 9, floors: 4, res: [53, 9], venue: true, door: { out: [55, 9], in: [55, 8] } },
      { id: "prg.bar", name: "Arka Oda", x0: 58, y0: 3, x1: 64, y1: 9, floors: 4, res: [59, 9], venue: true, door: { out: [61, 9], in: [61, 8] } },
      { id: "prg.sahne", name: "Teneke Sahne", x0: 64, y0: 3, x1: 70, y1: 9, floors: 4, res: [65, 9], venue: true, door: { out: [67, 9], in: [67, 8] } },
      { id: "prg.zabkowska", name: "Ząbkowska 13", x0: 70, y0: 3, x1: 80, y1: 8, floors: 2, residential: true, res: [75, 8] },
      { id: "prg.tamir", name: "Çın Çın", x0: 83, y0: 3, x1: 89, y1: 9, floors: 3, res: [84, 9], venue: true, door: { out: [86, 9], in: [86, 8] } },
      { id: "prg.mural", name: "Boyalı Ev", x0: 89, y0: 3, x1: 96, y1: 9, floors: 5, res: [92, 9] },
      { id: "prg.koneser", name: "Koneser duvarı", x0: 99, y0: 3, x1: 112, y1: 9, floors: 4, res: [105, 9] },
      { id: "prg.duvar", name: "İskele Evleri", x0: 112, y0: 3, x1: 115, y1: 7, floors: 4, res: [113, 7] },
      { id: "prg.terzi", name: "İlik", x0: 115, y0: 3, x1: 119, y1: 8, floors: 3, res: [117, 8] },
      { id: "prg.biber", name: "Biber Apartmanı", x0: 1, y0: 15, x1: 4, y1: 20, floors: 4, res: [2, 20] },
      { id: "prg.florian", name: "Katedra św. Floriana", x0: 4, y0: 14, x1: 14, y1: 20, floors: 5, res: [9, 20] },
      { id: "prg.ev", name: "Tuğla Ev", x0: 17, y0: 16, x1: 20, y1: 20, floors: 4, res: [18, 20] },
      { id: "prg.eczane", name: "İki Yaprak", x0: 20, y0: 15, x1: 23, y1: 19, floors: 3, res: [21, 19] },
      { id: "prg.targowa", name: "Targowa 61 i 63", x0: 27, y0: 14, x1: 36, y1: 20, floors: 5, residential: true, res: [31, 20] },
      { id: "prg.muze", name: "Muzeum Warszawskiej Pragi", x0: 39, y0: 15, x1: 50, y1: 20, floors: 3, res: [44, 20] },
      { id: "prg.bazar", name: "Bazar Różyckiego", x0: 50, y0: 14, x1: 60, y1: 18, floors: 2, res: [55, 18] },
      { id: "prg.kemer", name: "Kemer Altı", x0: 67, y0: 14, x1: 70, y1: 20, floors: 3, residential: true, res: [68, 20] },
      { id: "prg.mor", name: "Leylak Katı", x0: 75, y0: 16, x1: 78, y1: 20, floors: 4, res: [76, 20] },
      { id: "prg.kahve", name: "Sıcak Bardak", x0: 81, y0: 14, x1: 87, y1: 20, floors: 3, res: [82, 20], venue: true, door: { out: [84, 20], in: [84, 19] } },
      { id: "prg.avlu", name: "Paslı Avlu", x0: 87, y0: 14, x1: 93, y1: 20, floors: 4, res: [88, 20], venue: true, door: { out: [90, 20], in: [90, 19] } },
      { id: "prg.konak", name: "Avlu Hanı", x0: 93, y0: 16, x1: 97, y1: 20, floors: 4, res: [95, 20] },
      { id: "prg.lokanta", name: "Üç Çatal", x0: 97, y0: 14, x1: 104, y1: 20, floors: 3, res: [98, 20], venue: true, door: { out: [100, 20], in: [100, 19] } },
      { id: "prg.mulk", name: "Koltuk Kabuğu", x0: 104, y0: 14, x1: 110, y1: 20, floors: 4, res: [107, 20] },
      { id: "prg.sube", name: "Kalay İş Hanı", x0: 110, y0: 14, x1: 116, y1: 20, floors: 4, res: [111, 20], venue: true, door: { out: [113, 20], in: [113, 19] } },
      { id: "prg.berber", name: "Kırk Makas", x0: 116, y0: 15, x1: 119, y1: 19, floors: 3, res: [117, 19] },
    ],
    odalar: [
      daire("prg.blok", 36, 3),
      bakkal(42, 3),
      dukkan("kitap", 52, 3, 6, "books"),
      dukkan("tamir", 83, 3, 6, "elektrik"),
      dukkan("bar", 58, 3, 6, "shelf"),
      dukkan("sahne", 64, 3, 6, "tel"),
      cayOcagi(81, 14),
      daire("prg.avlu", 87, 14),
      lokanta(97, 14),
      dukkan("sube", 110, 14, 6, "kutu"),
    ],
    props: [
      ["pump", 118, 19], ["tree", 1, 3, 0], ["tree", 5, 3, 1], ["tree", 7, 3, 2],
      ["tree", 11, 3, 3], ["tree", 10, 6, 0], ["tree", 12, 8, 2], ["tree", 16, 17, 1],
      ["tree", 19, 13, 1], ["tree", 95, 15, 3], ["tree", 97, 4, 2], ["tree", 74, 18, 1],
      ["tree", 6, 24, 2], ["tree", 30, 24, 0], ["tree", 52, 24, 2], ["tree", 70, 24, 3],
      ["tree", 88, 24, 2], ["tree", 94, 24, 0], ["tree", 104, 24, 3], ["tree", 113, 24, 1],
      ["crate", 47, 13, 1], ["crate", 66, 18, 0], ["crate", 106, 24, 1], ["bikes", 39, 24],
    ],
    benches: [["b0", 3, 24, "y"], ["b1", 6, 7, "y"], ["b2", 9, 4, "y"], ["b3", 34, 24, "y"],
      ["b4", 47, 24, "y"], ["b5", 65, 24, "y"], ["b6", 75, 24, "y"], ["b7", 90, 24, "y"],
      ["b8", 101, 24, "y"], ["b9", 115, 24, "y"]],
    tables: [["sofra0", "teaOut", "ttable", 83, 24, "x"], ["sofra1", "teaOut", "ttable", 80, 18, "x"]],
    spots: [
      ["w.corap", "work", 60.5, 16.5, 0, 1], ["w.borek", "work", 64.5, 16.5, 0, 1], ["w.busk", "work", 92.5, 11.5, 0, 1],
      ["meet0", "meet", 6.5, 12.5, 1, 0], ["meet1", "meet", 5.5, 6.5, -1, 0], ["meet2", "meet", 11.5, 6.5, 1, 0],
      ["meet3", "meet", 33.5, 12.5, -1, 0], ["meet4", "meet", 46.5, 21.5, 1, 0], ["meet5", "meet", 65.5, 19.5, -1, 0],
      ["meet6", "meet", 63.5, 12.5, 1, 0], ["meet7", "meet", 70.5, 22.5, -1, 0], ["meet8", "meet", 85.5, 13.5, 1, 0],
      ["meet9", "meet", 96.5, 11.5, -1, 0], ["meet10", "meet", 108.5, 12.5, 1, 0], ["feed", "feed", 7.5, 6.5, 0, 1],
      ["aud15", "aud", 91.5, 12.5, 1, 0], ["aud16", "aud", 93.5, 12.5, -1, 0], ["aud17", "aud", 92.5, 13.5, 0, -1],
    ],
    solid: [[21, 24, 24, 25], [21, 6, 25, 7], [26, 3, 32, 8], [60, 14, 63, 15], [64, 14, 67, 15],
      [71, 16, 73, 17], [63, 18, 64, 19], [2, 4, 4, 5], [80, 3, 83, 6]],
    lamps: [[2, 12.85], [13, 12.85], [21, 12.85], [28, 12.85], [36, 12.85], [49, 12.85],
      [59, 12.85], [69, 12.85], [78, 12.85], [89, 12.85], [96, 12.85], [110, 12.85],
      [7, 23.95], [19, 23.95], [35, 23.95], [46, 23.95], [56, 23.95], [68, 23.95],
      [78, 23.95], [88, 23.95], [99, 23.95], [113, 23.95]],
    services: [
      { id: "karakol", label: "Praga Polis Merkezi · İçeri gir", x: 34, y: 8.5 },
      { id: "sube", label: "Şube · Kalay İş Hanı", x: 114.5, y: 17.5 },
      { id: "benzin", label: "Pompaya yanaş · Çıkış", x: 118.5, y: 20.5 },
      { id: "ibadet", label: "Cerkiew św. Marii Magdaleny · İbadet et", x: 17.5, y: 9.5 },
      { id: "berber", label: "Kırk Makas · Tıraş ol", x: 117.5, y: 19.5 },
      { id: "eczane", label: "İki Yaprak · İlaç al", x: 21.5, y: 19.5 },
      { id: "terzi", label: "İlik · Ölçü ver", x: 117.5, y: 8.5 },
      { id: "atm", label: "Bankamatik · Kalay İş Hanı", x: 111.5, y: 20.5 },
      { id: "atm", label: "Bankamatik · Kese", x: 43.5, y: 9.5 },
    ],
    homes: ["prg.blok", "prg.blok", "prg.avlu", "prg.avlu", "prg.avlu"],
    bins: [[12, 6], [38, 24], [59, 19], [65, 13], [81, 24], [115, 13]],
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
    naps: [[5.5, 5.5], [10.5, 7.5], [62.5, 18.5], [97.5, 7.5]],
    hours: {
      cay: [420, 1380], bakkal: [420, 1320], lokanta: [600, 1200],
      "prg.bakkal": [420, 1320], "prg.kitap": [540, 1140], "prg.tamir": [540, 1020],
      "prg.bar": [1020, 1440], "prg.sahne": [720, 1440], "prg.kahve": [420, 1380],
      "prg.lokanta": [600, 1200], "prg.sube": [480, 1200],
    },
    boxes: [
      { id: "prg.atm", ad: "Bankamatiğin", x: 111.5, y: 20, yon: 0, r: 3.4, kimin: "" },
      { id: "prg.durak", ad: "Durak kamerasının", x: 22.4, y: 23.75, yon: 2, r: 3.8, kimin: "" },
    ],
    names: [[1, 3, 13, 9, "Park Praski"], [1, 9, 21, 14, "Aleja Solidarności"],
      [21, 3, 32, 9, "Plac Wileński"], [21, 9, 27, 20, "Plac Wileński"], [14, 14, 17, 23, "Jagiellońska"],
      [25, 9, 45, 14, "Targowa"], [23, 14, 50, 26, "Targowa"], [50, 13, 67, 20, "Bazar Różyckiego"],
      [70, 14, 75, 20, "Ząbkowska 12"], [78, 12, 81, 20, "Brzeska"], [96, 3, 99, 16, "Markowska"],
      [112, 7, 115, 12, "Nieporęcka"], [45, 8, 119, 14, "Ząbkowska"], [0, 0, 120, 36, "Praga-Północ"]],
    park: { arabalar: [[10, 23.1, 0],[37, 23.2, 0],[55, 23.1, 0],[96.5, 23.2, 0]], motorlar: [[43, 23.55, 0],[105, 23.55, 0]] },
    trafik: [[67, 12, 22, 1],[81, 9, 22, 1]],
    hat: { yeni: true, duraklar: [[7.5, "Park Praski"], [24.5, "Dworzec Wileński"], [40.5, "Ząbkowska"]], soz: "Birinin pazar arabası kapıya takıldı. İnenler elden ele dolaştırıp sahibine yetiştirdi." },
    look: {
      houses: {
        "prg.florian": { wall: "#bb937c", trim: "#e8dfc8", roof: "tile", top: "#615456", anit: "florian" },
        "prg.karakol": { wall: "#d0c4a8", trim: "#e8dfc8", roof: "tile", top: "#875246", anit: "karakol", sign: ["POLICJA", "#283450", "#fff8e8"] },
        "prg.cerkiew": { wall: "#b1a399", trim: "#e8dfc8", roof: "flat", top: "#68444b", anit: "cerkiew" },
        "prg.targowa": { wall: "#c2a27c", trim: "#e8dfc8", roof: "tile", top: "#7c5548", anit: "targowa" },
        "prg.blok": { wall: "#b7a98f", trim: "#e8dfc8", roof: "tile", top: "#753d42", balcony: true, shutter: "#753d42" },
        "prg.bakkal": { wall: "#bc8361", trim: "#e8dfc8", roof: "flat", top: "#693b34", sign: ["SPOŻYWCZY", "#65232c", "#fde9b4"], goods: "food" },
        "prg.kitap": { wall: "#bb937c", trim: "#e8dfc8", roof: "tile", top: "#615456", sign: ["KSIĘGARNIA", "#213a44", "#faf0da"], goods: "plain", awning: ["#213a44", "#fff1d0"] },
        "prg.zabkowska": { wall: "#d0c4a8", trim: "#e8dfc8", roof: "tile", top: "#875246", anit: "zabkowska" },
        "prg.cati": { wall: "#b1a399", trim: "#e8dfc8", roof: "flat", top: "#68444b", anit: "cati" },
        "prg.terzi": { wall: "#c2a27c", trim: "#e8dfc8", roof: "tile", top: "#7c5548", anit: "terzi" },
        "prg.tamir": { wall: "#b7a98f", trim: "#e8dfc8", roof: "tile", top: "#753d42", sign: ["RADIO", "#285052", "#fde3c8"], goods: "plain" },
        "prg.mural": { wall: "#bc8361", trim: "#e8dfc8", roof: "flat", top: "#693b34", anit: "mural" },
        "prg.bar": { wall: "#bb937c", trim: "#e8dfc8", roof: "tile", top: "#615456", sign: ["ZAPLECZE", "#213a44", "#faf0da"], goods: "plain", awning: ["#213a44", "#fff1d0"] },
        "prg.sahne": { wall: "#d0c4a8", trim: "#e8dfc8", roof: "tile", top: "#875246", sign: ["SCENA", "#373045", "#efdfaf"], goods: "plain" },
        "prg.koneser": { wall: "#b1a399", trim: "#e8dfc8", roof: "flat", top: "#68444b", anit: "koneser" },
        "prg.duvar": { wall: "#c2a27c", trim: "#e8dfc8", roof: "tile", top: "#7c5548", anit: "duvar" },
        "prg.biber": { wall: "#b7a98f", trim: "#e8dfc8", roof: "tile", top: "#753d42", anit: "biber" },
        "prg.eczane": { wall: "#bc8361", trim: "#e8dfc8", roof: "flat", top: "#693b34", anit: "eczane" },
        "prg.muze": { wall: "#bb937c", trim: "#e8dfc8", roof: "tile", top: "#615456", anit: "muze" },
        "prg.ev": { wall: "#d0c4a8", trim: "#e8dfc8", roof: "tile", top: "#875246", anit: "ev" },
        "prg.bazar": { wall: "#b1a399", trim: "#e8dfc8", roof: "flat", top: "#68444b", anit: "bazar" },
        "prg.kahve": { wall: "#c2a27c", trim: "#e8dfc8", roof: "tile", top: "#7c5548", sign: ["KAWA", "#56372c", "#ffe6b4"], goods: "tea", awning: ["#56372c", "#fff1d0"] },
        "prg.avlu": { wall: "#b7a98f", trim: "#e8dfc8", roof: "tile", top: "#753d42", balcony: true, shutter: "#753d42" },
        "prg.konak": { wall: "#bc8361", trim: "#e8dfc8", roof: "flat", top: "#693b34", anit: "konak" },
        "prg.lokanta": { wall: "#bb937c", trim: "#e8dfc8", roof: "tile", top: "#615456", sign: ["BAR MLECZNY", "#213a44", "#faf0da"], goods: "food", awning: ["#213a44", "#fff1d0"] },
        "prg.mulk": { wall: "#d0c4a8", trim: "#e8dfc8", roof: "tile", top: "#875246", anit: "mulk" },
        "prg.sube": { wall: "#b1a399", trim: "#e8dfc8", roof: "flat", top: "#68444b", sign: ["BIURO", "#3e6050", "#fff0bf"], goods: "plain" },
        "prg.kemer": { wall: "#c2a27c", trim: "#e8dfc8", roof: "tile", top: "#7c5548", anit: "kemer" },
        "prg.mor": { wall: "#b7a98f", trim: "#e8dfc8", roof: "tile", top: "#753d42", anit: "mor" },
        "prg.berber": { wall: "#bc8361", trim: "#e8dfc8", roof: "flat", top: "#693b34", anit: "berber" },
      },
      floors: {
        "prg.blok": ["#97714e", "#674938"], "prg.bakkal": ["#8ca8b5", "#617e82"],
        "prg.kitap": ["#785766", "#553549"], "prg.tamir": ["#599178", "#84ac99"],
        "prg.bar": ["#b66d45", "#d09964"], "prg.sahne": ["#97714e", "#674938"],
        "prg.kahve": ["#8ca8b5", "#617e82"], "prg.avlu": ["#785766", "#553549"],
        "prg.lokanta": ["#599178", "#84ac99"], "prg.sube": ["#b66d45", "#d09964"],
      },
      tones: {
        walk: ["#bcb2ac", "#c9bbb3", "#baaeab"], walkJ: "#867974", road: "#554c54", roadD: "#4c474e",
        plaza: ["#b8a7a0", "#b5aaa1", "#cebaab", "#b19a93"], plazaJ: "#826760", grass: ["#5d8a57", "#6e9658", "#8ead60"],
        alley: ["#9b7464", "#b8866d", "#c38e76"], alleyJ: "#755042",
      },
      resimler: {
        ...YAPILAR, ...signs.resimler,
        karakol: ev("modern", 4, 2, 2, "POLICJA"),
        cati: ev("praga", 4, 2, 1),
        duvar: ev("praga", 3, 1, 2),
        terzi: ev("kamienica", 4, 2, 1, "KRAWIEC"),
        biber: ev("kamienica", 3, 1, 0),
        ev: ev("praga", 3, 1, 0),
        eczane: ev("kamienica", 3, 1, 2, "APTEKA"),
        kemer: ev("praga", 3, 1, 1),
        mor: ev("kamienica", 3, 1, 1),
        konak: ev("praga", 4, 2, 2),
        berber: ev("kamienica", 3, 1, 0, "FRYZJER"),
        sundurma: {
          w: 66, h: 42, ox: 0, oy: -42, sh: [33, 39, 32, 3],
          ciz: [
            ["blok", 5, 9, 54, 26, "#b32035"], ["r", 7, 11, 32, 18, "#76aeba"], ["r", 8, 12, 30, 16, "#528297"],
            ["l", 9, 20, 15, 13, "#a3d5d1"], ["l", 11, 22, 19, 13, "#a3d5d1"], ["r", 23, 11, 2, 20, "#b32035"],
            ["blok", 41, 12, 15, 20, "#fae4b6"], ["r", 45, 16, 2, 13, "#ad2234"], ["r", 44, 18, 8, 1, "#3d5171"], ["r", 44, 23, 7, 1, "#3d5171"],
            ["r", 5, 25, 2, 15, "#172a41"], ["r", 57, 26, 2, 14, "#172a41"], ["blok", 10, 31, 25, 5, "#c57a48"],
            ["blok", 2, 2, 62, 10, "#ad2234"], ["harf", 9, 3, "WILEŃSKI", "#fffeca"],
          ],
          gece: [["r", 6, 11, 50, 1, "#9fefff"]], parlak: [[3, 2, 60, 9], [41, 12, 15, 20]], projektor: [[24, 21, 36, "#82dcec"]],
        },
        kasa: {
          w: 40, h: 36, ox: 0, oy: -36,
          ciz: [
            ["blok", 2, 10, 35, 24, "#76412d"], ["r", 3, 13, 32, 3, "#efa556"], ["r", 3, 22, 32, 3, "#d68e40"],
            ["r", 6, 6, 8, 6, "#af3526"], ["r", 14, 3, 9, 9, "#628a4b"], ["r", 24, 5, 9, 7, "#c5452a"],
          ],
        },
      },
      levhalar: signs.levhalar,
      yazilar: { bufe: "PRASA" },
      decor: [
        ...signs.decor,
        { k: "zyrafa", x: 2, y: 5.4 }, { k: "merdiven", x: 21.2, y: 7.2 }, { k: "dworzec", x: 26, y: 8 },
        { k: "sundurma", x: 20.9, y: 25 }, { k: "stragan", x: 60, y: 15 }, { k: "buda", x: 63.9, y: 15 },
        { k: "kasa", x: 62.6, y: 19 }, { k: "kapliczka", x: 70.9, y: 17 }, { k: "galeria", x: 80, y: 6 },
        { k: "pot", x: 36.2, y: 9.65, a: 0 }, { k: "notice", x: 42.2, y: 9.65, a: 1 },
        { k: "board", x: 52.2, y: 9.65, a: 0 }, { k: "board", x: 58.2, y: 9.65, a: 1 },
        { k: "pot", x: 64.2, y: 9.65, a: 0 }, { k: "notice", x: 83.2, y: 9.65, a: 0 },
        { k: "pot", x: 81.2, y: 20.65, a: 1 }, { k: "notice", x: 87.2, y: 20.65, a: 0 },
        { k: "pot", x: 97.2, y: 20.65, a: 1 }, { k: "board", x: 110.2, y: 20.65, a: 0 },
      ],
      flags: [[60, 20, 5, "isik"], [89, 13.9, 5, "isik"]],
      birds: [7.5, 6.5],
      short: {
        "prg.florian": "Katedral", "prg.karakol": "Polis", "prg.cerkiew": "Cerkiew", "prg.targowa": "Targowa", "prg.blok": "Balkon",
        "prg.bakkal": "Market", "prg.kitap": "Kitap", "prg.zabkowska": "Ząbkowska", "prg.cati": "Mavi", "prg.terzi": "Terzi",
        "prg.tamir": "Radyo", "prg.mural": "Resim", "prg.bar": "Bar", "prg.sahne": "Sahne", "prg.koneser": "Şantiye",
        "prg.duvar": "İskele", "prg.biber": "Biber", "prg.eczane": "Eczane", "prg.muze": "Praga Müzesi", "prg.ev": "Tuğla",
        "prg.bazar": "Pazar", "prg.kahve": "Kahve", "prg.avlu": "Avlu", "prg.konak": "Han", "prg.lokanta": "Lokanta",
        "prg.mulk": "Döşeme", "prg.sube": "Şube", "prg.kemer": "Kemer", "prg.mor": "Leylak", "prg.berber": "Berber",
      },
      labels: [[7, 6, "Park Praski"], [32, 11, "Targowa"], [61, 18, "Bazar"], [72, 16, "Avlu"],
        [105, 11, "Koneser"]],
    },
  },
  mekanlar: MEKANLAR, mulk: MULK,
  kapilar: [
    { tur: "durak", ad: "Dworzec Wileński · Targowa", x: 25.5, y: 23.5 },
    { tur: "metro", ad: "Dworzec Wileński · M2", x: 22.5, y: 9.5 },
  ],
  imza: {
    yer: "Targowa’da rayı izle. Pazardan sonra sağır duvarı boyalı avluyu ara.",
    ses: "bir radyo maç veriyor, öteki aynı maçı iki saniye sonra",
    hava: "nemli tuğla ve kızgın soğanın kokusu",
    gun: "pazar gün ağarırken kurulur, sonrasında tabureleri avluya çekerler",
    gecim: "biri kumaşı tersine çevirir, biri eski sandalyeyi yeniden gerer",
  },
  bilir: ["tramvay", "köprü", "heykel"],
  ibadet: { hristiyan: "Cerkiew św. Marii Magdaleny" },
  karakol: {
    masa: "“Radyonun sapı kırık mıydı?” İki tane bulmuşlar.",
    cikis: "Targowa’nın gürültüsü kapı açılır açılmaz içeri doldu.",
  },
  kose: {
    yer: "Boyanın altı", tayfa: "İkinci Kat", reis: "Çentikli Olek", renk: "#843435", at: [95.5, 12.5], kuvvet: 3,
    look: [{ skin: 1, hair: 2, style: 4, top: 2, bottom: 1, build: 1, extra: 2 }, { skin: 0, hair: 4, style: 5, top: 3, bottom: 2, build: 1, extra: 4 }],
    soz: {
      tanimaz: "“Buradan kestirme yok.” Adam önündeki tabureyi çekmedi.",
      selam: [
        "Radyo çalışıyor mu?",
        "Yeni boyandı, yaslanma.",
        "Pazar toplandı mı?",
      ],
      dost: [
        "Montu bırak, yerin hazır.",
        "Bizim masaya çay gelir birazdan.",
        "Kulağını ver, maçı dinle.",
      ],
      cay: "Bardağı tabağa koyunca boş avlu çınladı.",
      nobet: "Islak duvara yaslandın. Sabah montu değiştirmek için eve döndün.",
      yendi: "Tabureyi içeri aldılar. Avluda selamın kesildi.",
      yenildi: "Kırık radyo kucağında kaldı. Tamirine iki günlük gitti.",
      senin: "Duvarın dibinde tek kaldın. Bakkal artık veresiye yazmıyor.",
      geldi: "İkinci Kat’a yeniden ışık yandı. Kimse sana seslenmedi.",
      aldi: "Olek avucunu kapattı. Akşama pazar parası kalmadı.",
    },
  },
  isler: [
    {
      id: "prg.tezgah", way: "market", name: "Bazar Różyckiego", at: "Bazar Różyckiego’da", x: 55.5, y: 18.5, boss: "prg.kazimierz", mate: "prg.elwira",
      from: hm(7), to: hm(15), days: SIX, tired: 39, open: 56,
      rungs: [{ title: "Pazar yardımcısı", pay: 2680, weeks: 0 }, { title: "Sıra görevlisi", pay: 3230, weeks: 14, need: ["beden", 4] }, { title: "Pazar sorumlusu", pay: 4090, weeks: 50, need: ["sokak", 5] }],
      card: "Sabah yedide Targowa tarafında ol. Tente açılacak, geçit boş kalacak. Yerini unutan olursa Elwira çorabın renginden tanıyor.",
      anlar: [
        an("duvak", "Gelinlik torbası yan tezgâhtan taşıyor. Elwira askıyı gösterdi. “Şu duvağın altından dört çift yün çorap sattım.”",
          ["Askıyı birlikte içeri çevirin", null, "Duvak kurtuldu. Elwira askıya bir çift beyaz çorap astı. “Takım olsun.”", "n3 a3"],
          ["Aynayı boş köşeye taşı", ["beden", 4], "Orada boydan görünüyormuş. Gelinlikçi askıyı da aldı, peşinden geldi.", "n6 i2", "İki tezgâh arasından geçemedin. Aynayı götürdüğün gibi geri getirdin.", "n-1 e-4"]),
        an("kapak", "İçi dolu iki tencere aynı tabureye bırakılmış. Sahiplerinin ikisi de kendi tencerem benim elimin sıcaklığından belli, diyor.",
          ["Kapağı kaldırmadan ne piştiğini sor", ["sokak", 4], "Birinde pyzy, patates hamurundan koca toplar. Ötekinde çorba. Tabureyi oynatınca biri çalkalandı.", "n6 m3", "İkisinde de pyzy varmış. Elwira aşçıları çağırdı.", "n-1 a-1"],
          ["Pazar defterinden geliş sırasına bak", null, "Pan Kazimierz ilk gelenin kırmızı kulpu bezle sardığını hatırladı.", "n3 b2"]),
        an("metre", "İki esnaf arasında yarım metre yer açıldı. Biri oraya tabure koydu, öbürü iki kasa. Pan Kazimierz metreyi sana uzattı.",
          ["Yerdeki eski çizgileri takip et", ["zihin", 5], "İki çizgi birleşince mazgalın çevresi çıktı. Kasalar da tabure de kalktı.", "n6 b2", "Boyanın altından iki çizgi daha çıktı. Pan Kazimierz eski plana bakmaya gitti.", "n-2 e-2"],
          ["İkisini de masaya çağır", null, "On dakika sonra aralarında anlaştılar. Boşluğa tekerlekli pazar çantaları girecek.", "n3 i2"]),
        an("palto", "Günün sonunda Elwira sana bir palto getirdi. Cebinde boş bir gözlük kutusu, kutunun içinde çarşının eski bir krokisi duruyor.",
          ["Krokideki tezgâhın yerini bul", ["zihin", 4], "Eskiden şapkacı varmış. Yan sıradaki kadın paltosunu arayan babasına seslendi.", "n6 i3", "Köşeyi döndün, kroki bitti. Elwira seni pazarın öbür kapısından topladı.", "n-2 e-3"],
          ["Emanete koyup kapıya not bırak", null, "Adam geri gelirken gözlüğünü de getirmiş. İlk iş, kutusunu açtı.", "n3 a2"]),
      ],
    },
    {
      id: "prg.radyo", way: "zanaat", name: "Çın Çın", at: "Çın Çın’da", x: 86.5, y: 9.5, boss: "prg.borys", mate: "prg.iza",
      from: hm(9), to: hm(17), days: SIX, tired: 30, smart: true, open: 37,
      rungs: [{ title: "Atölye çırağı", pay: 2720, weeks: 0 }, { title: "Radyo kalfası", pay: 3320, weeks: 18, need: ["zihin", 4] }, { title: "Tamir ustası", pay: 4480, weeks: 60, need: ["irade", 5] }],
      card: "Bodrumdaki radyolara birer etiket yazılacak. Çalışanı yukarı, susanı Borys’e. Tamire gelen bazen radyonun kendisinden yaşlı.",
      anlar: [
        an("cizik", "Iza eli havada durdu. “Şu lekeleri silsem mi?” Radyonun camında üç küçük kırmızı çizgi var. Müşteri istasyon adlarını okuyamıyormuş.",
          ["Çizgilerin yerini kâğıda geçir", ["zihin", 4], "Kâğıdı uzatınca adam gözlüğünü taktı. “Bunlar maç saatinde dinlediklerim. İyi ki işaretledin.”", "n6 i2", "Kâğıt kaydı, son çizgi tutmadı. Adam cama bakarak yeniden gösterdi.", "n-1 e-2"],
          ["Camı olduğu gibi bırakıp sahibine sor", null, "“Sakın! Ben çizdim onları.” Iza bezini katlayıp cebine koydu.", "n3 a3"]),
        an("ses", "Radyonun sesi ancak merdivenin üçüncü basamağında açılıyor. Müşteri, Borys ve sen aynı anda oraya basmaya çalışıyorsunuz.",
          ["Radyoyu tut, öbürleri sırayla dinlesin", ["beden", 4], "Ses karşıdaki atölyeden geliyormuş. Radyonuz hâlâ suskun. Borys onu tezgâha geri aldı.", "n6 b3", "Kolun yoruldu. Basamaktan çekilince ses yine gitti.", "n-1 e-4"],
          ["Pencere kenarında bir daha deneyin", null, "İlk defa konuşanın her cümlesi anlaşıldı. Adam evdeki pencerenin enini sordu.", "n3 m2"]),
        an("kumas", "İki kız kardeş aynı radyoyu almaya geldi. Biri hoparlöre mavi kumaş istiyor, öteki kahverengi. Radyo annelerine gidecek.",
          ["İki kumaşı da kasanın önünde göster", null, "İkisi de sustu. “Bizim evdeki daha mı yeşildi?” Iza üçüncü parçayı çıkardı.", "n3 a2"],
          ["Annenin koltuğunu tarif ettir", ["karizma", 5], "“Her şeyi ona uydurur.” Kahverengide anlaştılar, mavi parçayı kedisine aldılar.", "n6 i2", "Koltuğun rengi üstünde de anlaşamadılar. Anneyi aradınız.", "n-1 e-2"]),
        an("kulp", "Tamir fişinde taşıma sapı yok yazıyor. Borys radyoyu eline aldı. “Peki biz bunu nereden tutuyoruz?”",
          ["Fişi ters çevir", null, "Arkasında Iza’nın el yazısı var. “Sap takıldı. Şimdi de ses yok.”", "n3 a2"],
          ["Aynı kasadan bir tane daha ara", ["irade", 5], "Alt raftakinin sapı eksik. Borys iki etiketi karşılaştırdı. “Dokuzla altıyı bir daha karıştırmayız.”", "n6 b2", "Bodrumda yirmi radyo saydın. Sapları da yirmi tane.", "n-1 e-3"]),
      ],
    },
    {
      id: "prg.arsiv", way: "kamu", name: "Muzeum Warszawskiej Pragi", at: "Muzeum Warszawskiej Pragi’de", x: 44.5, y: 20.5, boss: "prg.milena", mate: "prg.gracja",
      from: hm(10), to: hm(17), days: 126, tired: 28, smart: true, open: 27,
      rungs: [{ title: "Arşiv yardımcısı", pay: 2400, weeks: 0 }, { title: "Kayıt görevlisi", pay: 3060, weeks: 21, need: ["irade", 4] }, { title: "Derleme sorumlusu", pay: 3990, weeks: 58, need: ["zihin", 5] }],
      card: "Targowa’daki müzede eski komşular konuşuyor. Sesleri dinleyecek, yer adlarını yazacaksın. Hatırlayamadıkları yerde boşluk bırak.",
      anlar: [
        an("bosluk", "Kulaklıkta bir adam susuyor. Kayda göre üç dakika kırk saniye. Gracja dökümün o kısmına küçük bir işaret koymuş.",
          ["Sessizliğin sonuna kadar bekle", ["irade", 4], "Son saniyede avlu kapısının sesi duyuldu. Adam “İşte o kapı,” dedi. Süreyi yanına yazdın.", "n6 a3", "Koridordan bir grup geçti. Kulaklığı düzeltip kaydı başa aldın.", "n-1 e-2"],
          ["Gracja’ya işareti sor", null, "“Görüşmeyi yapan o an elini tutmuş. Bu kısmı hiç kesmeyeceğiz.”", "n3 a2"]),
        an("avlu", "Aynı avlu için iki ad var. Biri belediyenin defterindeki adres. Ötekini burada altmış yıl geçiren üç kadın da aynı söylüyor.",
          ["Mahalledeki söylenişi kaydın yanına ekle", null, "İlk kez ziyarete gelen bir adam fişte annesinin söylediği adı gördü. İçeride uzun süre kaldı.", "n3 i2"],
          ["İki adın geçtiği ilk belgeyi ara", ["zihin", 5], "Bir mektubun zarfında resmî adres, içinde öteki ad vardı. Milena ikisini yan yana koydu.", "n7 b2", "Adresin bulunduğu sayfa eksik. İki adı da geçici fişe yazdın.", "n1 e-3"]),
        an("esya", "Bir ziyaretçi evden bir önlük getirmiş. “Annem pazarda giyerdi. Buraya bırakmak istiyorum ama ablamın henüz haberi yok.”",
          ["Milena’yla birlikte koşulları anlat", null, "Adam önlüğü düzgünce katladı. “O zaman ablamla gelirim. Ceplerde ne vardı o bilir.”", "n3 b2"],
          ["Önlüğün hikâyesini dinlemeyi teklif et", ["karizma", 4], "Her cepten bir tezgâhın adı çıktı. Anlattıklarını deftere geçirmen için izin verdi.", "n6 i2", "“Önce ablam duysun.” Görüşme için bir gün ayırdınız.", "n2 e-1"]),
        an("tabela", "Bir dükkânın vitrin fotoğrafında isim ters duruyor. Gracja yanına çekildiği yeri yazacak. Sokak adının yalnız son iki harfi var.",
          ["Baskının öteki yüzüne bak", ["zihin", 4], "Baskıyı yapan adresi kurşunkalemle not etmiş. Sokağı bulunca kapı numarasını da okudun.", "n6 a2", "Tarihin son iki rakamı zor okunuyor. Gracja büyüteç getirdi.", "n-1 e-2"],
          ["Ziyaretçilere ayrılan albüme koy", null, "Bir kadın üst kattaki balkonu tanıdı. Elini cama koyup arkadaşını çağırdı.", "n3 m2"]),
      ],
    },
    {
      id: "prg.tabldot", way: "hizmet", name: "Üç Çatal", at: "Üç Çatal’da", x: 100.5, y: 20.5, boss: "prg.sabina", mate: "prg.ivan",
      from: hm(10), to: hm(20), days: ALL, tired: 42, eats: true, open: 50,
      rungs: [{ title: "Mutfak yardımcısı", pay: 3940, weeks: 0 }, { title: "Aşçı", pay: 4680, weeks: 19, need: ["irade", 4] }, { title: "Mutfak şefi", pay: 5460, weeks: 53, need: ["zihin", 5] }],
      card: "Şantiyeden çıkanlar tam öğlende gelir. Sabah lahanayı doğra, akşam son tepsiyi Ivan’la yıka. Pani Sabina masaya herkes oturunca oturur.",
      anlar: [
        an("santiye", "Koneser şantiyesinden iki kişi elinde on iki yemek kabıyla geldi. Biri “Altısı az soslu,” dedi. Öteki kapakları toplayıp cebine koydu.",
          ["Ivan’la kapları iki sıraya böl", null, "Az soslulara birer maydanoz koydunuz. Ustabaşı tarifi sordu.", "n3 a2"],
          ["İsimleri alıp her kabı işaretle", ["irade", 4], "Aynı adı taşıyan üç kişiyi lakaplarından ayırdın. Kapaklar bu kez işe yaradı.", "n6 i2", "İki kaptaki yazı buharla aktı. Kapakları yeniden açtın.", "n-1 e-3"]),
        an("lahana", "Bir masa lahana sarmasının içini yedi, öteki yaprağını. İki masa da aşçıya bir şey sormak istiyor.",
          ["Pani Sabina’yı salona çağır", null, "İki masa da birer porsiyon daha istedi. “Önce en sevdiğimi yerim. Sonra yer kalmıyor.”", "n3 b2"],
          ["Nasıl sevdiklerini ayrı ayrı sor", ["karizma", 4], "Ivan sonraki tabağa birine bol iç, ötekine fazladan yaprak koydu. İki boş tabak geldi.", "n6 a3", "İkisi de tarifi almak istiyormuş. Pani Sabina mutfaktan seslendi.", "n-1 e-2"]),
        an("ocak", "Bodrum atölyesinden her gün tek kişilik yemek isteyen adam bugün üç çatal istedi. Ivan diğer iki sandalyeyi açtı. Gelen yok.",
          ["Kapıya kadar gidip sor", ["sokak", 4], "İki yeni çırak merdivende kapıyı tutuyormuş. Tabakları aşağıya kadar indirdin.", "n6 i2 e-2", "Yanlış bodruma girdin. Dönüşte iki sipariş daha getirdin ama çorban soğudu.", "n2 e-4"],
          ["Masayı biraz daha tut", null, "Adam annesiyle babasını önden buyur etti. “Burada her gün yediğime bir türlü inanmadılar.”", "n3 m2"]),
        an("son", "Son tepsi temiz. Ivan iki bardağı kurulamadan bıraktı. Avludan bir kaşık sesi geldi. Pani Sabina ilk kez elinde tabağıyla masaya oturuyor.",
          ["İçeri seslenmeden avluya bak", ["irade", 4], "Pencereye sürtünen bir saksının içindeki kaşıkmış. Pani Sabina yemeğini sıcak yedi.", "n6 b3", "Kapıyı açınca kaşık yere düştü. Pani Sabina peşinden geldi.", "n-1 e-2"],
          ["Ivan’la iki bardak çay doldur", null, "“Üçüncüyü de getir. Bu akşam ayakta kalan olmasın.” Sandalyeleri çektiniz.", "n3 a3"]),
      ],
    },
  ],
  gunu: {
    ad: "Açık Ząbkowska", ay: 7, gun: 15, from: hm(14), to: hm(21), x: 68, y: 11, r: 6, moral: 8,
    etiket: "Avluya sandalye indir",
    anlat: "Camdan aşağı bir minder sarktı. “Bunu da götür, demir sandalye bacak kesiyor.”",
    soz: "En sona bir tabure kaldı. Kimin diye sordun. Dört ayrı pencereden “Senin!” dediler.",
  },
};

export const semt: Semt = {
  ...yer, ...halk(HALK, yer.plan, yer.kapilar), kediler: KEDILER, evSahibi: EV_SAHIBI, yolda: YOLDA, soylenti: SOYLENTI, sohbet: SOHBET, hikayeler: HIKAYELER,
};
