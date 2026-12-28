// ŻOLIBORZ · Mickiewicza'nın iki yanındaki bahçeler.
// Yön: Solda güneydeki Cytadela, sağda kuzeydeki Marymont. Aşağıdaki yeşil açıklıklar doğuda kalan parklara açılır.
// Sıra: Brama Żoliborska > Żoliborz Oficerski > Plac Inwalidów > Park Żeromskiego > Plac Wilsona > Marymont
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
import { YAPILAR } from "./zoliborz.yapilar.ts";

const yer: Omit<Semt, "kisiler" | "kadinlar" | "bekar" | "own" | "bio" | "kediler"> = {
  on: "zol.",
  plan: {
    sea: false,
    ground: [
      [2, 9, 118, 13, "COBBLE"], [2, 20, 118, 24, "COBBLE"],
      [1,13,119,20,"ALLEY"], [1,24,119,27,"COBBLE"], [32,13,49,20,"GRASS"], [38,13,43,20,"COBBLE"], [54,13,67,14,"PLAZA"], [97,13,112,20,"GRASS"], [97,19,112,20,"COBBLE"], [1,25,119,27,"GRASS"],
    ],
    buildings: [
      { id: "zol.brama", name: "Brama Żoliborska", x0: 1, y0: 3, x1: 12, y1: 9, floors: 3, res: [6, 9] },
      { id: "zol.villa", name: "Çamlı Villa", x0: 12, y0: 3, x1: 20, y1: 9, floors: 3, res: [16, 9] },
      { id: "zol.avlu", name: "Armut Avlusu", x0: 20, y0: 3, x1: 26, y1: 9, floors: 3, res: [21, 9], venue: true, door: { out: [23, 9], in: [23, 8] } },
      { id: "zol.kitap", name: "Parantez", x0: 26, y0: 3, x1: 32, y1: 9, floors: 3, res: [27, 9], venue: true, door: { out: [29, 9], in: [29, 8] } },
      { id: "zol.terzi", name: "Kolluk", x0: 32, y0: 3, x1: 37, y1: 9, floors: 3, res: [34, 9] },
      { id: "zol.slonce", name: "Güneş Evleri", x0: 37, y0: 3, x1: 47, y1: 9, floors: 3, res: [42, 9] },
      { id: "zol.kino", name: "Mahalle Sineması", x0: 47, y0: 3, x1: 57, y1: 9, floors: 5, res: [52, 9] },
      { id: "zol.plac", name: "Plac Wilsona", x0: 57, y0: 3, x1: 66, y1: 9, floors: 5, res: [61, 9] },
      { id: "zol.karakol", name: "Żoliborz Polis Merkezi", x0: 66, y0: 3, x1: 72, y1: 9, floors: 3, res: [69, 9] },
      { id: "zol.kahve", name: "Arka Bahçe", x0: 72, y0: 3, x1: 78, y1: 9, floors: 2, res: [73, 9], venue: true, door: { out: [75, 9], in: [75, 8] } },
      { id: "zol.kilise", name: "Kościół św. Stanisława Kostki", x0: 78, y0: 3, x1: 88, y1: 9, floors: 5, res: [83, 9] },
      { id: "zol.spor", name: "Çim Kort", x0: 88, y0: 3, x1: 94, y1: 9, floors: 3, res: [89, 9], venue: true, door: { out: [91, 9], in: [91, 8] } },
      { id: "zol.bakkal", name: "Yeşil Torba", x0: 94, y0: 3, x1: 100, y1: 9, floors: 4, res: [95, 9], venue: true, door: { out: [97, 9], in: [97, 8] } },
      { id: "zol.wsm", name: "Beyaz Blok", x0: 100, y0: 3, x1: 109, y1: 9, floors: 4, res: [104, 9] },
      { id: "zol.cati", name: "Çatı Penceresi", x0: 109, y0: 3, x1: 114, y1: 9, floors: 4, res: [111, 9] },
      { id: "zol.eczane", name: "Papatya", x0: 114, y0: 3, x1: 119, y1: 9, floors: 3, res: [116, 9] },
      { id: "zol.turuncu", name: "Portakal Ev", x0: 1, y0: 14, x1: 8, y1: 20, floors: 3, res: [4, 20] },
      { id: "zol.blok", name: "Çifte Blok", x0: 8, y0: 14, x1: 14, y1: 20, floors: 4, res: [9, 20], venue: true, door: { out: [11, 20], in: [11, 19] } },
      { id: "zol.arka", name: "Servi Köşkü", x0: 14, y0: 14, x1: 20, y1: 20, floors: 3, res: [17, 20] },
      { id: "zol.ev", name: "Bahçeli Ev", x0: 20, y0: 14, x1: 26, y1: 20, floors: 3, res: [23, 20] },
      { id: "zol.mulk", name: "Sırt Yazısı", x0: 26, y0: 14, x1: 32, y1: 20, floors: 2, res: [29, 20] },
      { id: "zol.fort", name: "Fort Sokolnickiego", x0: 49, y0: 14, x1: 60, y1: 20, floors: 3, res: [54, 20] },
      { id: "zol.lokanta", name: "Uzun Pazar", x0: 60, y0: 14, x1: 67, y1: 20, floors: 2, res: [61, 20], venue: true, door: { out: [63, 20], in: [63, 19] } },
      { id: "zol.yeni", name: "Çatı Katı", x0: 67, y0: 14, x1: 72, y1: 20, floors: 3, res: [69, 20] },
      { id: "zol.sube", name: "Çınarlı Han", x0: 72, y0: 14, x1: 78, y1: 20, floors: 4, res: [73, 20], venue: true, door: { out: [75, 20], in: [75, 19] } },
      { id: "zol.saglik", name: "Meydan Sağlık Evi", x0: 78, y0: 14, x1: 84, y1: 20, floors: 3, res: [81, 20] },
      { id: "zol.bisiklet", name: "Tek Vites", x0: 84, y0: 14, x1: 91, y1: 20, floors: 2, res: [85, 20], venue: true, door: { out: [87, 20], in: [87, 19] } },
      { id: "zol.cicek", name: "Papatya Çiçek", x0: 91, y0: 14, x1: 97, y1: 20, floors: 2, res: [94, 20] },
      { id: "zol.berber", name: "Çifte Ayna", x0: 112, y0: 14, x1: 119, y1: 20, floors: 3, res: [115, 20] },
    ],
    odalar: [
      daire("zol.avlu", 20, 3),
      dukkan("kitap", 26, 3, 6, "books"),
      cayOcagi(72, 3),
      dukkan("spor", 88, 3, 6, "giysi"),
      bakkal(94, 3),
      daire("zol.blok", 8, 14),
      lokanta(60, 14),
      dukkan("sube", 72, 14, 6, "kutu"),
      dukkan("bisiklet", 84, 14, 7, "bisiklet"),
    ],
    props: [
      ["pump", 118, 19], ["tree", 4, 13, 3], ["tree", 10, 13, 0], ["tree", 15, 13, 1],
      ["tree", 24, 13, 2], ["tree", 32, 13, 3], ["tree", 39, 13, 0], ["tree", 47, 13, 1],
      ["tree", 57, 13, 2], ["tree", 65, 13, 3], ["tree", 73, 13, 0], ["tree", 78, 13, 1],
      ["tree", 86, 13, 2], ["tree", 94, 13, 3], ["tree", 102, 13, 0], ["tree", 110, 13, 1],
      ["tree", 117, 13, 2], ["tree", 33, 15, 3], ["tree", 36, 19, 0], ["tree", 38, 14, 1],
      ["tree", 44, 19, 2], ["tree", 48, 18, 3], ["tree", 97, 15, 0], ["tree", 98, 17, 1],
      ["tree", 110, 14, 2], ["tree", 111, 18, 3], ["tree", 7, 24, 0], ["tree", 20, 24, 1],
      ["tree", 26, 24, 2], ["tree", 46, 24, 3], ["tree", 53, 24, 0], ["tree", 71, 24, 1],
      ["tree", 87, 24, 2], ["tree", 93, 24, 3], ["tree", 98, 24, 0], ["tree", 111, 24, 1],
      ["bikes", 90, 24], ["bikes", 45, 24], ["crate", 35, 19, 0],
    ],
    benches: [["b0", 5, 24, "y"], ["b1", 17, 24, "y"], ["b2", 33, 18, "y"], ["b3", 38, 19, "y"],
      ["b4", 46, 14, "y"], ["b5", 52, 24, "y"], ["b6", 69, 24, "y"], ["b7", 84, 24, "y"],
      ["b8", 98, 19, "y"], ["b9", 110, 19, "y"], ["b10", 115, 24, "y"]],
    tables: [["sofra0", "teaOut", "ttable", 43, 15, "x"], ["sofra1", "teaOut", "ttable", 74, 13, "x"],
      ["sofra2", "teaOut", "ttable", 75, 24, "x"]],
    spots: [
      ["w.bal", "work", 34.5, 17.5, 0, 1], ["w.cicek", "work", 47.5, 16.5, 0, 1], ["w.busk", "work", 42.5, 17.5, 0, 1],
      ["meet0", "meet", 4, 12.5, 1, 0], ["meet1", "meet", 15, 22, -1, 0], ["meet2", "meet", 31.5, 12.5, 1, 0],
      ["meet3", "meet", 39.5, 14.5, -1, 0], ["meet4", "meet", 46, 19.5, 1, 0], ["meet5", "meet", 60.5, 12.5, -1, 0],
      ["meet6", "meet", 69, 23.5, 1, 0], ["meet7", "meet", 76.5, 12.5, -1, 0], ["meet8", "meet", 94.5, 21.5, 1, 0],
      ["meet9", "meet", 98, 17.5, -1, 0], ["meet10", "meet", 110, 16.5, 1, 0], ["feed", "feed", 45.5, 17.5, 0, 1],
      ["aud15", "aud", 41.5, 18.5, 1, 0], ["aud16", "aud", 43.5, 18.5, -1, 0], ["aud17", "aud", 42.5, 19.5, 0, -1],
    ],
    solid: [[55, 24, 58, 25], [62, 24, 65, 25], [37, 16, 39, 18], [99, 14, 109, 19],
      [33, 16, 35, 17]],
    lamps: [[2, 12.85], [11, 12.85], [21, 12.85], [30, 12.85], [43, 12.85], [55, 12.85],
      [63, 12.85], [75, 12.85], [90, 12.85], [100, 12.85], [113, 12.85], [4, 23.95],
      [13, 23.95], [24, 23.95], [33, 23.95], [42, 23.95], [50, 23.95], [68, 23.95],
      [79, 23.95], [89, 23.95], [101, 23.95], [114, 23.95]],
    services: [
      { id: "karakol", label: "Żoliborz Polis Merkezi · İçeri gir", x: 69, y: 9.5 },
      { id: "sube", label: "Şube · Çınarlı Han", x: 76.5, y: 17.5 },
      { id: "benzin", label: "Pompaya yanaş · Çıkış", x: 117.5, y: 20.5 },
      { id: "ibadet", label: "Kościół św. Stanisława Kostki · İbadet et", x: 83.5, y: 9.5 },
      { id: "berber", label: "Çifte Ayna · Tıraş ol", x: 115.5, y: 20.5 },
      { id: "eczane", label: "Papatya · İlaç al", x: 116.5, y: 9.5 },
      { id: "terzi", label: "Kolluk · Ölçü ver", x: 34.5, y: 9.5 },
      { id: "saglik", label: "Meydan Sağlık Evi · Muayene ol", x: 81.5, y: 20.5 },
      { id: "atm", label: "Bankamatik · Çınarlı Han", x: 73.5, y: 20.5 },
      { id: "atm", label: "Bankamatik · Yeşil Torba", x: 95.5, y: 9.5 },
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
    naps: [[97.5, 14.5], [109.5, 17.5], [35.5, 17.5], [41.5, 14.5],
      [46.5, 18.5]],
    hours: {
      cay: [420, 1380], bakkal: [420, 1320], lokanta: [420, 900],
      "zol.kitap": [600, 1080], "zol.kahve": [420, 1380], "zol.spor": [420, 1260],
      "zol.bakkal": [420, 1320], "zol.lokanta": [420, 900], "zol.sube": [480, 1200],
      "zol.bisiklet": [480, 960],
    },
    boxes: [
      { id: "zol.atm", ad: "Bankamatiğin", x: 73.5, y: 20, yon: 0, r: 3.4, kimin: "" },
      { id: "zol.durak", ad: "Durak kamerasının", x: 56.4, y: 23.75, yon: 2, r: 3.8, kimin: "" },
    ],
    names: [[1, 9, 24, 13, "Żoliborz Oficerski"], [24, 9, 38, 13, "Plac Inwalidów"], [38, 9, 47, 13, "Plac Słoneczny"],
      [47, 9, 69, 13, "Plac Wilsona"], [69, 9, 99, 13, "Krasińskiego"], [99, 9, 119, 13, "Suzina"],
      [1, 20, 32, 26, "Czarnieckiego"], [32, 13, 49, 20, "Park Żeromskiego"], [32, 20, 78, 26, "Mickiewicza"],
      [97, 13, 112, 20, "Kępa Potocka"], [78, 20, 119, 26, "Potocka"], [0, 0, 120, 36, "Żoliborz"]],
    park: { arabalar: [[23, 23.1, 0],[38, 23.2, 0],[81, 23.1, 0],[94, 23.35, 0]], motorlar: [[43, 23.45, 0],[86, 23.5, 0]] },
    trafik: [[6, 10, 22, 1],[98, 11, 22, 1]],
    hat: { yeni: true, duraklar: [[21.5, "Plac Inwalidów"], [61.5, "Plac Wilsona"], [101.5, "Metro Marymont"]], soz: "Köpek pencereye burnunu dayadı. Meydana gelmeden kuyruğu koltuğa vurmaya başladı." },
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
        "zol.cati": { wall: "#e4ae91", trim: "#fff2d5", roof: "flat", top: "#965443", balcony: true, shutter: "#965443" },
        "zol.eczane": { wall: "#d6d4b4", trim: "#fff2d5", roof: "tile", top: "#8a4d3b", sign: ["APTEKA", "#355646", "#e7f9d5"], goods: "drug", awning: ["#355646", "#fff1d0"] },
        "zol.turuncu": { wall: "#eac498", trim: "#fff2d5", roof: "tile", top: "#865248", balcony: true, shutter: "#865248" },
        "zol.blok": { wall: "#c6c8b3", trim: "#fff2d5", roof: "flat", top: "#7e5548", balcony: true, shutter: "#7e5548" },
        "zol.arka": { wall: "#e5dace", trim: "#fff2d5", roof: "tile", top: "#697669", balcony: true, shutter: "#697669" },
        "zol.ev": { wall: "#c1cad0", trim: "#fff2d5", roof: "tile", top: "#566279", balcony: true, shutter: "#566279" },
        "zol.mulk": { wall: "#e4ae91", trim: "#fff2d5", roof: "flat", top: "#965443", anit: "mulk" },
        "zol.fort": { wall: "#d6d4b4", trim: "#fff2d5", roof: "tile", top: "#8a4d3b", anit: "fort" },
        "zol.lokanta": { wall: "#eac498", trim: "#fff2d5", roof: "tile", top: "#865248", sign: ["RANO", "#78394c", "#fbecca"], goods: "food" },
        "zol.yeni": { wall: "#c6c8b3", trim: "#fff2d5", roof: "flat", top: "#7e5548", balcony: true, shutter: "#7e5548" },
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

        balci: {
          w: 45, h: 39, ox: 0, oy: -39, ciz: [
            ["blok", 2, 17, 41, 21, "#865837"], ["r", 4, 19, 37, 3, "#e5b253"],
            ...[0, 1, 2, 3].flatMap((i): ["r", number, number, number, number, string][] => [
              ["r", 5 + 9 * i, 9, 7, 9, "#f4a81e"], ["r", 5 + 9 * i, 7, 7, 2, "#6b3922"], ["r", 6 + 9 * i, 12, 5, 3, "#fff0c5"],
            ]),
            ["harf", 9, 26, "MIOD", "#ffefc6"],
          ],
        },
      },
      mozaik: [40.5, 16, 2, "dalga"],
      levhalar: [["BRAMA", "ŻOLIBORSKA"], ["ULICA", "SUŁKOWSKIEGO"], ["PLAC", "INWALIDÓW"], ["ULICA", "CZARNIECKIEGO"],
      ["PARK", "ŻEROMSKIEGO"], ["PLAC", "WILSONA"], ["ULICA", "MICKIEWICZA"], ["ULICA", "KRASIŃSKIEGO"],
      ["ULICA", "HOZJUSZA"], ["ULICA", "SUZINA"], ["KĘPA", "POTOCKA"], ["ULICA", "POTOCKA"]],
      yazilar: { bufe: "PRASA" },
      decor: [
        { k: "sundurma", x: 54.85, y: 25 }, { k: "merdiven", x: 61.95, y: 25 }, { k: "fontanna", x: 36, y: 17.5 },
        { k: "kanal", x: 99, y: 18.8 }, { k: "balci", x: 33, y: 16.9 }, { k: "flowers", x: 46, y: 15, a: 0 },
        { k: "flowers", x: 47, y: 15, a: 1 }, { k: "flowers", x: 48, y: 15, a: 0 }, { k: "flowers", x: 68, y: 25, a: 1 },
        { k: "flowers", x: 94, y: 24, a: 1 }, { k: "levha", x: 5, y: 25, a: 0 }, { k: "levha", x: 16, y: 25, a: 1 },
        { k: "levha", x: 26, y: 25, a: 2 }, { k: "levha", x: 36, y: 25, a: 3 }, { k: "levha", x: 44, y: 25, a: 4 },
        { k: "levha", x: 52, y: 25, a: 5 }, { k: "levha", x: 61.5, y: 25, a: 6 }, { k: "levha", x: 70, y: 25, a: 7 },
        { k: "levha", x: 82, y: 25, a: 8 }, { k: "levha", x: 94, y: 25, a: 9 }, { k: "levha", x: 105, y: 25, a: 10 },
        { k: "levha", x: 116, y: 25, a: 11 }, { k: "pot", x: 20.2, y: 9.65, a: 0 }, { k: "notice", x: 26.2, y: 9.65, a: 1 },
        { k: "board", x: 32.2, y: 9.65, a: 0 }, { k: "pot", x: 72.2, y: 9.65, a: 1 }, { k: "notice", x: 88.2, y: 9.65, a: 0 },
        { k: "board", x: 94.2, y: 9.65, a: 1 }, { k: "pot", x: 109.2, y: 9.65, a: 0 }, { k: "notice", x: 114.2, y: 9.65, a: 1 },
        { k: "board", x: 8.2, y: 20.65, a: 0 }, { k: "pot", x: 14.2, y: 20.65, a: 1 }, { k: "notice", x: 20.2, y: 20.65, a: 0 },
        { k: "board", x: 60.2, y: 20.65, a: 1 }, { k: "pot", x: 66.2, y: 20.65, a: 0 }, { k: "notice", x: 78.2, y: 20.65, a: 1 },
        { k: "board", x: 84.2, y: 20.65, a: 0 }, { k: "pot", x: 91.2, y: 20.65, a: 1 }, { k: "notice", x: 112.2, y: 20.65, a: 0 },
      ],
      flags: [[27, 25.5, 6, "isik"],[73, 25.5, 6, "fener"]],
      birds: [45.5, 17.5],
      short: {
        "zol.brama": "Cytadela", "zol.villa": "Villa", "zol.avlu": "Armut", "zol.kitap": "Kitap", "zol.terzi": "Terzi",
        "zol.slonce": "Güneş", "zol.kino": "Sinema", "zol.plac": "Meydan", "zol.karakol": "Polis", "zol.kahve": "Kahve",
        "zol.kilise": "Kilise", "zol.spor": "Kort", "zol.bakkal": "Bakkal", "zol.wsm": "Blok", "zol.cati": "Çatı",
        "zol.eczane": "Eczane", "zol.turuncu": "Portakal", "zol.blok": "Çifte", "zol.arka": "Servi", "zol.ev": "Bahçe",
        "zol.mulk": "Ciltçi", "zol.fort": "Fort", "zol.lokanta": "Lokanta", "zol.yeni": "Kat", "zol.sube": "Şube",
        "zol.saglik": "Sağlık", "zol.bisiklet": "Bisiklet", "zol.cicek": "Çiçek", "zol.berber": "Berber",
      },
      labels: [[6, 11, "Cytadela"], [42, 15, "Park"], [60, 11, "Wilsona"], [104, 18, "Kępa Potocka"]],
    },
  },
  mekanlar: MEKANLAR, mulk: MULK,
  kapilar: [
    { tur: "durak", ad: "Plac Wilsona · Mickiewicza", x: 58.5, y: 23.5 },
    { tur: "metro", ad: "Plac Wilsona · M1", x: 66.5, y: 24.5 },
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
    yer: "Perde arkası", tayfa: "Son Sıra", reis: "Yakası Kalkık", renk: "#477256", at: [79.5, 12.5], kuvvet: 3,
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
      id: "zol.bilet", way: "hizmet", name: "Mahalle Sineması", at: "Mahalle Sineması’nda", x: 52.5, y: 9.5, boss: "zol.olek", mate: "zol.kamil",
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
      id: "zol.kahvalti", way: "hizmet", name: "Uzun Pazar", at: "Uzun Pazar’da", x: 63.5, y: 20.5, boss: "zol.renia", mate: "zol.lidia",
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
      id: "zol.pedal", way: "zanaat", name: "Tek Vites", at: "Tek Vites’te", x: 87.5, y: 20.5, boss: "zol.walenty", mate: "zol.sylwan",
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
    ad: "Açık havada kahvaltı", ay: 6, gun: 10, from: hm(8), to: hm(13), x: 36, y: 18, r: 6, moral: 8,
    etiket: "Ortak sofraya yer aç",
    anlat: "Önce masayı ağacın gölgesine taşıdınız. Sonra güneş kaydı. Bir uçtan daha tutman gerekti.",
    soz: "Reçel kavanozu sofranın sonuna varmadan bitti. Dönerken içi kiraz doluydu.",
  },
};

export const semt: Semt = {
  ...yer, ...halk(HALK, yer.plan, yer.kapilar), kediler: KEDILER, evSahibi: EV_SAHIBI, yolda: YOLDA, soylenti: SOYLENTI, sohbet: SOHBET, hikayeler: HIKAYELER,
};
