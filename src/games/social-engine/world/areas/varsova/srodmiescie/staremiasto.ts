// STARE MIASTO · Sur içinin kıvrılmış sokakları, aşağıda Wisła.
// Yön: Solda güney, sağda kuzey, üstte batı, altta doğu. Plac Bankowy yönü üst kenarda. W-Z tünelinin çıkışı ile nehir yolu alt caddede birleşir.
// Sıra: Krakowskie Przedmieście > Plac Zamkowy > Świętojańska > Rynek > Nowomiejska > Barbakan
// Tanınan: Zamek Królewski, Kolumna Zygmunta, Rynek, Syrenka, Barbakan, katedral, Kamienne Schodki, Vistül bulvarı, W-Z tüneli, Kościół św. Anny, Muzeum Warszawy
// Kaynak: www.openstreetmap.org/#map=17/52.24789/21.01321
// Kaynak: go2warsaw.pl/en/old-town/
// Kaynak: commons.wikimedia.org/wiki/File:Warszawa_-_Barbakan_i_Mury_Obronne.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Warszawa%2C_Rynek_Starego_Miasta%2C_strona_Barssa.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Rynek_Starego_Miasta_w_Warszawie_strona_Zakrzewskiego_2018.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Bulwar_wi%C5%9Blany_im._Jana_Karskiego_w_Warszawie.jpg
// Kaynak: muzeumwarszawy.pl/en/categorythe-renewal/
// Kaynak: mwfc.pl/lokacja/tunel-pod-starym-miastem/
// Kaynak: www.jarmarkiwwarszawie.pl/Jarmark_Zygmuntowski.html
// Kaynak: metro.waw.pl/wp-content/uploads/2024/09/RJ_M1_przystankowy_02-09-2024.pdf#page=1
// Kaynak: commons.wikimedia.org/wiki/File:2017-05-27_Plac_Zamkowy_w_Warszawie_1.jpg
// Kaynak: commons.wikimedia.org/wiki/File:St._John%27s_Archcathedral_%289629601375%29.jpg
// Kaynak: commons.wikimedia.org/wiki/File:S._Anna_Church_Warsaw_fc01.jpg
// Kaynak: commons.wikimedia.org/wiki/File:View_Kamienne_Schodki_street_Warsaw_Old_Town.jpg
// Kaynak: commons.wikimedia.org/wiki/File:2018-07-08_Tunel_Trasy_W-Z_w_Warszawie.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Warsaw_Barbican_%28September_2017%29_1.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Rynek_Starego_Miasta_27-31_Warszawa.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Muzeum_Warszawy.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Kolumna_Zygmunta_2006.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Syrenka_in_the_Old_Town_Market_Square_01.JPG
import { hm } from "../../../../core/time.ts";
import { ALL, SIX, an } from "../../../kisi.ts";
import { bakkal, cayOcagi, daire, dukkan, lokanta } from "../../../oda.ts";
import { halk } from "../../halk.ts";
import { EV_SAHIBI, HALK, KEDILER, SOHBET, SOYLENTI, YOLDA } from "./staremiasto.halk.ts";
import { HIKAYELER } from "./staremiasto.hikayeler.ts";
import type { Semt } from "../../semt.ts";
import { MEKANLAR } from "./staremiasto.mekanlar.ts";
import { MULK } from "./staremiasto.mulk.ts";
import { ev } from "../evler.yapilar.ts";
import { msi } from "../ortak.yapilar.ts";
import { YAPILAR } from "./staremiasto.yapilar.ts";

const signs = msi("STARE MIASTO", [
  [11.8, 10.55, "KRAKOWSKIE", "PRZEDMIEŚCIE"],
  [9, 25.7, "TRASA", "W-Z"],
  [27.7, 10.8, "PLAC", "ZAMKOWY"],
  [39.7, 11.15, "ULICA", "ŚWIĘTOJAŃSKA"],
  [54.5, 25.25, "ULICA", "CELNA"],
  [54.92, 12.05, "RYNEK", "STAREGO MIASTA"],
  [65.2, 25.4, "KAMIENNE", "SCHODKI"],
  [78.5, 24.9, "BULWAR", "JANA KARSKIEGO"],
  [81, 13.3, "ULICA", "KRZYWE KOŁO"],
  [89.8, 12.8, "ULICA", "NOWOMIEJSKA"],
  [111.5, 12.7, "ULICA", "FRETA", "NOWE MIASTO"],
], true);

