// WILANÓW · Batıda yeni semt, doğuda eski saray. Aleja Rzeczypospolitej üzerindeki tramvay güncel, hayat 2017'de.
// Yön: Üst yolda kuzeyden güneye. Alt yolda kilise ve anıt mezardan saraya, oradan göl tarafına geçilir.
// Sıra: Nałęczowska > Sobieskiego > Oś Królewska > Świątynia Opatrzności Bożej > Miasteczko Wilanów
// Tanınan: Aleja Rzeczypospolitej, Miasteczko Wilanów, Świątynia Opatrzności Bożej, Kościół św. Anny, Mauzoleum Potockich, Pałac w Wilanowie, saray kapısı ve parterleri, Oranżeria, Pompownia, Jezioro Wilanowskie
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
import { YAPILAR } from "./wilanow.yapilar.ts";

const yer: Omit<Semt, "kisiler" | "kadinlar" | "bekar" | "own" | "bio" | "kediler"> = {
  on: "wil.",
  plan: {
    sea: false,
    ground: [
      [2, 9, 118, 13, "COBBLE"], [2, 20, 118, 24, "COBBLE"],
      [1,13,119,20,"ALLEY"], [1,24,119,27,"COBBLE"], [36,13,54,20,"GRASS"], [42,13,48,20,"PLAZA"], [86,13,99,20,"GRASS"], [1,25,119,27,"GRASS"], [20,25,92,26,"COBBLE"],
    ],
    buildings: [
      { id: "wil.miasteczko", name: "Geniş Balkon", x0: 1, y0: 3, x1: 12, y1: 9, floors: 5, res: [6, 9] },
      { id: "wil.cati", name: "Mor Çatı", x0: 12, y0: 3, x1: 17, y1: 9, floors: 4, res: [14, 9] },
      { id: "wil.lokanta", name: "Kır Sofrası", x0: 17, y0: 3, x1: 23, y1: 9, floors: 3, res: [18, 9], venue: true, door: { out: [20, 9], in: [20, 8] } },
      { id: "wil.avlu", name: "Asma Avlusu", x0: 23, y0: 3, x1: 29, y1: 9, floors: 4, res: [24, 9], venue: true, door: { out: [26, 9], in: [26, 8] } },
      { id: "wil.bisiklet", name: "İki Pedal", x0: 29, y0: 3, x1: 35, y1: 9, floors: 3, res: [30, 9], venue: true, door: { out: [32, 9], in: [32, 8] } },
      { id: "wil.blok", name: "İnci Blok", x0: 35, y0: 3, x1: 44, y1: 9, floors: 5, res: [39, 9] },
      { id: "wil.karakol", name: "Wilanów Polis Merkezi", x0: 44, y0: 3, x1: 50, y1: 9, floors: 3, res: [47, 9] },
      { id: "wil.swiatynia", name: "Świątynia Opatrzności Bożej", x0: 50, y0: 3, x1: 63, y1: 9, floors: 6, res: [56, 9] },
      { id: "wil.bakkal", name: "Taze Dal", x0: 63, y0: 3, x1: 70, y1: 9, floors: 3, res: [64, 9], venue: true, door: { out: [66, 9], in: [66, 8] } },
      { id: "wil.spor", name: "Düz Çizgi", x0: 70, y0: 3, x1: 77, y1: 9, floors: 3, res: [71, 9], venue: true, door: { out: [73, 9], in: [73, 8] } },
      { id: "wil.cicek", name: "Mor Zambak", x0: 77, y0: 3, x1: 83, y1: 9, floors: 2, res: [78, 9], venue: true, door: { out: [80, 9], in: [80, 8] } },
      { id: "wil.pencere", name: "Cam Çıkma", x0: 83, y0: 3, x1: 89, y1: 9, floors: 4, res: [86, 9] },
      { id: "wil.eczane", name: "Gül", x0: 89, y0: 3, x1: 95, y1: 9, floors: 3, res: [92, 9] },
      { id: "wil.kitap", name: "Kurşun Kalem", x0: 95, y0: 3, x1: 101, y1: 9, floors: 2, res: [96, 9], venue: true, door: { out: [98, 9], in: [98, 8] } },
      { id: "wil.bahce", name: "İki Bahçe", x0: 101, y0: 3, x1: 107, y1: 9, floors: 3, res: [104, 9] },
      { id: "wil.terzi", name: "Biye", x0: 107, y0: 3, x1: 113, y1: 9, floors: 3, res: [110, 9] },
      { id: "wil.asansor", name: "Yıldız Blok", x0: 113, y0: 3, x1: 119, y1: 9, floors: 5, res: [116, 9] },
      { id: "wil.ev", name: "Eski Ev", x0: 1, y0: 14, x1: 7, y1: 20, floors: 3, res: [2, 20], venue: true, door: { out: [4, 20], in: [4, 19] } },
      { id: "wil.sedef", name: "Sedef Ev", x0: 7, y0: 14, x1: 13, y1: 20, floors: 3, res: [10, 20] },
      { id: "wil.anna", name: "Kościół św. Anny", x0: 13, y0: 14, x1: 22, y1: 20, floors: 4, res: [17, 20] },
      { id: "wil.potocki", name: "Mauzoleum Potockich", x0: 22, y0: 14, x1: 30, y1: 20, floors: 3, res: [26, 20] },
      { id: "wil.mulk", name: "Yağmur Payı", x0: 30, y0: 14, x1: 36, y1: 20, floors: 2, res: [33, 20] },
      { id: "wil.saray", name: "Pałac w Wilanowie", x0: 54, y0: 14, x1: 68, y1: 20, floors: 4, res: [61, 20] },
      { id: "wil.oranzeria", name: "Oranżeria", x0: 68, y0: 14, x1: 79, y1: 20, floors: 3, res: [73, 20] },
      { id: "wil.pompa", name: "Pompownia", x0: 79, y0: 14, x1: 86, y1: 20, floors: 3, res: [82, 20] },
      { id: "wil.sube", name: "Söğüt İş Hanı", x0: 99, y0: 14, x1: 106, y1: 20, floors: 4, res: [100, 20], venue: true, door: { out: [102, 20], in: [102, 19] } },
      { id: "wil.kahve", name: "Göl Molası", x0: 106, y0: 14, x1: 112, y1: 20, floors: 2, res: [107, 20], venue: true, door: { out: [109, 20], in: [109, 19] } },
      { id: "wil.berber", name: "Gümüş Makas", x0: 112, y0: 14, x1: 119, y1: 20, floors: 3, res: [115, 20] },
    ],
    odalar: [
      lokanta(17, 3),
      daire("wil.avlu", 23, 3),
      dukkan("bisiklet", 29, 3, 6, "bisiklet"),
      bakkal(63, 3),
      dukkan("spor", 70, 3, 7, "giysi"),
      dukkan("cicek", 77, 3, 6, "cicek"),
      dukkan("kitap", 95, 3, 6, "kagit"),
      daire("wil.ev", 1, 14),
      dukkan("sube", 99, 14, 7, "kutu"),
      cayOcagi(106, 14),
    ],
    props: [
      ["pump", 118, 19], ["tree", 3, 13, 0], ["tree", 12, 13, 1], ["tree", 17, 13, 2],
      ["tree", 23, 13, 3], ["tree", 33, 13, 0], ["tree", 46, 13, 1], ["tree", 53, 13, 2],
      ["tree", 62, 13, 3], ["tree", 69, 13, 0], ["tree", 77, 13, 1], ["tree", 85, 13, 2],
      ["tree", 94, 13, 3], ["tree", 100, 13, 0], ["tree", 108, 13, 1], ["tree", 114, 13, 2],
      ["tree", 36, 15, 3], ["tree", 37, 19, 0], ["tree", 48, 19, 1], ["tree", 53, 15, 2],
      ["tree", 86, 14, 3], ["tree", 98, 16, 0], ["tree", 97, 19, 1], ["tree", 2, 24, 2],
      ["tree", 13, 24, 3], ["tree", 21, 24, 0], ["tree", 32, 24, 1], ["tree", 42, 24, 2],
      ["tree", 59, 24, 3], ["tree", 68, 24, 0], ["tree", 79, 24, 1], ["tree", 88, 24, 2],
      ["tree", 95, 24, 3], ["tree", 112, 24, 0], ["bikes", 30, 24], ["bikes", 95, 24],
      ["crate", 36, 19, 0], ["crate", 43, 24, 1],
    ],
    benches: [["b0", 7, 24, "y"], ["b1", 18, 24, "y"], ["b2", 27, 24, "y"], ["b3", 40, 19, "y"],
      ["b4", 52, 19, "y"], ["b5", 63, 24, "y"], ["b6", 73, 24, "y"], ["b7", 82, 24, "y"],
      ["b8", 90, 24, "y"], ["b9", 103, 24, "y"], ["b10", 116, 24, "y"]],
    tables: [["sofra0", "teaOut", "ttable", 27, 24, "x"], ["sofra1", "teaOut", "ttable", 106, 24, "x"]],
    spots: [
      ["w.elma", "work", 39.5, 18.5, 0, 1], ["w.kestane", "work", 51.5, 18.5, 0, 1], ["meet0", "meet", 6.5, 12.5, 1, 0],
      ["meet1", "meet", 14.5, 22.5, -1, 0], ["meet2", "meet", 24.5, 12.5, 1, 0], ["meet3", "meet", 35.5, 21.5, -1, 0],
      ["meet4", "meet", 38.5, 14.5, 1, 0], ["meet5", "meet", 47.5, 19.5, -1, 0], ["meet6", "meet", 55.5, 12.5, 1, 0],
      ["meet7", "meet", 64.5, 22.5, -1, 0], ["meet8", "meet", 75.5, 12.5, 1, 0], ["meet9", "meet", 84.5, 21.5, -1, 0],
      ["meet10", "meet", 95.5, 19.5, 1, 0], ["meet11", "meet", 111.5, 22.5, -1, 0], ["feed", "feed", 87.5, 19.5, 0, 1],
    ],
    solid: [[48, 24, 51, 25], [43, 15, 48, 16], [37, 15, 42, 18], [48, 15, 53, 18],
      [87, 14, 98, 19]],
    lamps: [[5, 12.85], [13, 12.85], [25, 12.85], [36, 12.85], [49, 12.85], [59, 12.85],
      [72, 12.85], [83, 12.85], [92, 12.85], [106, 12.85], [117, 12.85], [4, 23.95],
      [14, 23.95], [23, 23.95], [35, 23.95], [41, 23.95], [55, 23.95], [65, 23.95],
      [78, 23.95], [89, 23.95], [100, 23.95], [114, 23.95]],
    services: [
      { id: "karakol", label: "Wilanów Polis Merkezi · İçeri gir", x: 47, y: 9.5 },
      { id: "sube", label: "Şube · Söğüt İş Hanı", x: 103.5, y: 17.5 },
      { id: "benzin", label: "Pompaya yanaş · Çıkış", x: 117.5, y: 20.5 },
      { id: "ibadet", label: "Kościół św. Anny · İbadet et", x: 17.5, y: 20.5 },
      { id: "berber", label: "Gümüş Makas · Tıraş ol", x: 115.5, y: 20.5 },
      { id: "eczane", label: "Gül · İlaç al", x: 92.5, y: 9.5 },
      { id: "terzi", label: "Biye · Ölçü ver", x: 110.5, y: 9.5 },
      { id: "atm", label: "Bankamatik · Söğüt İş Hanı", x: 100.5, y: 20.5 },
      { id: "atm", label: "Bankamatik · Taze Dal", x: 64.5, y: 9.5 },
    ],
    homes: ["wil.avlu", "wil.avlu", "wil.ev", "wil.ev", "wil.ev"],
    bins: [[6, 13], [30, 13], [53, 19], [72, 13], [96, 24], [105, 13]],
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
    naps: [[37.5, 14.5], [46.5, 18.5], [49.5, 14.5], [89.5, 19.5],
      [98.5, 18.5]],
    hours: {
      cay: [420, 1380], bakkal: [420, 1320], lokanta: [540, 1020],
      "wil.lokanta": [540, 1020], "wil.bisiklet": [540, 1020], "wil.bakkal": [420, 1320],
      "wil.spor": [420, 1320], "wil.cicek": [480, 960], "wil.kitap": [540, 1140],
      "wil.sube": [480, 1200], "wil.kahve": [420, 1380],
    },
    boxes: [
      { id: "wil.atm", ad: "Bankamatiğin", x: 100.5, y: 20, yon: 0, r: 3.4, kimin: "" },
      { id: "wil.durak", ad: "Durak kamerasının", x: 49.4, y: 23.75, yon: 2, r: 3.8, kimin: "" },
    ],
    names: [[1, 9, 20, 13, "Sobieskiego"], [20, 9, 43, 13, "Oś Królewska"], [43, 9, 86, 13, "Aleja Rzeczypospolitej"],
      [86, 9, 119, 13, "Branickiego"], [1, 20, 36, 26, "Wiertnicza"], [36, 13, 54, 20, "Ogród Wilanowski"],
      [36, 20, 79, 26, "Stanisława Kostki Potockiego"], [86, 13, 99, 20, "Jezioro Wilanowskie"], [79, 20, 119, 26, "Vogla"],
      [0, 0, 120, 36, "Wilanów"]],
    park: { arabalar: [[27, 23.2, 0],[33, 23.1, 0],[62, 23.25, 0],[82, 23.2, 0]], motorlar: [[19, 23.55, 0],[76, 23.4, 0]] },
    trafik: [[6, 9, 22, 1],[92, 10, 22, 1]],
    hat: { yeni: true, duraklar: [[6.5, "Sobieskiego"], [36.5, "Oś Królewska"], [59.5, "Świątynia Opatrzności Bożej"], [102.5, "Miasteczko Wilanów"]], soz: "Yan yana üç bebek arabası. Kapı açılınca üçü de aynı anda geri manevra yaptı." },
    look: {
      houses: {
        "wil.miasteczko": { wall: "#f3daa2", trim: "#fff2d5", roof: "tile", top: "#ae8057", anit: "miasteczko" },
        "wil.cati": { wall: "#dcbf9e", trim: "#fff2d5", roof: "flat", top: "#78627a", balcony: true, shutter: "#78627a" },
        "wil.lokanta": { wall: "#dedacb", trim: "#fff2d5", roof: "flat", top: "#695155", sign: ["OBIAD", "#4e594f", "#ffebb7"], goods: "food" },
        "wil.avlu": { wall: "#e8e6db", trim: "#fff2d5", roof: "flat", top: "#876858", balcony: true, shutter: "#876858" },
        "wil.bisiklet": { wall: "#d9c7ac", trim: "#fff2d5", roof: "tile", top: "#996451", sign: ["ROWERY", "#345756", "#ffffdc"], goods: "plain" },
        "wil.blok": { wall: "#c4b8a9", trim: "#fff2d5", roof: "flat", top: "#756967", anit: "blok" },
        "wil.karakol": { wall: "#f3daa2", trim: "#fff2d5", roof: "tile", top: "#ae8057", sign: ["POLICJA", "#34655c", "#ffedcf"], goods: "plain" },
        "wil.swiatynia": { wall: "#dcbf9e", trim: "#fff2d5", roof: "flat", top: "#78627a", anit: "swiatynia" },
        "wil.bakkal": { wall: "#dedacb", trim: "#fff2d5", roof: "flat", top: "#695155", sign: ["ZIELONY", "#4e594f", "#ffebb7"], goods: "food" },
        "wil.spor": { wall: "#e8e6db", trim: "#fff2d5", roof: "flat", top: "#876858", sign: ["SPORT", "#6c3545", "#fff5d9"], goods: "plain", awning: ["#6c3545", "#fff1d0"] },
        "wil.cicek": { wall: "#d9c7ac", trim: "#fff2d5", roof: "tile", top: "#996451", sign: ["KWIATY", "#345756", "#ffffdc"], goods: "plain" },
        "wil.pencere": { wall: "#c4b8a9", trim: "#fff2d5", roof: "flat", top: "#756967", balcony: true, shutter: "#756967" },
        "wil.eczane": { wall: "#f3daa2", trim: "#fff2d5", roof: "tile", top: "#ae8057", sign: ["APTEKA", "#34655c", "#ffedcf"], goods: "drug", awning: ["#34655c", "#fff1d0"] },
        "wil.kitap": { wall: "#dcbf9e", trim: "#fff2d5", roof: "tile", top: "#78627a", sign: ["OŁÓWEK", "#624048", "#fff0c8"], goods: "plain" },
        "wil.bahce": { wall: "#dedacb", trim: "#fff2d5", roof: "flat", top: "#695155", balcony: true, shutter: "#695155" },
        "wil.terzi": { wall: "#e8e6db", trim: "#fff2d5", roof: "tile", top: "#876858", sign: ["LAMÓWKA", "#6c3545", "#fff5d9"], goods: "cloth", awning: ["#6c3545", "#fff1d0"] },
        "wil.asansor": { wall: "#d9c7ac", trim: "#fff2d5", roof: "flat", top: "#996451", balcony: true, shutter: "#996451" },
        "wil.ev": { wall: "#c4b8a9", trim: "#fff2d5", roof: "flat", top: "#756967", balcony: true, shutter: "#756967" },
        "wil.sedef": { wall: "#f3daa2", trim: "#fff2d5", roof: "tile", top: "#ae8057", balcony: true, shutter: "#ae8057" },
        "wil.anna": { wall: "#dcbf9e", trim: "#fff2d5", roof: "tile", top: "#78627a", anit: "anna" },
        "wil.potocki": { wall: "#dedacb", trim: "#fff2d5", roof: "flat", top: "#695155", anit: "potocki" },
        "wil.mulk": { wall: "#e8e6db", trim: "#fff2d5", roof: "tile", top: "#876858", anit: "mulk" },
        "wil.saray": { wall: "#d9c7ac", trim: "#fff2d5", roof: "tile", top: "#996451", anit: "saray" },
        "wil.oranzeria": { wall: "#c4b8a9", trim: "#fff2d5", roof: "flat", top: "#756967", anit: "oranzeria" },
        "wil.pompa": { wall: "#f3daa2", trim: "#fff2d5", roof: "tile", top: "#ae8057", anit: "pompa" },
        "wil.sube": { wall: "#dcbf9e", trim: "#fff2d5", roof: "tile", top: "#78627a", sign: ["BIURO", "#624048", "#fff0c8"], goods: "plain" },
        "wil.kahve": { wall: "#dedacb", trim: "#fff2d5", roof: "flat", top: "#695155", sign: ["KAWA", "#4e594f", "#ffebb7"], goods: "tea" },
        "wil.berber": { wall: "#e8e6db", trim: "#fff2d5", roof: "tile", top: "#876858", sign: ["FRYZJER", "#6c3545", "#fff5d9"], goods: "hair", awning: ["#6c3545", "#fff1d0"] },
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
        ...YAPILAR,
        sundurma: {
          w: 66, h: 42, ox: 0, oy: -42, sh: [33, 39, 32, 3],
          ciz: [
            ["blok", 5, 9, 54, 26, "#b32035"], ["r", 7, 11, 32, 18, "#76aeba"], ["r", 8, 12, 30, 16, "#528297"],
            ["l", 9, 20, 15, 13, "#a3d5d1"], ["l", 11, 22, 19, 13, "#a3d5d1"], ["r", 23, 11, 2, 20, "#b32035"],
            ["blok", 41, 12, 15, 20, "#fae4b6"], ["r", 45, 16, 2, 13, "#ad2234"], ["r", 44, 18, 8, 1, "#3d5171"], ["r", 44, 23, 7, 1, "#3d5171"],
            ["r", 5, 25, 2, 15, "#172a41"], ["r", 57, 26, 2, 14, "#172a41"], ["blok", 10, 31, 25, 5, "#c57a48"],
            ["blok", 2, 2, 62, 10, "#ad2234"], ["harf", 9, 3, "WILANOW", "#fffeca"],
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
      mozaik: [45, 16, 2.65, "yildiz"],
      levhalar: [["ULICA", "SOBIESKIEGO"], ["KOŚCIÓŁ", "ŚW. ANNY"], ["ULICA", "WIERTNICZA"], ["OŚ", "KRÓLEWSKA"],
      ["BRAMA", "GŁÓWNA"], ["ALEJA", "WILANOWSKA"], ["KOSTKI", "POTOCKIEGO"], ["ULICA", "PRZYCZÓŁKOWA"],
      ["ULICA", "VOGLA"], ["JEZIORO", "WILANOWSKIE"], ["ULICA", "BRANICKIEGO"], ["MIASTECZKO", "WILANÓW"]],
      yazilar: { bufe: "PRASA" },
      decor: [
        { k: "sundurma", x: 47.85, y: 25 }, { k: "brama", x: 43, y: 16.4 }, { k: "parter", x: 37, y: 17.6 },
        { k: "parter", x: 48, y: 17.6 }, { k: "gol", x: 86.5, y: 18.5 }, { k: "flowers", x: 64, y: 24, a: 1 },
        { k: "flowers", x: 24, y: 25, a: 0 }, { k: "flowers", x: 81, y: 25, a: 0 }, { k: "wozek", x: 20.5, y: 13 },
        { k: "wozek", x: 71, y: 24 }, { k: "wozek", x: 108.5, y: 24 }, { k: "kosz", x: 37.5, y: 19 },
        { k: "kosz", x: 52, y: 19 }, { k: "levha", x: 6, y: 25, a: 0 }, { k: "levha", x: 17, y: 25, a: 1 },
        { k: "levha", x: 26, y: 25, a: 2 }, { k: "levha", x: 37, y: 25, a: 3 }, { k: "levha", x: 45, y: 25, a: 4 },
        { k: "levha", x: 56, y: 25, a: 5 }, { k: "levha", x: 66, y: 25, a: 6 }, { k: "levha", x: 75, y: 25, a: 7 },
        { k: "levha", x: 85, y: 25, a: 8 }, { k: "levha", x: 92, y: 25, a: 9 }, { k: "levha", x: 104, y: 25, a: 10 },
        { k: "levha", x: 116, y: 25, a: 11 }, { k: "pot", x: 12.2, y: 9.65, a: 0 }, { k: "notice", x: 17.2, y: 9.65, a: 1 },
        { k: "board", x: 23.2, y: 9.65, a: 0 }, { k: "pot", x: 29.2, y: 9.65, a: 1 }, { k: "notice", x: 63.2, y: 9.65, a: 0 },
        { k: "board", x: 70.2, y: 9.65, a: 1 }, { k: "pot", x: 77.2, y: 9.65, a: 0 }, { k: "notice", x: 83.2, y: 9.65, a: 1 },
        { k: "board", x: 89.2, y: 9.65, a: 0 }, { k: "pot", x: 95.2, y: 9.65, a: 1 }, { k: "notice", x: 101.2, y: 9.65, a: 0 },
        { k: "board", x: 107.2, y: 9.65, a: 1 }, { k: "pot", x: 113.2, y: 9.65, a: 0 }, { k: "notice", x: 7.2, y: 20.65, a: 1 },
        { k: "board", x: 106.2, y: 20.65, a: 0 }, { k: "pot", x: 112.2, y: 20.65, a: 1 },
      ],
      flags: [[8, 25.5, 5, "isik"],[58, 25.5, 6, "isik"],[97, 25.5, 5, "fener"]],
      birds: [87.5, 19.5],
      short: {
        "wil.miasteczko": "Balkon", "wil.cati": "Çatı", "wil.lokanta": "Mutfak", "wil.avlu": "Asma", "wil.bisiklet": "Bisiklet",
        "wil.blok": "İnci", "wil.karakol": "Polis", "wil.swiatynia": "Tapınak", "wil.bakkal": "Bakkal", "wil.spor": "Spor",
        "wil.cicek": "Çiçek", "wil.pencere": "Çıkma", "wil.eczane": "Eczane", "wil.kitap": "Kitap", "wil.bahce": "Bahçe",
        "wil.terzi": "Terzi", "wil.asansor": "Yıldız", "wil.ev": "Eski", "wil.sedef": "Sedef", "wil.anna": "Azize Anna",
        "wil.potocki": "Anıt mezar", "wil.mulk": "Şemsiyeci", "wil.saray": "Saray", "wil.oranzeria": "Limonluk", "wil.pompa": "Pompa Evi",
        "wil.sube": "Şube", "wil.kahve": "Kahve", "wil.berber": "Berber",
      },
      labels: [[5, 11, "Miasteczko"], [39, 11, "Oś Królewska"], [45, 18, "Bahçe"], [61, 22, "Pałac"],
      [91, 18, "Jezioro"]],
    },
  },
  mekanlar: MEKANLAR, mulk: MULK,
  kapilar: [
    { tur: "durak", ad: "Wilanów · Przyczółkowa", x: 51.5, y: 23.5 },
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
    yer: "Garaj rampası", tayfa: "Geç Çıkanlar", reis: "Uzun Palto", renk: "#99604b", at: [104.5, 12.5], kuvvet: 3,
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
      id: "wil.bahcivan", way: "kamu", name: "Pałac w Wilanowie", at: "Wilanów Sarayı’nda", x: 61.5, y: 20.5, boss: "wil.oswald", mate: "wil.ilona",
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
      id: "wil.sofra", way: "hizmet", name: "Kır Sofrası", at: "Kır Sofrası’nda", x: 20.5, y: 9.5, boss: "wil.wioletta", mate: "wil.maja",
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
      id: "wil.zincir", way: "zanaat", name: "İki Pedal", at: "İki Pedal’da", x: 32.5, y: 9.5, boss: "wil.sergiusz", mate: "wil.minh",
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
    ad: "Kraliyet Işık Bahçesi", ay: 12, gun: 9, from: hm(17), to: hm(21), x: 45, y: 18, r: 7, moral: 9,
    etiket: "Işıklı yoldan geç",
    anlat: "Taç biçimli ışıkların altında herkes durdu. Biraz ilerideki portakal ağaçları da sırayla yandı.",
    soz: "Eldiveninle karı silince bankta iki kişilik yer açıldı. Bir çift yanına oturdu. Biraz daha sildin.",
  },
};

export const semt: Semt = {
  ...yer, ...halk(HALK, yer.plan, yer.kapilar), kediler: KEDILER, evSahibi: EV_SAHIBI, yolda: YOLDA, soylenti: SOYLENTI, sohbet: SOHBET, hikayeler: HIKAYELER,
};
