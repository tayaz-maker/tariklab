// WILANÓW · Batıda yeni semt, doğuda eski saray. Aleja Rzeczypospolitej üzerindeki tramvay güncel, hayat 2017'de.
// Yön: Üst yol kuzeyden güneye, tapınak batıda. Alt yol Oś Królewska’dan doğuya, sarayın giriş avlusundan bahçeye ve göle.
// Sıra: Sobieskiego > Oś Królewska > Świątynia Opatrzności Bożej > Miasteczko Wilanów. Przyczółkowa > św. Anna > Potoccy > brama > pałac > ogród > jezioro.
// Tanınan: Aleja Rzeczypospolitej, Miasteczko Wilanów, Świątynia Opatrzności Bożej, Kościół św. Anny, Mauzoleum Potockich, Pałac w Wilanowie, saray kapısı ve parterleri, Oranżeria, Pompownia, Jezioro Wilanowskie
// Kaynak: www.openstreetmap.org/#map=16/52.1640/21.0771
// Kaynak: wilanow-palac.pl/pliki-do-pobrania/pobierz/41a49d55-49ec-47dd-9166-8faf68e65836#page=2
// Kaynak: zdm.waw.pl/miejski-system-informacji/obszary-msi/dzielnica-wilanow/
// Kaynak: commons.wikimedia.org/wiki/File:New_tram_in_Miasteczko_Wilanów,_Oś_Królewska,_2.jpg
// Kaynak: commons.wikimedia.org/wiki/File:MW,_04.07.2018,_Oś_Królewska_from_Alto_Wilanów,_2.jpg
// Kaynak: go2warsaw.pl/spacer-po-wilanowie/
// Kaynak: wilanow-palac.pl/przyroda-ogrodow
// Kaynak: wilanow-palac.pl/wystawa/krolewski-ogrod-swiatla
// Kaynak: informator.wilanow.pl/Informator_Wilanowski_nr19_2017.pdf#page=16
// Kaynak: tramwajdowilanowa.pl/opis-inwestycji/mokotow-wilanow/
// Kaynak: tramwajdowilanowa.pl/tramwaj-zawiozl-pierwszych-pasazerow-do-wilanowa-2/
// Kaynak: www.jechac.pl/warszawa/linia/16
// Kaynak: commons.wikimedia.org/wiki/File:Pałac_w_Wilanowie_przód.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Front_facade_of_the_Wilanów_Palace,_Poland,_2019.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Brama_do_Pałacu_w_Wilanowie.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Wilanów_orangery_03.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Mauzoleum_Potockich_w_Wilanowie_(widok_od_przodu).jpg
// Kaynak: commons.wikimedia.org/wiki/File:Temple_of_Divine_Providence_in_Warsaw_01.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Kościół_św_Anny_Wilanów_01.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Aleja_Rzeczypospolitej_Wilanów_2016.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Miasteczko_Wilanow_apartments.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Jezioro_Wilanowskie.JPG
// Kaynak: commons.wikimedia.org/wiki/File:Park_Wilanowski_w_Warszawie_2017.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Wilanów_palace_front.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Pompownia_w_Parku_Wilanowskim.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Warsaw_Wilanow_Potocki_mausoleum.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Wilanów_Garden_parterre_01.jpg
import { hm } from "../../../../core/time.ts";
import { SIX, an } from "../../../kisi.ts";
import { bakkal, cayOcagi, daire, dukkan, lokanta } from "../../../oda.ts";
import { halk } from "../../halk.ts";
import { EV_SAHIBI, HALK, KEDILER, SOHBET, SOYLENTI, YOLDA } from "./wilanow.halk.ts";
import { HIKAYELER } from "./wilanow.hikayeler.ts";
import type { Semt } from "../../semt.ts";
import { MEKANLAR } from "./wilanow.mekanlar.ts";
import { MULK } from "./wilanow.mulk.ts";
import { ev } from "../evler.yapilar.ts";
import { msi } from "../ortak.yapilar.ts";
import { YAPILAR } from "./wilanow.yapilar.ts";

// The upper street follows the tram south. At Oś Królewska the walk turns east
// towards the palace, with the orangery and pump house on its north side.
const palace = "WILANÓW KRÓLEWSKI";
const signs = msi("BŁONIA WILANOWSKIE", [
  [3.5, 13.25, "ALEJA", "WILANOWSKA"],
  [12.5, 24.9, "OŚ", "KRÓLEWSKA"],
  [25, 13.2, "ALEJA", "RZECZYPOSPOLITEJ"],
  [35, 25, "ULICA", "HLONDA"],
  [40.65, 13.25, "ULICA", "PRZYCZÓŁKOWA"],
  [50.5, 25, "KOŚCIÓŁ", "ŚW. ANNY", palace],
  [60, 25, "STANISŁAWA", "K. POTOCKIEGO", palace],
  [69.5, 25, "BRAMA", "GŁÓWNA", palace],
  [74.85, 13.25, "ULICA", "BRANICKIEGO"],
  [88, 25, "PAŁAC", "W WILANOWIE", palace],
  [100, 25, "OGRÓD", "BAROKOWY", palace],
  [113.5, 25, "JEZIORO", "WILANOWSKIE", palace],
]);