const yer: Omit<Semt, "kisiler" | "kadinlar" | "bekar" | "own" | "bio" | "kediler"> = {
  on: "stm.",
  plan: {
    sea: true,
    ground: [
      [1, 3, 119, 20, "ALLEY"], [2, 9, 118, 13, "COBBLE"], [2, 20, 118, 24, "COBBLE"], [1, 24, 119, 27, "QUAY"],
      [6, 3, 12, 9, "PLAZA"], [22, 7, 30, 10, "PLAZA"], [17, 9, 35, 13, "PLAZA"], [20, 13, 32, 16, "PLAZA"],
      [25, 16, 27, 20, "COBBLE"], [37, 9, 46, 10, "ALLEY"], [43, 12, 51, 13, "ALLEY"],
      // The square is eight by eight. Celna and Kamienne Schodki flank the eastern row.
      [54, 9, 66, 17, "PLAZA"], [54, 16, 56, 20, "COBBLE"], [64, 16, 66, 20, "COBBLE"],
      [78, 12, 82, 16, "PLAZA"], [80, 15, 83, 20, "ALLEY"], [89, 3, 110, 9, "GRASS"],
      [93, 9, 103, 14, "PLAZA"], [96, 14, 106, 20, "GRASS"], [98, 13, 101, 20, "ALLEY"],
      [113, 9, 118, 10, "ALLEY"],
    ],
    buildings: [
      { id: "stm.karakol", name: "Eski Şehir Polis Merkezi", x0: 1, y0: 3, x1: 6, y1: 8, floors: 4, res: [3, 8] },
      { id: "stm.avlu", name: "Çanlı Avlu", x0: 12, y0: 3, x1: 18, y1: 9, floors: 4, res: [13, 9], venue: true, door: { out: [15, 9], in: [15, 8] } },
      { id: "stm.cati", name: "Güvercin Katı", x0: 18, y0: 3, x1: 22, y1: 8, floors: 5, res: [20, 8] },
      { id: "stm.gumus", name: "Gümüş Han", x0: 22, y0: 3, x1: 25, y1: 7, floors: 4, res: [23, 7] },
      { id: "stm.kitap", name: "Eski Baskı", x0: 28, y0: 3, x1: 34, y1: 9, floors: 4, res: [29, 9], venue: true, door: { out: [31, 9], in: [31, 8] } },
      { id: "stm.kemer", name: "Kemerli Ev", x0: 34, y0: 3, x1: 38, y1: 7, floors: 4, res: [36, 7] },
      { id: "stm.mulk", name: "Akrep Yelkovan", x0: 38, y0: 3, x1: 44, y1: 9, floors: 4, res: [41, 9] },
      { id: "stm.konak", name: "Nehir Konağı", x0: 44, y0: 3, x1: 48, y1: 8, floors: 5, res: [46, 8] },
      { id: "stm.kahve", name: "Sarı Fincan", x0: 48, y0: 3, x1: 54, y1: 9, floors: 4, res: [49, 9], venue: true, door: { out: [51, 9], in: [51, 8] } },
      { id: "stm.rynek", name: "Rynek Starego Miasta", x0: 54, y0: 3, x1: 67, y1: 9, floors: 5, res: [57, 9] },
      { id: "stm.kare", name: "Kırk Çerçeve", x0: 67, y0: 3, x1: 73, y1: 9, floors: 4, res: [68, 9], venue: true, door: { out: [70, 9], in: [70, 8] } },
      { id: "stm.blok", name: "Kırmızı Kepenk", x0: 73, y0: 3, x1: 79, y1: 9, floors: 5, res: [74, 9], venue: true, door: { out: [76, 9], in: [76, 8] } },
      { id: "stm.bar", name: "Son Fayton", x0: 79, y0: 3, x1: 85, y1: 9, floors: 4, res: [80, 9], venue: true, door: { out: [82, 9], in: [82, 8] } },
      { id: "stm.ev", name: "Çivit Ev", x0: 85, y0: 3, x1: 89, y1: 8, floors: 4, res: [87, 8] },
      { id: "stm.barbakan", name: "Barbakan", x0: 94, y0: 3, x1: 105, y1: 9, floors: 3, res: [99, 9] },
      { id: "stm.otel", name: "Tavan Arası", x0: 110, y0: 3, x1: 114, y1: 8, floors: 4, res: [112, 8] },
      { id: "stm.terzi", name: "İnce İğne", x0: 114, y0: 4, x1: 119, y1: 9, floors: 4, res: [116, 9] },
      { id: "stm.bakkal", name: "Kavanoz", x0: 1, y0: 14, x1: 7, y1: 20, floors: 4, res: [2, 20], venue: true, door: { out: [4, 20], in: [4, 19] } },
      { id: "stm.anna", name: "Kościół św. Anny", x0: 7, y0: 14, x1: 15, y1: 20, floors: 4, res: [11, 20] },
      { id: "stm.tunel", name: "Tunel Trasy W-Z", x0: 15, y0: 15, x1: 25, y1: 20, floors: 2, res: [20, 20] },
      { id: "stm.zamek", name: "Zamek Królewski", x0: 27, y0: 14, x1: 41, y1: 20, floors: 4, res: [34, 20] },
      { id: "stm.katedra", name: "Archikatedra św. Jana", x0: 42, y0: 14, x1: 50, y1: 20, floors: 4, res: [46, 20] },
      { id: "stm.miod", name: "Bal Rengi Ev", x0: 50, y0: 15, x1: 54, y1: 20, floors: 4, res: [52, 20] },
      { id: "stm.most", name: "Köprü Penceresi", x0: 56, y0: 17, x1: 61, y1: 20, floors: 4, residential: true, res: [58, 20] },
      { id: "stm.schodki", name: "Kamienne Schodki", x0: 61, y0: 17, x1: 64, y1: 20, floors: 4, res: [63, 20] },
      { id: "stm.muze", name: "Muzeum Warszawy", x0: 66, y0: 14, x1: 73, y1: 20, floors: 5, res: [69, 20] },
      { id: "stm.lokanta", name: "Çorba Kaşığı", x0: 73, y0: 14, x1: 80, y1: 20, floors: 4, res: [74, 20], venue: true, door: { out: [76, 20], in: [76, 19] } },
      { id: "stm.piernik", name: "Tarçın Kutusu", x0: 83, y0: 14, x1: 89, y1: 20, floors: 4, res: [84, 20], venue: true, door: { out: [86, 20], in: [86, 19] } },
      { id: "stm.sube", name: "Kiremit Han", x0: 90, y0: 14, x1: 96, y1: 20, floors: 4, res: [91, 20], venue: true, door: { out: [93, 20], in: [93, 19] } },
      { id: "stm.eczane", name: "Fener Eczanesi", x0: 106, y0: 15, x1: 111, y1: 20, floors: 4, res: [108, 20] },
      { id: "stm.berber", name: "Ustura", x0: 112, y0: 14, x1: 117, y1: 19, floors: 4, res: [114, 19] },
    ],
    odalar: [
      daire("stm.avlu", 12, 3),
      dukkan("kitap", 28, 3, 6, "books"),
      cayOcagi(48, 3),
      dukkan("kare", 67, 3, 6, "kagit"),
      dukkan("bar", 79, 3, 6, "shelf"),
      bakkal(1, 14),
      daire("stm.blok", 73, 3),
      lokanta(73, 14),
      dukkan("piernik", 83, 14, 6, "shelf"),
      dukkan("sube", 90, 14, 6, "kutu"),
    ],
    props: [
      ["pump", 118, 19], ["tree", 4, 13, 2], ["tree", 15, 13, 3], ["tree", 25, 5, 1],
      ["tree", 82, 19, 1], ["tree", 89, 19, 0], ["tree", 102, 18, 1], ["tree", 105, 13, 2],
      ["tree", 108, 4, 2], ["tree", 116, 13, 1], ["tree", 6, 24, 3], ["tree", 29, 24, 0],
      ["tree", 46, 24, 3], ["tree", 71, 24, 0], ["tree", 89, 24, 1], ["tree", 106, 24, 2],
      ["tree", 116, 24, 3], ["bikes", 95, 24], ["crate", 57, 24, 1],
    ],
    benches: [["b0", 3, 24, "y"], ["b1", 22, 24, "y"], ["b2", 35, 24, "y"], ["b3", 50, 24, "y"],
      ["b4", 68, 24, "y"], ["b5", 75, 24, "y"], ["b6", 85, 24, "y"], ["b7", 104, 24, "y"],
      ["b8", 114, 24, "y"]],
    tables: [["sofra0", "teaOut", "ttable", 43, 24, "x"], ["sofra1", "teaOut", "ttable", 50, 12, "x"]],
    spots: [
      ["w.portre", "work", 57.5, 13.5, 0, 1], ["w.busk", "work", 62.5, 12.5, 0, 1], ["w.piernik", "work", 94.5, 12.5, 0, 1], ["w.kurabiye", "work", 87.5, 15.5, 0, 1],
      ["meet0", "meet", 4.5, 12.5, 1, 0], ["meet1", "meet", 14.5, 10.5, -1, 0], ["meet2", "meet", 23.5, 12.5, 1, 0],
      ["meet3", "meet", 26.5, 15.5, -1, 0], ["meet4", "meet", 58.5, 11.5, 1, 0], ["meet5", "meet", 64.5, 16.5, -1, 0],
      ["meet6", "meet", 81.5, 12.5, 1, 0], ["meet7", "meet", 89.5, 21.5, -1, 0], ["meet8", "meet", 106.5, 10.5, 1, 0],
      ["meet9", "meet", 45.5, 24.5, -1, 0], ["feed", "feed", 58.5, 15.5, 0, 1], ["aud14", "aud", 61.5, 13.5, 1, 0],
      ["aud15", "aud", 63.5, 13.5, -1, 0], ["aud16", "aud", 62.5, 14.5, 0, -1],
    ],
    solid: [[17, 24, 20, 25], [6, 5, 10, 6], [59, 12, 61, 13], [24, 12, 26, 13],
      [17, 11, 22, 12], [56, 13, 57, 14], [95, 12, 98, 13], [89, 4, 94, 8], [105, 4, 110, 8],
      [96, 15, 98, 17], [101, 15, 106, 17]],
    lamps: [[6, 12.85], [16, 12.85], [23, 10.5], [30.75, 12.85], [37, 12.85], [49, 12.85],
      [57.3, 11.1], [65, 13], [78, 12.85], [93, 12.85], [104, 12.85], [115, 12.85], [5, 23.95],
      [22, 23.95], [34, 23.95], [46, 23.95], [59, 23.95], [69, 23.95], [77, 23.95],
      [88, 23.95], [99, 23.95], [116, 23.95]],
    services: [
      { id: "karakol", label: "Eski Şehir Polis Merkezi · İçeri gir", x: 3.5, y: 8.5 },
      { id: "sube", label: "Şube · Kiremit Han", x: 94.5, y: 17.5 },
      { id: "benzin", label: "Pompaya yanaş · Çıkış", x: 117.5, y: 20.5 },
      { id: "ibadet", label: "Archikatedra św. Jana · İbadet et", x: 46.5, y: 20.5 },
      { id: "berber", label: "Ustura · Tıraş ol", x: 114.5, y: 19.5 },
      { id: "eczane", label: "Fener Eczanesi · İlaç al", x: 108.5, y: 20.5 },
      { id: "terzi", label: "İnce İğne · Ölçü ver", x: 116.5, y: 9.5 },
      { id: "atm", label: "Bankamatik · Kiremit Han", x: 91.5, y: 20.5 },
      { id: "atm", label: "Bankamatik · Kavanoz", x: 2.5, y: 20.5 },
    ],
    homes: ["stm.avlu", "stm.avlu", "stm.blok", "stm.blok", "stm.blok"],
    bins: [[4, 23], [26, 6], [53, 24], [81, 19], [92, 13], [110, 24]],
    stroll: [[4, 11], [11, 11], [19, 10], [27, 11], [35, 11], [42, 11], [49, 11], [56, 11], [64, 11],
      [71, 11], [79, 11], [86, 11], [94, 11], [102, 11], [110, 11], [116, 11], [116, 22], [109, 22],
      [101, 22], [94, 22], [87, 22], [79, 22], [72, 22], [65, 22], [58, 22], [51, 22], [44, 22],
      [37, 22], [30, 22], [23, 22], [16, 22], [9, 22], [4, 22]],
    routes: {
      sweep: [[4, 11], [19, 10], [35, 11], [49, 11], [64, 11], [79, 11], [94, 11], [110, 11], [116, 22],
      [101, 22], [87, 22], [72, 22], [58, 22], [44, 22], [30, 22], [16, 22], [4, 22]],
      devriye: [[9, 22], [23, 22], [37, 22], [51, 22], [65, 22], [79, 22], [94, 22], [109, 22], [116, 11],
      [102, 11], [86, 11], [71, 11], [56, 11], [42, 11], [27, 11], [11, 11]],
      posta: [[4, 11], [27, 11], [49, 11], [71, 11], [94, 11], [116, 11], [101, 22], [79, 22],
      [58, 22], [37, 22], [16, 22]],
    },
    naps: [[24.5, 14.5], [66.5, 13.5], [55.5, 18.5], [34.5, 13.5], [80.5, 17.5]],
    hours: {
      cay: [420, 1380], bakkal: [420, 1320], lokanta: [600, 1200],
      "stm.kitap": [540, 1140], "stm.kahve": [420, 1380], "stm.kare": [600, 1080],
      "stm.bar": [1020, 1440], "stm.bakkal": [420, 1320], "stm.lokanta": [600, 1200],
      "stm.piernik": [540, 1080], "stm.sube": [480, 1200],
    },
    boxes: [
      { id: "stm.atm", ad: "Bankamatiğin", x: 91.5, y: 20, yon: 0, r: 3.4, kimin: "" },
      { id: "stm.durak", ad: "Durak kamerasının", x: 13.4, y: 24.75, yon: 2, r: 3.8, kimin: "" },
    ],
    names: [[6, 3, 12, 9, "Plac Bankowy"], [1, 9, 17, 14, "Krakowskie Przedmieście"],
      [17, 7, 35, 16, "Plac Zamkowy"], [35, 9, 54, 14, "Świętojańska"],
      [54, 14, 56, 20, "Celna"], [64, 14, 66, 20, "Kamienne Schodki"], [54, 9, 66, 17, "Rynek Starego Miasta"],
      [66, 9, 100, 13, "Nowomiejska"], [73, 13, 96, 20, "Krzywe Koło"], [100, 9, 119, 14, "Freta"],
      [1, 20, 26, 27, "Trasa W-Z"], [26, 20, 119, 24, "Wybrzeże Gdańskie"], [26, 24, 119, 27, "Bulwar Jana Karskiego"],
      [0, 0, 120, 36, "Stare Miasto"]],
    park: { arabalar: [[24, 23.1, 0],[42, 23.2, 0],[82, 23.35, 0],[92, 23.35, 0]], motorlar: [[48, 23.55, 0],[86.5, 23.5, 0]] },
    trafik: [[58, 10, 22, 1],[98, 13, 22, 1]],
    look: {
      houses: {
        "stm.karakol": { wall: "#c9b487", trim: "#e8dfc8", roof: "tile", top: "#8a493d", sign: ["POLICJA", "#662d35", "#ffd695"], goods: "plain" },
        "stm.anna": { wall: "#a8a59e", trim: "#e8dfc8", roof: "tile", top: "#784435", anit: "anna" },
        "stm.avlu": { wall: "#c5a394", trim: "#e8dfc8", roof: "flat", top: "#704540", balcony: true, shutter: "#704540" },
        "stm.zamek": { wall: "#c2ad85", trim: "#e8dfc8", roof: "tile", top: "#7c5548", anit: "zamek" },
        "stm.kitap": { wall: "#d0c4a8", trim: "#e8dfc8", roof: "tile", top: "#8e4d3e", sign: ["KSIĘGARNIA", "#79403e", "#fff0ce"], goods: "plain" },
        "stm.katedra": { wall: "#c78f76", trim: "#e8dfc8", roof: "flat", top: "#884030", anit: "katedra" },
        "stm.cati": { anit: "domCati", wall: "#c9b487", trim: "#e8dfc8", roof: "tile", top: "#8a493d", balcony: true, shutter: "#8a493d" },
        "stm.rynek": { wall: "#a8a59e", trim: "#e8dfc8", roof: "tile", top: "#784435", anit: "rynek" },
        "stm.muze": { wall: "#c5a394", trim: "#e8dfc8", roof: "flat", top: "#704540", anit: "muze" },
        "stm.kahve": { wall: "#c2ad85", trim: "#e8dfc8", roof: "tile", top: "#7c5548", sign: ["KAWA", "#304453", "#f9f0c2"], goods: "tea", awning: ["#304453", "#fff1d0"] },
        "stm.kare": { wall: "#d0c4a8", trim: "#e8dfc8", roof: "tile", top: "#8e4d3e", sign: ["RAMY", "#79403e", "#fff0ce"], goods: "plain" },
        "stm.bar": { wall: "#c78f76", trim: "#e8dfc8", roof: "flat", top: "#884030", sign: ["DOROŻKA", "#455940", "#fff5da"], goods: "plain" },
        "stm.barbakan": { wall: "#c9b487", trim: "#e8dfc8", roof: "tile", top: "#8a493d", anit: "barbakan" },
        "stm.otel": { anit: "domOtel", wall: "#a8a59e", trim: "#e8dfc8", roof: "tile", top: "#784435", sign: ["HOTEL", "#22494b", "#ffe5b9"], goods: "plain" },
        "stm.eczane": { wall: "#c5a394", trim: "#e8dfc8", roof: "flat", top: "#704540", sign: ["APTEKA", "#7b293b", "#fff3d8"], goods: "drug" },
        "stm.terzi": { wall: "#c2ad85", trim: "#e8dfc8", roof: "tile", top: "#7c5548", sign: ["KRAWIEC", "#304453", "#f9f0c2"], goods: "cloth", awning: ["#304453", "#fff1d0"] },
        "stm.tunel": { wall: "#d0c4a8", trim: "#e8dfc8", roof: "tile", top: "#8e4d3e", anit: "tunel" },
        "stm.bakkal": { wall: "#c78f76", trim: "#e8dfc8", roof: "flat", top: "#884030", sign: ["SPOŻYWCZY", "#455940", "#fff5da"], goods: "food" },
        "stm.blok": { wall: "#c9b487", trim: "#e8dfc8", roof: "tile", top: "#8a493d", balcony: true, shutter: "#8a493d" },
        "stm.mulk": { wall: "#a8a59e", trim: "#e8dfc8", roof: "tile", top: "#784435", anit: "mulk" },
        "stm.most": { wall: "#c5a394", trim: "#e8dfc8", roof: "flat", top: "#704540", anit: "barss" },
        "stm.lokanta": { wall: "#c2ad85", trim: "#e8dfc8", roof: "tile", top: "#7c5548", sign: ["ZUPY", "#304453", "#f9f0c2"], goods: "food", awning: ["#304453", "#fff1d0"] },
        "stm.schodki": { wall: "#d0c4a8", trim: "#e8dfc8", roof: "tile", top: "#8e4d3e", anit: "schodki" },
        "stm.piernik": { wall: "#c78f76", trim: "#e8dfc8", roof: "flat", top: "#884030", sign: ["PIERNIK", "#455940", "#fff5da"], goods: "plain" },
        "stm.konak": { anit: "domKonak", wall: "#c9b487", trim: "#e8dfc8", roof: "tile", top: "#8a493d", balcony: true, shutter: "#8a493d" },
        "stm.miod": { wall: "#a8a59e", trim: "#e8dfc8", roof: "tile", top: "#784435", anit: "zakrzewski" },
        "stm.ev": { anit: "domEv", wall: "#c5a394", trim: "#e8dfc8", roof: "flat", top: "#704540", balcony: true, shutter: "#704540" },
        "stm.sube": { wall: "#c2ad85", trim: "#e8dfc8", roof: "tile", top: "#7c5548", sign: ["BIURO", "#304453", "#f9f0c2"], goods: "plain", awning: ["#304453", "#fff1d0"] },
        "stm.kemer": { wall: "#d0c4a8", trim: "#e8dfc8", roof: "tile", top: "#8e4d3e", anit: "brama" },
        "stm.gumus": { anit: "domGumus", wall: "#c78f76", trim: "#e8dfc8", roof: "flat", top: "#884030", balcony: true, shutter: "#884030" },
        "stm.berber": { wall: "#c9b487", trim: "#e8dfc8", roof: "tile", top: "#8a493d", sign: ["FRYZJER", "#662d35", "#ffd695"], goods: "hair", awning: ["#662d35", "#fff1d0"] },
      },
      floors: {
        "stm.avlu": ["#8ca8b5", "#617e82"], "stm.kitap": ["#785766", "#553549"],
        "stm.kahve": ["#599178", "#84ac99"], "stm.kare": ["#b66d45", "#d09964"],
        "stm.bar": ["#97714e", "#674938"], "stm.bakkal": ["#8ca8b5", "#617e82"],
        "stm.blok": ["#785766", "#553549"], "stm.lokanta": ["#599178", "#84ac99"],
        "stm.piernik": ["#b66d45", "#d09964"], "stm.sube": ["#97714e", "#674938"],
      },
      tones: {
        walk: ["#d2c3b2", "#e4d3c1", "#c9baac"], walkJ: "#99867e", road: "#59565b", roadD: "#514950",
        plaza: ["#d5b6a0", "#d9c6b1", "#e0cab6", "#c9af9b"], plazaJ: "#92786e", grass: ["#739763", "#7c9f69", "#9db06f"],
        alley: ["#b98974", "#d0a794", "#c49a88"], alleyJ: "#895f5c",
      },
      resimler: {
        domCati: ev("rynek", 4, 2, 2),
        domGumus: ev("kamienica", 3, 1, 0),
        domKonak: ev("rynek", 4, 2, 0),
        domEv: ev("rynek", 4, 2, 1),
        domOtel: ev("kamienica", 4, 2, 1, "HOTEL"),
        ...YAPILAR, ...signs.resimler,
        sundurma: {
          w: 66, h: 42, ox: 0, oy: -42, sh: [33, 39, 32, 3],
          ciz: [
            ["blok", 5, 9, 54, 26, "#b32035"], ["r", 7, 11, 32, 18, "#76aeba"], ["r", 8, 12, 30, 16, "#528297"],
            ["l", 9, 20, 15, 13, "#a3d5d1"], ["l", 11, 22, 19, 13, "#a3d5d1"], ["r", 23, 11, 2, 20, "#b32035"],
            ["blok", 41, 12, 15, 20, "#fae4b6"], ["r", 45, 16, 2, 13, "#ad2234"], ["r", 44, 18, 8, 1, "#3d5171"], ["r", 44, 23, 7, 1, "#3d5171"],
            ["r", 5, 25, 2, 15, "#172a41"], ["r", 57, 26, 2, 14, "#172a41"], ["blok", 10, 31, 25, 5, "#c57a48"],
            ["blok", 2, 2, 62, 10, "#ad2234"], ["harf", 4, 3, "STARE M.", "#fffeca"],
          ],
          gece: [["r", 6, 11, 50, 1, "#9fefff"]], parlak: [[3, 2, 60, 9], [41, 12, 15, 20]], projektor: [[24, 21, 36, "#82dcec"]],
        },
        merdiven: {
          w: 68, h: 51, ox: 0, oy: -51, sh: [34, 46, 32, 4],
          ciz: [
            ["blok", 2, 27, 64, 21, "#777282"], ["r", 7, 28, 54, 19, "#211d3c"],
            ["r", 8, 32, 52, 1, "#4c465d"], ["r", 8, 36, 52, 2, "#6f677e"], ["r", 8, 41, 52, 2, "#938899"], ["r", 7, 45, 54, 2, "#b4b4b1"],
            ["r", 9, 11, 3, 19, "#43364a"], ["r", 56, 11, 3, 19, "#43364a"], ["levha", 34, 4, "M1", "#283448", "#fff8ec"],
            ["l", 5, 18, 5, 39, "#cad4db"], ["l", 62, 18, 62, 39, "#cad4db"], ["l", 5, 18, 62, 18, "#d4ddd9"],
            ["l", 34, 36, 34, 49, "#ffe288"], ["l", 35, 36, 35, 49, "#978a59"],
          ],
          gece: [["r", 9, 27, 50, 2, "#ffe597"], ["r", 12, 36, 45, 1, "#c28a65"]],
          parlak: [[3, 3, 60, 13]], projektor: [[34, 32, 40, "#ffc290"]],
        },
        palet: {
          w: 38, h: 43, ox: 0, oy: -43, ciz: [
            ["l", 18, 2, 6, 42, "#4b3029"], ["l", 19, 2, 31, 42, "#4b3029"], ["blok", 6, 7, 25, 26, "#9f5b37"],
            ["r", 8, 9, 21, 21, "#fff1cc"], ["r", 14, 12, 9, 10, "#704237"], ["r", 16, 15, 7, 7, "#edbd94"],
            ["r", 12, 23, 13, 6, "#335362"], ["r", 4, 31, 30, 3, "#825433"],
          ],
        },
        evcik: {
          w: 62, h: 45, ox: 0, oy: -45, ciz: [
            ["blok", 5, 16, 52, 28, "#854730"], ["r", 7, 18, 48, 13, "#5a342f"],
            ["l", 1, 16, 30, 1, "#c74939"], ["l", 30, 1, 60, 16, "#c74939"], ["r", 1, 15, 59, 3, "#ba382c"],
            ...Array.from({ length: 6 }, (_, i): ["r", number, number, number, number, string] => ["r", 9 + 8 * i, 25 - i % 2 * 3, 6, 6, "#e2a652"]),
            ["r", 4, 30, 54, 3, "#e1a05b"], ["r", 17, 35, 28, 6, "#ffdf96"],
          ],
        },
      },
      mozaik: [60, 13, 1.9, "halka"],
      levhalar: signs.levhalar,
      yazilar: { bufe: "PRASA" },
      decor: [
        ...signs.decor,
        { k: "sundurma", x: 16.85, y: 25 }, { k: "merdiven", x: 6.45, y: 6 },
        { k: "syrenka", x: 58.55, y: 13.35 }, { k: "kolumna", x: 23.9, y: 13.3 }, { k: "fayton", x: 17, y: 12 },
        { k: "palet", x: 55.45, y: 14.35 }, { k: "statek", x: 58.5, y: 31.6 }, { k: "evcik", x: 95, y: 13 },
        { k: "koruluk", x: 89, y: 8.55 }, { k: "kuleli", x: 104.8, y: 8.55 },
        { k: "hendek", x: 96, y: 17 }, { k: "koruluk", x: 101, y: 17 },
        { k: "basamak", x: 64, y: 14 }, { k: "semsiye", x: 54.2, y: 10.7 }, { k: "semsiye", x: 63.2, y: 10.6 },
        { k: "pot", x: 12.2, y: 9.65, a: 0 }, { k: "notice", x: 28.2, y: 9.65, a: 1 },
        { k: "pot", x: 48.2, y: 9.65, a: 1 }, { k: "notice", x: 67.2, y: 9.65, a: 0 },
        { k: "board", x: 73.2, y: 9.65, a: 1 }, { k: "pot", x: 79.2, y: 9.65, a: 0 },
        { k: "pot", x: 110.2, y: 8.65, a: 1 }, { k: "board", x: 114.2, y: 9.65, a: 0 },
        { k: "pot", x: 1.2, y: 20.65, a: 1 }, { k: "pot", x: 73.2, y: 20.65, a: 0 },
        { k: "notice", x: 83.2, y: 20.65, a: 1 }, { k: "board", x: 90.2, y: 20.65, a: 0 },
        { k: "pot", x: 106.2, y: 20.65, a: 0 }, { k: "notice", x: 112.2, y: 19.65, a: 1 },
      ],
      flags: [[25, 25.5, 4, "isik"], [58, 25.5, 3, "fener"], [94, 14, 4, "isik"]],
      birds: [58.5, 15.5],
      short: {
        "stm.karakol": "Karakol", "stm.anna": "Azize Anna", "stm.avlu": "Avlu", "stm.zamek": "Saray", "stm.kitap": "Sahaf",
        "stm.katedra": "Katedral", "stm.cati": "Çatı", "stm.rynek": "Rynek", "stm.muze": "Müze", "stm.kahve": "Kafe",
        "stm.kare": "Çerçeve", "stm.bar": "Bar", "stm.barbakan": "Barbakan", "stm.otel": "Pansiyon", "stm.eczane": "Eczane",
        "stm.terzi": "Terzi", "stm.tunel": "Tünel", "stm.bakkal": "Market", "stm.blok": "Kepenk", "stm.mulk": "Saatçi",
        "stm.most": "Köprü", "stm.lokanta": "Lokanta", "stm.schodki": "Merdiven", "stm.piernik": "Kurabiye", "stm.konak": "Nehir",
        "stm.miod": "Bal", "stm.ev": "Ev", "stm.sube": "Han", "stm.kemer": "Kemer", "stm.gumus": "Gümüş",
        "stm.berber": "Berber",
      },
      labels: [[25, 13, "Zamkowy"], [60, 13, "Rynek"], [99, 11, "Barbakan"], [65, 21, "Schodki"]],
    },
  },
  mekanlar: MEKANLAR, mulk: MULK,
  kapilar: [
    { tur: "yaya", ad: "Krakowskie Przedmieście", x: 7.5, y: 11.5 },
    { tur: "durak", ad: "Stare Miasto · Trasa W-Z", x: 15.5, y: 24.5 },
    { tur: "metro", ad: "Ratusz Arsenał · M1", x: 9.5, y: 8.5 },
  ],
  imza: {
    yer: "Sütunun dibinde randevulaşılır. Nehir için evlerin arasındaki dar taş basamağı bul.",
    ses: "nal sesi, körüğün aldığı nefes, uzakta bir çan",
    hava: "ıslak taş ve tarçınlı hamur",
    gun: "sabah ilk sehpa açılır, gece son çift nehirden yukarı çıkar",
    gecim: "ressam güneşi, faytoncu gölgeyi kollar",
  },
  bilir: ["heykel", "sahaf", "köprü", "tramvay"],
  ibadet: { hristiyan: "Archikatedra św. Jana" },
  karakol: {
    masa: "Kayıp cüzdanın rengiyle birlikte faytonun rengini de sordular.",
    cikis: "Kapıda aynı haritayı ters tutan üç kişi bekliyor.",
  },
  kose: {
    yer: "Sur dibi", tayfa: "Dört Teker", reis: "Kasketli Teo", renk: "#985378", at: [104.5, 12.5], kuvvet: 3,
    look: [{ skin: 1, hair: 2, style: 4, top: 2, bottom: 1, build: 1, extra: 2 }, { skin: 0, hair: 4, style: 5, top: 3, bottom: 2, build: 1, extra: 4 }],
    soz: {
      tanimaz: "“Fayton sırasının sonu öteki uçta.” Kasketiyle yolu gösterdi.",
      selam: [
        "İş düştü mü?",
        "Surda hava serin.",
        "Bugün de yaya mısın?",
      ],
      dost: [
        "Sana yer ayırdık.",
        "Gel otur, yağmur diner.",
        "Bak, bir teker daha bulduk.",
      ],
      cay: "İki kupanın da kulpu kırıktı. Eldivenle içtiniz.",
      nobet: "Surdan rüzgâr yedin. Sabah işine geç kaldın.",
      yendi: "Kasket yere düştü. Kimse eğilmedi.",
      yenildi: "Açılan kaşına dikiş atıldı. Günlüğün gitti.",
      senin: "Sur dibine kimse uğramıyor. Akşamı tek başına ettin.",
      geldi: "Dört Teker sura döndü. Bir kişi eksikler.",
      aldi: "Son bozukluğu da aldılar. Köprüyü yürüyerek geçtin.",
    },
  },
  isler: [
    {
      id: "stm.cita", way: "zanaat", name: "Kırk Çerçeve", at: "Kırk Çerçeve’de", x: 70.5, y: 9.5, boss: "stm.henryk", mate: "stm.bogna",
      from: hm(10), to: hm(18), days: ALL, tired: 36, open: 38,
      rungs: [{ title: "Çerçeveci çırağı", pay: 3120, weeks: 0 }, { title: "Kalfa", pay: 3780, weeks: 18, need: ["beden", 4] }, { title: "Çerçeve ustası", pay: 4670, weeks: 54, need: ["zihin", 5] }],
      card: "Rynek’te bir portre biter bitmez çıtan hazır olacak. Pan Henryk önce köşelere bakar. Bogna, imzasının görünüp görünmediğine.",
      anlar: [
        an("kenar", "Portredeki bey “Şapkam kalsın,” demiş. Bogna da çıkarmamış. Şapka sipariş edilen çerçevenin iki parmak dışında kalıyor.",
          ["Kenar kartonunu yeniden kes", ["zihin", 4], "Şapka da imza da yerli yerinde. Pan Henryk pergeli senden geri istemedi.", "n6 b2", "Beyin çenesine dayandın. Bir karton daha gitti.", "n-2 e-2"],
          ["Bogna’yla büyük çerçeve götür", null, "Bey şapkasını çıkarıp camda kendine baktı. “İyi ki resimde kalmış.”", "n3 a2"]),
        an("eski", "Bir kadın koltuğunun altında çatlak bir çerçeveyle geldi. “Şunun aynısından olur mu? Her yeri aynı olsun.”",
          ["Çatlağın yerini de sor", null, "“Asıl o lazım. Ablamla ayırt edemeyiz yoksa.” Aynı köşeye ince bir çizgi istiyor.", "n3 i2"],
          ["Depodaki eski çıtalara bak", ["irade", 4], "Aynı oymayı buldun. Kadın elini gezdirince tanıdı. “Bunu babam da buradan almış.”", "n6 b3", "Bir kutu köşebent ayıkladın. İçinden yalnız bir avuç vida çıktı.", "n-1 e-3"]),
        an("ayna", "Karşı sıranın renkli evleri camdan öyle bir yansıyor ki müşterinin suluboyasında Syrenka’nın arkasında ikinci bir meydan var.",
          ["Resmi içeri al, mat camı da göster", null, "Müşteri masaya eğildi. “İşte benimki bu. Soldan üçüncüyü yamuk yapmıştım.”", "n3 m2"],
          ["Vitrindeki askıların açısını değiştir", ["beden", 5], "Sokaktan bakınca ilk defa bütün resimler göründü. Bogna bir portre daha getirdi.", "n6 a3", "Bir adım sola gidince kendi alnın bütün gökyüzünü kapladı. Askıları geri taktın.", "n-1 e-3"]),
        an("bavul", "Tek bavul, beş küçük resim. Kapıda taksi bekliyor. Yolcu resimleri çıkarıp yalnız çerçeveleri götürecekmiş.",
          ["Tek çerçeveye beş göz öner", ["karizma", 5], "“Biri boş kalsa?” Altıncı göze taksi camından çektiği fotoğrafı koyacak.", "n7 i2", "“Beş ayrı eve gideceğim.” Taksiye kadar paketleri sen taşıdın.", "n-1 e-3"],
          ["Resimleri ayrı bir dosyaya koy", null, "Dosya ceketinin içine sığdı. Pan Henryk boş çerçevelerin köşelerini sardı.", "n3 b2"]),
      ],
    },
    {
      id: "stm.kurabiye", way: "hizmet", name: "Tarçın Kutusu", at: "Tarçın Kutusu’nda", x: 86.5, y: 20.5, boss: "stm.daniel", mate: "stm.tosia",
      from: hm(9), to: hm(18), days: SIX, tired: 35, eats: true, open: 47,
      rungs: [{ title: "Tepsi yardımcısı", pay: 3020, weeks: 0 }, { title: "Kurabiyeci", pay: 3520, weeks: 15, need: ["irade", 4] }, { title: "Fırın sorumlusu", pay: 4350, weeks: 45, need: ["zihin", 5] }],
      card: "Zencefil, bal, bir de kalıptan tek parça çıkacak denizkızı. Tosia sabah ilk tepsiyi götürür. İkincisi sana kalır.",
      anlar: [
        an("kilic", "Fırından bir düzine Syrenka çıktı. Hepsinin de kılıcı tepside kaldı. Daniel tekini eline aldı. “Barış mı ilan ettik?”",
          ["Tosia’yla tadımlık ayır", null, "Kılıçları önce bitirdiler. Bir müşteri kalanını ertesi güne ayırttı.", "n3 a2"],
          ["İkinci tepside kalıbı az bastır", ["irade", 4], "Kılıçlar tek tek havaya kalktı. Daniel de ellerini kaldırdı.", "n6 b2", "Bu kez sıra sıra kalkan çıktı. Tosia tadımlık tabağını getirdi.", "n-2 a1"]),
        an("yazi", "Bir müşteri kutuya Lehçe teşekkür yazdırıyor. Dziękuję’nin son harfine gelince şeker bitti. Masada yalnız küçücük bir damla var.",
          ["Kıvrımı o damlayla tamamla", ["zihin", 4], "Müşteri okudu. “Dziękuję!” Daniel eliyle kutuyu gösterdi. Doğru yazmışsın.", "n6 m3", "Noktayı yanlış yere kondurdun. Daniel kapağın içini açtı. Baştan başladın.", "n-1 e-2"],
          ["Tosia’dan süslü kart iste", null, "Kutuyu verirken adamın yüzü kızardı. Kartta bir de kalp varmış.", "n3 a2"]),
        an("koku", "Bir kadın kapıdan üç kere dönüp aynı şeyi soruyor. “Aralıkta surun dibinde bir tezgâh vardı. Oradaki gibi kokmuyor mu sizce?”",
          ["Daniel’in pazar önlüğünü göster", null, "Kadın ceplerdeki iki işlemeyi tanıdı. “Evet, bozuk parayı hep yanlış cebinde arıyordu.”", "n3 b2"],
          ["Baharat kutularını sırayla aç", ["sokak", 4], "Karanfilde durdurdu. “Bir de portakal.” Daniel başıyla arka raftaki kavanozu gösterdi.", "n6 i2", "Tarçından sonra ikiniz de yalnız tarçın kokusu aldınız.", "n-1 e-2"]),
        an("ceki", "Bir düğün için kırk kurabiye ayırdınız. Paketin ağzını bağlayınca içerden bir çıtırtı geldi. Tosia’nın yüzü düştü.",
          ["Paketi açıp tek tek diz", ["irade", 5], "Kırılan, kutunun altına sıkışmış bir kurdele tokası. Kırkı da sağlam.", "n6 a3", "Sonuncu sırada iki yarım çıktı. Yenisi için tepsiyi beklediniz.", "n-1 e-3"],
          ["Yedek tepsiyi soğumaya al", null, "Daniel fazladan iki tane koydu. “Onlar da gelinle damada. Kendi düğününde insanın ağzına bir lokma girmez.”", "n3 m2"]),
      ],
    },
    {
      id: "stm.salon", way: "kamu", name: "Muzeum Warszawy", at: "Muzeum Warszawy’de", x: 69.5, y: 20.5, boss: "stm.jaromir", mate: "stm.michalina",
      from: hm(10), to: hm(17), days: 126, tired: 29, smart: true, open: 25,
      rungs: [{ title: "Salon görevlisi", pay: 2490, weeks: 0 }, { title: "Ziyaretçi danışmanı", pay: 3360, weeks: 24, need: ["karizma", 4] }, { title: "Salon sorumlusu", pay: 4210, weeks: 56, need: ["zihin", 6] }],
      card: "Meydanın bir ucundan öbürüne yürümek kolay. Bir evin içinden ötekine geçen ziyaretçiyi salonda kaybetmeyecek biri aranıyor. Pazartesi kapalı.",
      anlar: [
        an("sessiz", "Öndeki grup gitti. Bir ziyaretçi camın ardındaki küçük anahtara bakıyor. Salon sessiz. Adam avucundaki anahtarı sana gösterdi.",
          ["Yanına bir sandalye getir", null, "Başını eğdi. Oturunca anahtarı dizinin üstüne koydu. Sonraki grup sessizce geçti.", "n3 m2"],
          ["Dinlemek için yanında kal", ["irade", 4], "Biraz sonra evlerinin kapısını tarif etti. Michalina anlattıklarını kayda geçirmek için izin istedi.", "n6 a3", "Bir şey söylemek istemedi. Diğer ziyaretçilere yer açtın.", "n1 e-2"]),
        an("sokak", "Eski sokak planına bakan bir çift, evlerinin numarasını bulamıyor. Michalina iki ayrı tarih taşıyan iki harita getirdi.",
          ["Aynı sokak köşesinden başla", ["zihin", 5], "Sokak adı değişmiş. Evin iç avlusu iki planda da aynı yerde. Çift kâğıda birlikte eğildi.", "n7 a2", "Planların ölçekleri farklı çıktı. Michalina cetveli alıp baştan ölçtü.", "n-1 e-2"],
          ["Jaromir’e danışma masasından sor", null, "Binanın eski bir fotoğrafını gösterdi. Çift pencerenin altındaki taş sırayı hemen tanıdı.", "n3 b2"]),
        an("adim", "Bir grup merdiveni çıkmış, arkada iki kişi nefesleniyor. Öndekilerin rehberi, grubu tamamlamadan anlatmaya başlamak istemiyor.",
          ["Rehberle buluşma yerini değiştir", ["karizma", 4], "Grup ilk salona döndü. Bu defa iki kişi en önde dinledi.", "n6 i2", "Diğer grup salona girmiş bile. Başka bir geçit bulana dek beklediniz.", "n-1 e-3"],
          ["Michalina’yla iki gruba ayrılın", null, "O arkadakilere eşlik etti. Sen öndekileri bir sonraki kapıda karşıladın.", "n3 a3"]),
        an("kapanis", "Kapanışa on dakika var. Son ziyaretçi defterin başında duruyor. “Bir cümle yazacağım. Kendi dilimde olur mu?”",
          ["Kalemi uzatıp yanından ayrıl", null, "Defteri toplarken küçük bir ev resmi gördün. Altında dört satır var.", "n3 m2"],
          ["Eski sayfalarda dilini bulmasına yardım et", ["zihin", 4], "Bildiği ilk kelimeyi görünce durdu. Cümlesini onun hemen altına yazmak için izin istedi.", "n6 i2", "Sayfalar bitti. Kendi dilinde ilk satırı o yazdı.", "n2 e-2"]),
      ],
    },
    {
      id: "stm.kase", way: "hizmet", name: "Çorba Kaşığı", at: "Çorba Kaşığı’nda", x: 76.5, y: 20.5, boss: "stm.joanna", mate: "stm.filip",
      from: hm(10), to: hm(20), days: ALL, tired: 42, eats: true, open: 50,
      rungs: [{ title: "Komi", pay: 3900, weeks: 0 }, { title: "Garson", pay: 4520, weeks: 13, need: ["karizma", 4] }, { title: "Şef garson", pay: 5380, weeks: 52, need: ["irade", 5] }],
      card: "On saat ayaktasın. Öğlen saraydan çıkanlar, akşama doğru nehirden dönenler. Filip tepsiyi tek elde taşır. Sen ilk gün deneme.",
      anlar: [
        an("fiyat", "Turist hesabı getirdi. “Yan masanın çorbası yarı fiyatına.” İki masada aynı çorba. Biri ekmeğin içinde, öteki porselen kâsede.",
          ["İki menüyü yan yana koy", ["zihin", 4], "Çeviride ekmek kâsesinin fiyatı yazmıyor. Pani Joanna hesabı düzeltti, kalemi sana verdi.", "n6 b2", "Menüde hangi satırın hangisi olduğunu sen de karıştırdın. Filip yetişti.", "n-2 a-1"],
          ["Adisyonu mutfağa götür", null, "Bir çorbayı iki kez yazmışlar. Özrünü kabul etti. “Peki ekmeğin içinde getirseniz fark ne kadar?”", "n3 i2"]),
        an("istif", "Terasın bir ucundan fayton geçiyor. Görmek için herkes aynı yana oturdu. Öbür uçtan üç sandalye eksik.",
          ["Filip’le masaları çapraz diz", ["beden", 4], "Herkes kaldırıma bakıyor. Arabacı bir tur sonra şapkasını çıkarıp selam verdi.", "n6 a3", "Garsonun geçeceği aralık kalmadı. Masaları geri çektiniz.", "n-1 e-4"],
          ["Cam kenarındaki masayı aç", null, "İçerideki çift yerini değiştirdi. Cam, nal sesini dışarıda bırakıyor.", "n3 e-2"]),
        an("salatalik", "Masaya ogórkowa bıraktın. Müşteri şaşkın. “Ben salatalık istedim.” Filip omzunun üstünden baktı. “İşte salatalık çorbası.”",
          ["Siparişi salatayla değiştir", null, "Mutfaktan döndüğünde adam kaşığı eline almıştı. “İkisini de alsam?”", "n3 m2"],
          ["Turşulu çorbayı tarif et", ["karizma", 4], "“Ninem de suyunu dökmezdi.” Yanındakine kaşık istedi.", "n6 i2", "İlk kelimede eliyle hayır dedi. Salatayı getirene kadar öbür tabaklar bitti.", "n-1 e-2"]),
        an("basamak", "Vistül kıyısında oturan dört kişi akşam yemeğini paket istiyor. Kamienne Schodki’ye kadar götüreceksin. Kutuların kulpu yok.",
          ["Filip’le iki sefer yap", null, "İkincide kaşıkları da saydınız. İlkinde hepsi çantanın dibinde kalmış.", "n3 a2 e-3"],
          ["Tepsiyi emanet bırakmayı öner", ["sokak", 5], "Altına dükkânın adresini yazdın. Tepsiyi ertesi gün getirirken birer çorba daha söylediler.", "n6 i3", "Pani Joanna tepsileri saydı. “Bir de benimkini mi bırakacağız?” Kutuları böldünüz.", "n-2 e-3"]),
      ],
    },
  ],
  gunu: {
    ad: "Noel pazarı", ay: 12, gun: 17, from: hm(16), to: hm(21), x: 93, y: 11, r: 6, moral: 8,
    etiket: "Surlarda tezgâhları dolaş",
    anlat: "Ahşap kulübelerin çatısında incecik kar var. Tarçın kokusunu izleyince sokağın başına döndün.",
    soz: "Kupayı iki elinle tutunca birinden paketi tutmasını istedin. Şimdi beraber yürüyorsunuz.",
  },
};

export const semt: Semt = {
  ...yer, ...halk(HALK, yer.plan, yer.kapilar), kediler: KEDILER, evSahibi: EV_SAHIBI, yolda: YOLDA, soylenti: SOYLENTI, sohbet: SOHBET, hikayeler: HIKAYELER,
};