const yer: Omit<Semt, "kisiler" | "kadinlar" | "bekar" | "own" | "bio" | "kediler"> = {
  on: "wil.",
  plan: {
    sea: false,
    ground: [
      [1, 3, 95, 9, "COBBLE"], [1, 9, 95, 13, "COBBLE"], [1, 13, 46, 20, "ALLEY"],
      [7, 7, 10, 9, "GRASS"], [8, 7, 9, 9, "COBBLE"], [37, 7, 40, 9, "GRASS"], [38, 7, 39, 9, "COBBLE"],
      [10, 6, 13, 9, "PLAZA"], [83, 6, 86, 9, "GRASS"], [84, 6, 85, 9, "COBBLE"], [7, 18, 11, 20, "PLAZA"],
      [11, 13, 16, 20, "GRASS"], [12, 13, 15, 20, "COBBLE"], [11, 15, 16, 16, "COBBLE"],
      [29, 14, 43, 20, "GRASS"], [43, 13, 46, 20, "COBBLE"], [1, 20, 46, 24, "COBBLE"],
      [46, 13, 119, 26, "GRASS"], [95, 3, 119, 13, "GRASS"], [46, 20, 116, 24, "PLAZA"],
      [46, 13, 119, 14, "PLAZA"], [54, 14, 56, 20, "PLAZA"], [58, 19, 62, 20, "PLAZA"],
      [64, 14, 80, 20, "PLAZA"], [66, 13, 68, 24, "COBBLE"], [74, 14, 76, 24, "COBBLE"],
      [57, 22, 94, 24, "COBBLE"],
      [94, 13, 95, 21, "PLAZA"], [95, 17, 106, 19, "PLAZA"], [100, 8, 101, 24, "PLAZA"],
      [95, 9, 119, 12, "COBBLE"], [108, 12, 110, 14, "PLAZA"], [106, 14, 107, 21, "PLAZA"],
      [117, 14, 119, 24, "PLAZA"], [1, 24, 46, 26, "COBBLE"], [1, 26, 119, 27, "GRASS"],
      [25, 25, 116, 26, "COBBLE"],
    ],
    buildings: [
      { id: "wil.avlu", name: "Asma Avlusu", x0: 1, y0: 3, x1: 7, y1: 9, floors: 4, res: [2, 9], venue: true, door: { out: [4, 9], in: [4, 8] } },
      { id: "wil.cati", name: "Mor Çatı", x0: 7, y0: 3, x1: 10, y1: 7, floors: 4, residential: true, res: [8, 7] },
      { id: "wil.berber", name: "Gümüş Makas", x0: 10, y0: 3, x1: 13, y1: 6, floors: 3, res: [11, 6] },
      { id: "wil.bisiklet", name: "İki Pedal", x0: 13, y0: 3, x1: 19, y1: 9, floors: 3, res: [14, 9], venue: true, door: { out: [16, 9], in: [16, 8] } },
      { id: "wil.miasteczko", name: "Geniş Balkon", x0: 19, y0: 4, x1: 30, y1: 9, floors: 5, residential: true, res: [24, 9] },
      { id: "wil.spor", name: "Düz Çizgi", x0: 30, y0: 3, x1: 37, y1: 9, floors: 3, res: [31, 9], venue: true, door: { out: [33, 9], in: [33, 8] } },
      { id: "wil.asansor", name: "Yıldız Blok", x0: 37, y0: 3, x1: 40, y1: 7, floors: 5, res: [38, 7] },
      { id: "wil.eczane", name: "Gül", x0: 40, y0: 4, x1: 43, y1: 8, floors: 3, res: [41, 8] },
      { id: "wil.lokanta", name: "Kır Sofrası", x0: 43, y0: 3, x1: 50, y1: 9, floors: 3, res: [44, 9], venue: true, door: { out: [46, 9], in: [46, 8] } },
      { id: "wil.karakol", name: "Wilanów Polis Merkezi", x0: 50, y0: 3, x1: 53, y1: 8, floors: 3, res: [51, 8] },
      { id: "wil.blok", name: "İnci Blok", x0: 53, y0: 4, x1: 62, y1: 9, floors: 5, res: [57, 9] },
      { id: "wil.kitap", name: "Kurşun Kalem", x0: 62, y0: 3, x1: 68, y1: 9, floors: 2, res: [63, 9], venue: true, door: { out: [65, 9], in: [65, 8] } },
      { id: "wil.terzi", name: "Biye", x0: 68, y0: 3, x1: 71, y1: 7, floors: 3, res: [69, 7] },
      { id: "wil.bakkal", name: "Taze Dal", x0: 71, y0: 3, x1: 77, y1: 9, floors: 3, res: [72, 9], venue: true, door: { out: [74, 9], in: [74, 8] } },
      { id: "wil.cicek", name: "Mor Zambak", x0: 77, y0: 3, x1: 83, y1: 9, floors: 2, res: [78, 9], venue: true, door: { out: [80, 9], in: [80, 8] } },
      { id: "wil.bahce", name: "İki Bahçe", x0: 83, y0: 3, x1: 86, y1: 6, floors: 3, residential: true, res: [84, 6] },
      { id: "wil.kahve", name: "Göl Molası", x0: 86, y0: 3, x1: 92, y1: 9, floors: 2, res: [87, 9], venue: true, door: { out: [89, 9], in: [89, 8] } },
      { id: "wil.sedef", name: "Sedef Ev", x0: 92, y0: 4, x1: 95, y1: 8, floors: 3, res: [93, 8] },
      { id: "wil.oranzeria", name: "Oranżeria", x0: 97, y0: 3, x1: 108, y1: 8, floors: 3, res: [102, 8] },
      { id: "wil.pompa", name: "Pompownia", x0: 111, y0: 5, x1: 118, y1: 9, floors: 3, res: [114, 9] },
      { id: "wil.ev", name: "Eski Ev", x0: 1, y0: 14, x1: 7, y1: 20, floors: 3, res: [2, 20], venue: true, door: { out: [4, 20], in: [4, 19] } },
      { id: "wil.pencere", name: "Cam Çıkma", x0: 7, y0: 14, x1: 11, y1: 18, floors: 4, residential: true, res: [9, 18] },
      { id: "wil.mulk", name: "Yağmur Payı", x0: 16, y0: 14, x1: 22, y1: 19, floors: 2, res: [19, 19] },
      { id: "wil.sube", name: "Söğüt İş Hanı", x0: 22, y0: 14, x1: 29, y1: 20, floors: 4, res: [23, 20], venue: true, door: { out: [25, 20], in: [25, 19] } },
      { id: "wil.swiatynia", name: "Świątynia Opatrzności Bożej", x0: 30, y0: 15, x1: 43, y1: 20, floors: 6, res: [36, 20] },
      { id: "wil.anna", name: "Kościół św. Anny", x0: 46, y0: 15, x1: 55, y1: 20, floors: 4, res: [50, 20] },
      { id: "wil.potocki", name: "Mauzoleum Potockich", x0: 56, y0: 15, x1: 64, y1: 19, floors: 3, res: [60, 19] },
      { id: "wil.saray", name: "Pałac w Wilanowie", x0: 80, y0: 14, x1: 94, y1: 20, floors: 4, res: [87, 20] },
    ],
    odalar: [
      daire("wil.avlu", 1, 3),
      dukkan("bisiklet", 13, 3, 6, "bisiklet"),
      dukkan("spor", 30, 3, 7, "giysi"),
      lokanta(43, 3),
      dukkan("kitap", 62, 3, 6, "kagit"),
      bakkal(71, 3),
      dukkan("cicek", 77, 3, 6, "cicek"),
      cayOcagi(86, 3),
      daire("wil.ev", 1, 14),
      dukkan("sube", 22, 14, 7, "kutu"),
    ],
    props: [
      ["pump", 0, 19], ["tree", 7, 7, 0], ["tree", 11, 13, 1], ["tree", 15, 13, 2],
      ["tree", 15, 18, 0], ["tree", 29, 13, 0], ["tree", 37, 7, 1], ["tree", 45, 14, 2],
      ["tree", 55, 14, 0], ["tree", 64, 14, 0], ["tree", 70, 13, 1], ["tree", 79, 14, 1],
      ["tree", 83, 6, 0], ["tree", 85, 7, 1], ["tree", 94, 13, 2], ["tree", 95, 6, 0],
      ["tree", 96, 7, 1], ["tree", 108, 4, 0], ["tree", 110, 7, 1], ["tree", 118, 8, 0],
      ["tree", 47, 24, 2], ["tree", 55, 24, 0], ["tree", 65, 24, 3], ["tree", 75, 24, 0],
      ["tree", 80, 24, 2], ["tree", 94, 24, 1], ["tree", 106, 24, 0], ["tree", 117, 24, 3],
      ["bikes", 16, 24], ["bikes", 53, 13], ["crate", 11, 19, 0], ["crate", 40, 24, 1],
    ],
    benches: [["b0", 6, 24, "y"], ["b1", 20, 24, "y"], ["b2", 32, 24, "y"], ["b3", 45, 24, "y"],
      ["b4", 56, 24, "y"], ["b5", 69, 15, "y"], ["b6", 78, 15, "y"], ["b7", 83, 24, "y"],
      ["b8", 96, 24, "y"], ["b9", 108, 24, "y"], ["b10", 118, 16, "y"]],
    tables: [["sofra0", "teaOut", "ttable", 88, 13, "x"], ["sofra1", "teaOut", "ttable", 91, 13, "x"]],
    spots: [
      ["w.elma", "work", 11.5, 17.5, 0, 1], ["w.kestane", "work", 15.5, 16.5, 0, 1],
      ["meet0", "meet", 6.5, 12.5, 1, 0], ["meet1", "meet", 14.5, 22.5, -1, 0],
      ["meet2", "meet", 24.5, 12.5, 1, 0], ["meet3", "meet", 35.5, 21.5, -1, 0],
      ["meet4", "meet", 44.5, 16.5, 1, 0], ["meet5", "meet", 53.5, 21.5, -1, 0],
      ["meet6", "meet", 62.5, 12.5, 1, 0], ["meet7", "meet", 70.5, 19.5, -1, 0],
      ["meet8", "meet", 77.5, 19.5, 1, 0], ["meet9", "meet", 84.5, 21.5, -1, 0],
      ["meet10", "meet", 100.5, 17.5, 1, 0], ["meet11", "meet", 111.5, 22.5, -1, 0],
      ["feed", "feed", 115.5, 19.5, 0, 1],
    ],
    solid: [[41, 24, 44, 25], [65, 17, 69, 18], [71, 15, 77, 18], [95, 14, 100, 17],
      [101, 14, 106, 17], [107, 14, 117, 19]],
    lamps: [[7, 12.85], [17, 12.85], [27, 12.85], [39, 12.85], [48, 12.85], [57, 12.85],
      [66, 12.85], [72, 12.85], [84, 12.85], [96, 12.85], [108, 12.85], [117, 12.85],
      [3, 23.95], [16, 23.95], [28, 23.95], [40, 23.95], [47, 23.95], [57, 23.95],
      [65, 23.95], [74, 23.95], [80, 23.95], [94, 23.95], [106, 23.95], [117, 23.95]],
    services: [
      { id: "karakol", label: "Wilanów Polis Merkezi · İçeri gir", x: 51.5, y: 8.5 },
      { id: "sube", label: "Şube · Söğüt İş Hanı", x: 26.5, y: 17.5 },
      { id: "benzin", label: "Pompaya yanaş · Çıkış", x: 1.5, y: 20.5 },
      { id: "ibadet", label: "Kościół św. Anny · İbadet et", x: 50.5, y: 20.5 },
      { id: "berber", label: "Gümüş Makas · Tıraş ol", x: 11.5, y: 6.5 },
      { id: "eczane", label: "Gül · İlaç al", x: 41.5, y: 8.5 },
      { id: "terzi", label: "Biye · Ölçü ver", x: 69.5, y: 7.5 },
      { id: "atm", label: "Bankamatik · Söğüt İş Hanı", x: 23.5, y: 20.5 },
      { id: "atm", label: "Bankamatik · Taze Dal", x: 72.5, y: 9.5 },
    ],
    homes: ["wil.avlu", "wil.avlu", "wil.ev", "wil.ev", "wil.ev"],
    bins: [[9, 13], [20, 13], [39, 24], [62, 13], [85, 13], [118, 24]],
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
    naps: [[7.5, 18.5], [12.5, 19.5], [43.5, 14.5], [78.5, 17.5], [107.5, 19.5]],
    hours: {
      cay: [420, 1380], bakkal: [420, 1320], lokanta: [540, 1020],
      "wil.lokanta": [540, 1020], "wil.bisiklet": [540, 1020], "wil.bakkal": [420, 1320],
      "wil.spor": [420, 1320], "wil.cicek": [480, 960], "wil.kitap": [540, 1140],
      "wil.sube": [480, 1200], "wil.kahve": [420, 1380],
    },
    boxes: [
      { id: "wil.atm", ad: "Bankamatiğin", x: 23.5, y: 20, yon: 0, r: 3.4, kimin: "" },
      { id: "wil.durak", ad: "Durak kamerasının", x: 42.5, y: 23.75, yon: 2, r: 3.8, kimin: "" },
    ],
    names: [[1, 8, 9, 13, "Sobieskiego"], [11, 9, 16, 25, "Oś Królewska"], [74, 9, 81, 13, "Branickiego"],
      [9, 9, 95, 13, "Aleja Rzeczypospolitej"], [1, 20, 30, 26, "Miasteczko Wilanów"], [30, 20, 42, 26, "Hlonda"],
      [42, 13, 46, 26, "Przyczółkowa"], [46, 20, 65, 26, "Stanisława Kostki Potockiego"],
      [65, 14, 80, 26, "Dziedziniec"], [80, 20, 94, 26, "Pałac w Wilanowie"], [107, 13, 119, 26, "Jezioro Wilanowskie"],
      [94, 9, 119, 26, "Ogród Wilanowski"], [0, 0, 120, 36, "Wilanów"]],
    park: { arabalar: [[5, 23.2, 0], [10, 23.1, 0], [22, 23.25, 0], [26, 23.2, 0]], motorlar: [[18, 23.55, 0], [38, 23.4, 0]] },
    trafik: [[8, 14, 11, 1], [54, 14, 11, 1]],
    hat: { yeni: true, duraklar: [[3.5, "Sobieskiego"], [11.5, "Oś Królewska"], [34.5, "Świątynia Opatrzności Bożej"], [75.5, "Miasteczko Wilanów"]], soz: "Yan yana üç bebek arabası. Kapı açılınca üçü de aynı anda geri manevra yaptı." },
    look: {
      houses: {
        "wil.miasteczko": { wall: "#f3daa2", trim: "#fff2d5", roof: "tile", top: "#ae8057", anit: "miasteczko" },
        "wil.cati": { wall: "#dcbf9e", trim: "#fff2d5", roof: "flat", top: "#78627a", anit: "cati" },
        "wil.lokanta": { wall: "#dedacb", trim: "#fff2d5", roof: "flat", top: "#695155", sign: ["BAR MLECZNY", "#4e594f", "#ffebb7"], goods: "food" },
        "wil.avlu": { wall: "#e8e6db", trim: "#fff2d5", roof: "flat", top: "#876858", balcony: true, shutter: "#876858" },
        "wil.bisiklet": { wall: "#d9c7ac", trim: "#fff2d5", roof: "tile", top: "#996451", sign: ["ROWERY", "#345756", "#ffffdc"], goods: "plain" },
        "wil.blok": { wall: "#c4b8a9", trim: "#fff2d5", roof: "flat", top: "#756967", anit: "blok" },
        "wil.karakol": { wall: "#f3daa2", trim: "#fff2d5", roof: "tile", top: "#ae8057", sign: ["POLICJA", "#34655c", "#ffedcf"], anit: "karakol" },
        "wil.swiatynia": { wall: "#dcbf9e", trim: "#fff2d5", roof: "flat", top: "#78627a", anit: "swiatynia" },
        "wil.bakkal": { wall: "#dedacb", trim: "#fff2d5", roof: "flat", top: "#695155", sign: ["SPOŻYWCZY", "#4e594f", "#ffebb7"], goods: "food" },
        "wil.spor": { wall: "#e8e6db", trim: "#fff2d5", roof: "flat", top: "#876858", sign: ["SPORT", "#6c3545", "#fff5d9"], goods: "plain", awning: ["#6c3545", "#fff1d0"] },
        "wil.cicek": { wall: "#d9c7ac", trim: "#fff2d5", roof: "tile", top: "#996451", sign: ["KWIATY", "#345756", "#ffffdc"], goods: "plain" },
        "wil.pencere": { wall: "#c4b8a9", trim: "#fff2d5", roof: "flat", top: "#756967", anit: "pencere" },
        "wil.eczane": { wall: "#f3daa2", trim: "#fff2d5", roof: "tile", top: "#ae8057", sign: ["APTEKA", "#34655c", "#ffedcf"], anit: "eczane" },
        "wil.kitap": { wall: "#dcbf9e", trim: "#fff2d5", roof: "tile", top: "#78627a", sign: ["KSIĘGARNIA", "#624048", "#fff0c8"], goods: "plain" },
        "wil.bahce": { wall: "#dedacb", trim: "#fff2d5", roof: "flat", top: "#695155", anit: "bahce" },
        "wil.terzi": { wall: "#e8e6db", trim: "#fff2d5", roof: "tile", top: "#876858", sign: ["KRAWIEC", "#6c3545", "#fff5d9"], anit: "terzi" },
        "wil.asansor": { wall: "#d9c7ac", trim: "#fff2d5", roof: "flat", top: "#996451", anit: "asansor" },
        "wil.ev": { wall: "#c4b8a9", trim: "#fff2d5", roof: "flat", top: "#756967", balcony: true, shutter: "#756967" },
        "wil.sedef": { wall: "#f3daa2", trim: "#fff2d5", roof: "tile", top: "#ae8057", anit: "sedef" },
        "wil.anna": { wall: "#dcbf9e", trim: "#fff2d5", roof: "tile", top: "#78627a", anit: "anna" },
        "wil.potocki": { wall: "#dedacb", trim: "#fff2d5", roof: "flat", top: "#695155", anit: "potocki" },
        "wil.mulk": { wall: "#e8e6db", trim: "#fff2d5", roof: "tile", top: "#876858", anit: "mulk" },
        "wil.saray": { wall: "#d9c7ac", trim: "#fff2d5", roof: "tile", top: "#996451", anit: "saray" },
        "wil.oranzeria": { wall: "#c4b8a9", trim: "#fff2d5", roof: "flat", top: "#756967", anit: "oranzeria" },
        "wil.pompa": { wall: "#f3daa2", trim: "#fff2d5", roof: "tile", top: "#ae8057", anit: "pompa" },
        "wil.sube": { wall: "#dcbf9e", trim: "#fff2d5", roof: "tile", top: "#78627a", sign: ["BIURO", "#624048", "#fff0c8"], goods: "plain" },
        "wil.kahve": { wall: "#dedacb", trim: "#fff2d5", roof: "flat", top: "#695155", sign: ["KAWA", "#4e594f", "#ffebb7"], goods: "tea" },
        "wil.berber": { wall: "#e8e6db", trim: "#fff2d5", roof: "tile", top: "#876858", sign: ["FRYZJER", "#6c3545", "#fff5d9"], anit: "berber" },
      },
      floors: {
        "wil.lokanta": ["#599178", "#84ac99"], "wil.avlu": ["#b66d45", "#d09964"],
        "wil.bisiklet": ["#97714e", "#674938"], "wil.bakkal": ["#8ca8b5", "#617e82"],
        "wil.spor": ["#785766", "#553549"], "wil.cicek": ["#599178", "#84ac99"],
        "wil.kitap": ["#b66d45", "#d09964"], "wil.ev": ["#97714e", "#674938"],
        "wil.sube": ["#8ca8b5", "#617e82"], "wil.kahve": ["#785766", "#553549"],
      },
      tones: {
        walk: ["#dbcab6", "#e2d8c4", "#cecebf"], walkJ: "#a89789", road: "#585c60", roadD: "#50545c",
        plaza: ["#ebdaa3", "#e7cea1", "#daba84", "#dac69c"], plazaJ: "#b49669", grass: ["#69966a", "#7da459", "#9eba6e"],
        alley: ["#b38969", "#d1b89f", "#ccb29c"], alleyJ: "#9e7865",
      },
      resimler: {
        ...YAPILAR, ...signs.resimler,
        cati: ev("yeni", 3, 1, 1),
        berber: ev("modern", 3, 1, 1, "FRYZJER"),
        asansor: ev("yeni", 3, 1, 0),
        eczane: ev("modern", 3, 1, 0, "APTEKA"),
        karakol: ev("modern", 3, 1, 1, "POLICJA"),
        terzi: ev("yeni", 3, 1, 2, "KRAWIEC"),
        bahce: ev("modern", 3, 1, 2),
        sedef: ev("yeni", 3, 1, 1),
        pencere: ev("yeni", 4, 2, 2),
        sundurma: {
          w: 66, h: 42, ox: 0, oy: -42, sh: [33, 39, 32, 3],
          ciz: [
            ["blok", 5, 9, 54, 26, "#b32035"], ["r", 7, 11, 32, 18, "#76aeba"], ["r", 8, 12, 30, 16, "#528297"],
            ["l", 9, 20, 15, 13, "#a3d5d1"], ["l", 11, 22, 19, 13, "#a3d5d1"], ["r", 23, 11, 2, 20, "#b32035"],
            ["blok", 41, 12, 15, 20, "#fae4b6"], ["r", 45, 16, 2, 13, "#ad2234"], ["r", 44, 18, 8, 1, "#3d5171"], ["r", 44, 23, 7, 1, "#3d5171"],
            ["r", 5, 25, 2, 15, "#172a41"], ["r", 57, 26, 2, 14, "#172a41"], ["blok", 10, 31, 25, 5, "#c57a48"],
            ["blok", 2, 2, 62, 10, "#ad2234"], ["harf", 9, 3, "WILANÓW", "#fffeca"],
          ],
          gece: [["r", 6, 11, 50, 1, "#9fefff"]], parlak: [[3, 2, 60, 9], [41, 12, 15, 20]], projektor: [[24, 21, 36, "#82dcec"]],
        },
        wozek: {
          w: 31, h: 27, ox: 0, oy: -27, ciz: [
            ["l", 1, 3, 6, 3, "#34364a"], ["l", 6, 3, 12, 22, "#34364a"], ["l", 9, 16, 24, 23, "#413341"],
            ["e", 20, 10, 9, 9, "#963e53"], ["r", 7, 10, 22, 7, "#ce706e"], ["r", 7, 11, 22, 2, "#fbdfa9"],
            ["e", 11, 22, 4, 4, "#29293d"], ["e", 24, 22, 4, 4, "#29293d"], ["p", 11, 22, "#fffced"], ["p", 24, 22, "#fffced"],
          ],
        },
        kosz: {
          w: 30, h: 23, ox: 0, oy: -23, ciz: [
            ["blok", 1, 8, 28, 14, "#a97349"], ["r", 1, 12, 28, 2, "#f6bd69"],
            ["e", 6, 6, 4, 4, "#b43535"], ["e", 14, 5, 4, 4, "#df8931"], ["e", 22, 6, 4, 4, "#952d31"],
          ],
        },
      },
      mozaik: [100.5, 21.9, 1.7, "yildiz"],
      levhalar: signs.levhalar,
      yazilar: { bufe: "PRASA" },
      decor: [
        ...signs.decor,
        { k: "sundurma", x: 40.85, y: 25 }, { k: "brama", x: 64.6, y: 18 },
        { k: "dziedziniec", x: 70, y: 18.5 }, { k: "parter", x: 95, y: 17.8 }, { k: "parter", x: 101, y: 17.8 },
        { k: "gol", x: 106.8, y: 19 }, { k: "flowers", x: 94, y: 19, a: 1 },
        { k: "flowers", x: 105, y: 19, a: 0 }, { k: "flowers", x: 108, y: 9, a: 0 },
        { k: "wozek", x: 18, y: 13 }, { k: "wozek", x: 31.5, y: 13 }, { k: "wozek", x: 59, y: 12.9 },
        { k: "kosz", x: 11, y: 17 }, { k: "kosz", x: 14.7, y: 16 },
        { k: "pot", x: 1.2, y: 9.65, a: 0 }, { k: "board", x: 18.2, y: 9.65, a: 0 },
        { k: "notice", x: 30.2, y: 9.65, a: 1 }, { k: "pot", x: 43.2, y: 9.65, a: 1 },
        { k: "board", x: 62.2, y: 9.65, a: 1 }, { k: "pot", x: 82.2, y: 9.65, a: 1 },
        { k: "pot", x: 91.2, y: 9.65, a: 0 }, { k: "notice", x: 6.2, y: 20.65, a: 0 },
        { k: "board", x: 28.2, y: 20.65, a: 0 },
      ],
      flags: [[6, 25.5, 4, "isik"], [74, 25.5, 5, "isik"], [105, 25.5, 5, "isik"]],
      birds: [115.5, 19.5],
      short: {
        "wil.miasteczko": "Balkon", "wil.cati": "Çatı", "wil.lokanta": "Mutfak", "wil.avlu": "Asma", "wil.bisiklet": "Bisiklet",
        "wil.blok": "İnci", "wil.karakol": "Polis", "wil.swiatynia": "Tapınak", "wil.bakkal": "Bakkal", "wil.spor": "Spor",
        "wil.cicek": "Çiçek", "wil.pencere": "Çıkma", "wil.eczane": "Eczane", "wil.kitap": "Kitap", "wil.bahce": "Bahçe",
        "wil.terzi": "Terzi", "wil.asansor": "Yıldız", "wil.ev": "Eski", "wil.sedef": "Sedef", "wil.anna": "Azize Anna",
        "wil.potocki": "Anıt mezar", "wil.mulk": "Şemsiyeci", "wil.saray": "Saray", "wil.oranzeria": "Limonluk", "wil.pompa": "Pompa Evi",
        "wil.sube": "Şube", "wil.kahve": "Kahve", "wil.berber": "Berber",
      },
      labels: [[4, 11, "Sobieskiego"], [13, 16, "Oś Królewska"], [36, 22, "Świątynia"], [70, 11, "Miasteczko"],
        [74, 19, "Dziedziniec"], [87, 22, "Pałac"], [100, 17, "Ogród"], [112, 19, "Jezioro"]],
    },
  },
  mekanlar: MEKANLAR, mulk: MULK,
  kapilar: [
    { tur: "durak", ad: "Wilanów · Przyczółkowa", x: 44.5, y: 23.5 },
  ],
  imza: {
    yer: "Bir yanda yeni balkonlar sıra sıra. Öte yanda göle kadar uzayan sarı bir duvar ve çitlerin içine çizilmiş kıvrımlar.",
    ses: "bisiklet zili, tekerin taş döşemede çıkardığı tıkırtı",
    hava: "budanmış şimşir ve gölün serinliği",
    gun: "sabah geniş kaldırımlarda pusetler, akşam bahçe kapısında ışık bekleyenler",
    gecim: "kimisi bahçeyi elden geçirir, kimisi yeni tuttuğu evin son kutusunu arar",
  },
  bilir: ["tramvay", "köprü", "heykel"],
  ibadet: { hristiyan: "Kościół św. Anny" },
  karakol: {
    masa: "“Hangi bisikletliğe kilitlemiştiniz?” Görevli önüne geniş bir plan serdi.",
    cikis: "Dışarı çıktığında park etmiş beş bisiklet daha vardı.",
  },
  kose: {
    yer: "Garaj rampası", tayfa: "Geç Çıkanlar", reis: "Uzun Palto", renk: "#99604b", at: [60.5, 12.5], kuvvet: 3,
    look: [{ skin: 1, hair: 2, style: 4, top: 2, bottom: 1, build: 1, extra: 2 }, { skin: 0, hair: 4, style: 5, top: 3, bottom: 2, build: 1, extra: 4 }],
    soz: {
      tanimaz: "“Yolu kapatma.” Arkasından kimse gelmiyor.",
      selam: [
        "Bu blokta mı oturuyorsun?",
        "Sokak lambası düzeldi mi?",
        "Kapıcı evde mi?",
      ],
      dost: [
        "Isın biraz, kalorifer burada.",
        "Bırak çantayı, yoruldun.",
        "Burada yağmur tutmaz.",
      ],
      cay: "İki kâğıt bardak pencerenin önünde buğu bıraktı.",
      nobet: "Beklerken ayakların buz kesti. Eve girince montunla uyudun.",
      yendi: "Palto sahibi gitti. Komşulardan biri çoktan karakolu aramıştı.",
      yenildi: "Kırılan lambanın parasını ödeyince fatura cebinde kaldı.",
      senin: "Rampaya gelen giden yok. Kimse yanında görünmek istemiyor.",
      geldi: "Geç Çıkanlar geri döndü. Eskiden selam verenler gözlerini kaçırıyor.",
      aldi: "Parayı verdin. Bu akşam tramvaya da yetecek kadar kalmadı.",
    },
  },
  isler: [
    {
      id: "wil.bahcivan", way: "kamu", name: "Pałac w Wilanowie", at: "Wilanów Sarayı’nda", x: 87.5, y: 20.5, boss: "wil.oswald", mate: "wil.ilona",
      from: hm(10), to: hm(17), days: 125, tired: 35, open: 26,
      rungs: [{ title: "Bahçe yardımcısı", pay: 2450, weeks: 0 }, { title: "Bahçıvan", pay: 3120, weeks: 19, need: ["beden", 4] }, { title: "Bahçe sorumlusu", pay: 4250, weeks: 56, need: ["zihin", 5] }],
      card: "Sarayın bahçesinde çakılı düzelt, parmaklıklardan yaprakları topla. Ilona’yla sabah bir uçtan girersin, akşam gölün orada buluşursunuz.",
      anlar: [
        an("simetri", "Pan Oswald yukarıdan iki sıra çalının aynı boyda görünmediğini söyledi. Yerden bakınca tek bir dal bile dışarı taşmıyor.",
          ["İki sırayı aynı noktadan ölç", ["zihin", 4], "Yol hafifçe alçalıyormuş. Ölçüleri verince Pan Oswald makası kutusuna kaldırdı.", "n6 b2", "Ölçü ipini kısa tuttun. Ilona öteki ucuna bir ip daha ekledi.", "n-1 e-2"],
          ["Ilona’dan yukarıdaki fotoğrafı iste", null, "Öndeki ağacın gölgesi ikinci sırayı kesiyor. Bir saat sonra ikisi de aynı boydaydı.", "n3 a2"]),
        an("iz", "Çakıl yolda tekerlek izi kalmış. Bir çift, bebek arabasını nereden geçirelim diye sordu. Ilona dirseğiyle uzaktaki dönemeçi gösterdi.",
          ["Geniş yola kadar birlikte yürü", null, "“Yokuşu çıkmak kolaymış. Biz daha çok inerken zorlanıyoruz.” Dönüş yolunu da gösterdin.", "n3 i2 e-2"],
          ["Dönemece yön levhasını taşı", ["beden", 4], "Aynı soruyu soracak iki kişi daha levhayı görüp el salladı.", "n6 i3", "Ayakları yola taşıyor. Pan Oswald’la daha içeride yer aradınız.", "n-1 e-3"]),
        an("baski", "Ilona’nın elinde eski bir bahçe çizimi var. Bir ziyaretçi aynı açıdan bugünkü hâlini çizmek için taburesini nereye koyacağını soruyor.",
          ["Gölün çizgisine göre yerini bul", ["zihin", 5], "İki ağacın arası tam uydu. Dönüşte defterinde bugünkü bahçeyi gördün.", "n6 a3", "Suyun üstünde yansıyan dallar açıyı şaşırttı. Ilona eski planı getirdi.", "n-1 e-2"],
          ["İzin verilen seyir yerlerini göster", null, "Sarayın yan cephesini gören yeri seçti. İlk iş defterine tarihi yazdı.", "n3 i2"]),
        an("giris", "İçerideki salonlardan sessizce çıkan bir ziyaretçi bahçenin kapısında bekliyor. Biraz oturmak istiyor. Banklar sabahki yağmurdan ıslak.",
          ["Kuru bezle en yakın bankı sil", null, "Yavaşça oturdu. Çantasını da yanına koyacak kadar yer açtın.", "n3 m2"],
          ["Kapalı geçitten bir iskemle iste", ["karizma", 4], "Görevli iki tane getirdi. Kadının eşi de tam o sırada kapıdan çıktı.", "n6 i2", "İskemleler içeride kullanılıyor. Ilona sana temiz bir örtü getirdi.", "n1 e-2"]),
      ],
    },
    {
      id: "wil.sofra", way: "hizmet", name: "Kır Sofrası", at: "Kır Sofrası’nda", x: 46.5, y: 9.5, boss: "wil.wioletta", mate: "wil.maja",
      from: hm(9), to: hm(17), days: SIX, tired: 35, eats: true, open: 48,
      rungs: [{ title: "Mutfak yardımcısı", pay: 2670, weeks: 0 }, { title: "Aşçı", pay: 3440, weeks: 20, need: ["irade", 4] }, { title: "Mutfak şefi", pay: 4280, weeks: 48, need: ["zihin", 5] }],
      card: "Sabah ilk iş elmaları soy. Sarayın kapıları açılınca Maja bahçeye masa taşır, sen tatlıyı yetiştirirsin. Pazar günü mutfak dinlenir.",
      anlar: [
        an("kek", "Maja bir dilim elmalı kekle geri döndü. “Bu çok güzelmiş, birazını eve götürebilir miyim diyor.” Tabakta yalnız elmalar kalmış.",
          ["Tam olarak neyi beğendiğini sor", null, "“Kenarını. Annem de köşeyi bana saklardı.” Tepsinin kıyısından bir dilim ayırdın.", "n3 m2"],
          ["Dilimleri küçük kutulara paylaştır", ["irade", 4], "İki köşe art arda denk geldi. Kadın ikinci kutuyu göl kıyısında bekleyen ablasına ayırdı.", "n6 a2", "İlk dilim kutuya girerken dağıldı. Kırıntıları mutfağa götürdün.", "n-1 e-2"]),
        an("yol", "Dört bisikletli salatayı dışarıda yemek istiyor. Kapıdaki iki masanın biri rüzgâr alıyor, öteki bisikletlerin arkasında kaldı.",
          ["Arka bahçeye geçiş aç", ["beden", 4], "Kapı sonuna kadar açılınca masaya dördü de sığdı. Bisikletleri de görüyorlar.", "n6 i2", "Sandalyeleri taşıdın ama gidonlar hâlâ yolda. Maja sahiplerini çağırdı.", "n-1 e-3"],
          ["Masaya bir sürahi, peçeteye ağırlık koy", null, "Peçeteler uçmadı. Rüzgâr alan masaya bir de yoldan geçen arkadaşları oturdu.", "n3 e-1"]),
        an("dilim", "Pani Wioletta patatesli mantıların kenarlarına üçer çizgi atmış. Önündeki tabaktakilerde iki çizgi var. Tabağı bekleyen adam saate bakıyor.",
          ["Servisi durdurup içini teyit et", null, "İki çizgi lahanalıymış. Pani Wioletta doğru tabağı getirdi.", "n3 b2"],
          ["Maja’yla fişleri karşılaştır", ["zihin", 4], "Yan masanın lahanalısı. Maja aynı anda elinde üç çizgili tabakla döndü.", "n6 a3", "İki fişte de aynı ad yazılı. Pani Wioletta yenisini hazırlarken masaya haber verdin.", "n1 e-2"]),
        an("tum", "Üç kuşak aynı masada. En yaşlı kadın hesabı kimseye göstermeden almak istiyor. Ötekiler sırayla mutfağa gelmeye başladı.",
          ["Pani Wioletta’ya ilk isteği söyle", null, "“En başta o yer ayırttı.” Hesabı zarfa koydu. Bırakırken kadın sana göz kırptı.", "n3 b2"],
          ["Ötekilere bir sonraki öğünü öner", ["karizma", 5], "Gelecek cumartesiye de aynı masayı ayırdınız. Bu kez en genç adam işini sağlama aldı.", "n6 i3", "Öğleden sonra için yeniden sipariş verdiler. Maja bahçeye bir masa daha açtı.", "n1 e-3"]),
      ],
    },
    {
      id: "wil.zincir", way: "zanaat", name: "İki Pedal", at: "İki Pedal’da", x: 16.5, y: 9.5, boss: "wil.sergiusz", mate: "wil.minh",
      from: hm(9), to: hm(17), days: SIX, tired: 36, open: 42,
      rungs: [{ title: "Atölye yardımcısı", pay: 2730, weeks: 0 }, { title: "Bisiklet kalfası", pay: 3450, weeks: 20, need: ["beden", 4] }, { title: "Atölye ustası", pay: 4340, weeks: 54, need: ["zihin", 5] }],
      card: "Miasteczko Wilanów’da bir apartmanın bütün bisikletleri aynı gün bakıma gelebilir. Her birini kime vereceğini bil, son kontrolü ustaya bırak.",
      anlar: [
        an("kat", "Apartman görevlisi sekiz bisiklet bıraktı. Teslim listesinde yedi daire var. İki bisikletin de gidonunda on dört yazıyor.",
          ["Teslim notundaki ölçülere bak", ["zihin", 4], "On dörtlerden biri kadronun ölçüsüymüş. Kapı numarası seleye bağlanmış.", "n6 i2", "Kâğıt ıslak gidona yapışmış. Görevli listeyi yeniden getirdi.", "n-1 e-2"],
          ["Minh’le daireleri sırayla ara", null, "Bir evden iki bisiklet çıkmış. “Öbürü bizim mi hâlâ? Onu ağabeyim götürdü sanıyordum.”", "n3 a2"]),
        an("sifre", "Müşteri her turda aynı noktada zil sesine benzer bir tıkırtı duyuyor. Sergiusz bakımdan dönen bisikleti sürdü. Çıt yok.",
          ["Turu geçtiği sokaklarla birlikte yaz", ["sokak", 4], "Aynı köşede her gün bir tamirci kepenk açıyor. Tıkırtıyı orada durup siz de dinlediniz.", "n6 b2", "Adam kısayoldan gittiği için sokak adlarını hatırlamıyor. Bir kroki çizdi.", "n1 e-2"],
          ["Yanında neler taşıdığını sor", null, "Çantasından iki metal su kabı çıkardı. Birbirine değince minicik bir zil öttü.", "n3 m2"]),
        an("yer", "Bir müşteri deneme turunda. Telefonuna ondan tek satır mesaj geldi. “Burası hangi blok?” Minh planı masaya serdi.",
          ["Gördüğü giriş numarasını sor", null, "Her avluda bir tane A girişi varmış. Minh dükkânın konumunu gönderdi.", "n3 a2"],
          ["Telefonla park yolunu tarif et", ["karizma", 4], "Karşıdan elinde bisikletle biri çıktı. Telefonda kendi sesini iki kere duydun.", "n6 i2", "İki ayrı parktan bahsediyormuşsunuz. Minh telefonu devraldı.", "n-1 a-1"]),
        an("duzen", "Minh küçük parçaları ayırmış. Kapıda beş kişi aynı anda bisikletini soruyor. Sergiusz sonuncunun daha gelmediğini söyledi.",
          ["Fişleri sırayla askıya tak", ["irade", 4], "Sonuncunun bakım tarihi yarın. Adam en başa kendi fişini asmak için izin istedi.", "n6 b2", "Askıdaki kâğıtlar yere saçıldı. Minh sıra numaralarını okudu.", "n-1 e-3"],
          ["Teslimi bitenlerle bahçeye çık", null, "İki kişi kontrole, iki kişi yola çıktı. Sonuncunun bisikleti yarın gelecekmiş.", "n3 e-2"]),
      ],
    },
    {
      id: "wil.buket", way: "market", name: "Mor Zambak", at: "Mor Zambak’ta", x: 80.5, y: 9.5, boss: "wil.khoa", mate: "wil.ida",
      from: hm(8), to: hm(16), days: SIX, tired: 31, open: 40,
      rungs: [{ title: "Çiçekçi yardımcısı", pay: 2620, weeks: 0 }, { title: "Çiçekçi", pay: 3290, weeks: 18, need: ["karizma", 4] }, { title: "Dükkân sorumlusu", pay: 4150, weeks: 48, need: ["irade", 5] }],
      card: "İlk servis sitelere. Saksı asansöre sığmıyorsa Ida’yı ara. Khoa buketin nasıl durduğunu bir de masanın karşısından görmek ister.",
      anlar: [
        an("balkon", "Komşu iki daire balkonları için aynı çiçekten istiyor. Birinin balkonu dar, ötekinin güneşi az. İkisi de karar vermeyi sana bıraktı.",
          ["Ida’yla yerlerin fotoğrafını iste", null, "Balkonların arası camla bölünmüş. Ortadaki bölme kalkacakmış. Ida tek sıra saksı hazırladı.", "n3 a2"],
          ["Khoa’yla gölge sevenleri seç", ["zihin", 4], "Pencere önüne sığacak kadar küçük iki sıra buldun. Karşı komşu da aynısını istedi.", "n6 b2", "Saksıların çapı korkuluk payını aştı. Yerleri yeniden ölçtün.", "n-1 e-2"]),
        an("soz", "Bir kadın karta iyi ki geldin yazmanı istiyor. Yanında bekleyen adam, o bakmazken altına bir satır daha eklemeni rica etti.",
          ["Adama ayrı bir kart uzat", null, "İkisini aynı kurdeleye dizdiler. “İyi ki geldin.” Altında ikinci kart. “Hemen gitme.”", "n3 m2"],
          ["Ortaya katlanan bir kart hazırla", ["irade", 4], "Kadın açıp okuduğunda kalemi geri istedi. Kendi satırına bir de kalp ekledi.", "n6 i2", "Kat yeri ilk söze denk geldi. Ida çekmeceden yedek kart çıkardı.", "n-1 a-1"]),
        an("gol", "Bir müşteri göl kenarında gördüğü çiçeği arıyor. Telefondaki fotoğrafta tek bir taç yaprağı var. Gerisi kıpır kıpır su.",
          ["Önce rengini karşılaştır", ["zihin", 5], "Suyun üstünde pembe gördüğü yer şemsiyenin yansıması. Çiçeği beyazlar arasında buldunuz.", "n6 m2", "Ekran karardı. Khoa fotoğrafı gölgede incelemek için içeri geçti.", "n-1 e-2"],
          ["Ida’nın resimli kataloğunu aç", null, "Adam üçüncü sayfada durdu. “Bir de bunun yanında uzunca bir yaprak vardı.” Ida iki sayfa ileri gitti.", "n3 a2"]),
        an("defa", "Geniş bir eve ilk kez taşınan çift, tek bir çiçek seçemiyor. Khoa masaya bir vazo bıraktı. “Bunu önceki evden getirmişler.”",
          ["Vazonun boyuna göre bir demet bağla", ["beden", 4], "Çift demeti sırayla eline aldı. “Bir evin kokusu bu kadar mı aynı kalır?”", "n6 b2", "Demet vazoyu yana yatırdı. Üç dal eksilttin.", "n-1 e-2"],
          ["Eski evde ne yetişirdi diye sor", null, "“Fesleğen. Her yaz.” Küçük saksı en büyük odanın penceresine gidecek.", "n3 i2"]),
      ],
    },
  ],
  gunu: {
    ad: "Kraliyet Işık Bahçesi", ay: 12, gun: 9, from: hm(17), to: hm(21), x: 100.5, y: 18.5, r: 7, moral: 9,
    etiket: "Işıklı yoldan geç",
    anlat: "Taç biçimli ışıkların altında herkes durdu. Biraz ilerideki portakal ağaçları da sırayla yandı.",
    soz: "Eldiveninle karı silince bankta iki kişilik yer açıldı. Bir çift yanına oturdu. Biraz daha sildin.",
  },
};

export const semt: Semt = {
  ...yer, ...halk(HALK, yer.plan, yer.kapilar), kediler: KEDILER, evSahibi: EV_SAHIBI, yolda: YOLDA, soylenti: SOYLENTI, sohbet: SOHBET, hikayeler: HIKAYELER,
};
