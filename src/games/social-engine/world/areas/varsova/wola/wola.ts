// WOLA · Kasprzaka, Prosta and the cross streets on either side of the towers.
// Yön: Sol batı, sağ doğu. Üstte kuzeydeki Koło, Mirów ve Plac Mirowski, altta güneydeki gazhane ve Kolejowa. Uzak batıda Bemowo silueti.
// Sıra: Koło > Gazownia > Muzeum Powstania Warszawskiego > Towarowa > Plac Europejski > Norblin > Żelazna > Chłodna > Aleja Jana Pawła II > Plac Mirowski
// Tanınan: Koło, Gazownia, Muzeum Powstania Warszawskiego, Rondo Daszyńskiego, Plac Europejski, Norblin, Kościół św. Karola Boromeusza, Hala Mirowska
// Kaynak: www.openstreetmap.org/#map=15/52.234/20.981
// Kaynak: mapa.um.warszawa.pl
// Kaynak: www.1944.pl/en/
// Kaynak: www.jechac.pl/warszawa/linia/10
// Kaynak: zabytek.pl/pl/obiekty/g-244052
// Kaynak: www.iwaw.pl/obiekt.php?id=cieplownia-wola
// Kaynak: www.officemap.pl/office/warsaw-trade-tower
// Kaynak: fabrykanorblina.pl/dojazd/
// Kaynak: metro.waw.pl/metro-warszawskie/linia-m2/odcinek-centralny-ii-linii-metra/
// Kaynak: commons.wikimedia.org/wiki/File:Warsaw_Spire_(2017).JPG
// Kaynak: commons.wikimedia.org/wiki/File:Budynek_Muzeum_Powstania_Warszawskiego_2017.jpg
// Kaynak: commons.wikimedia.org/wiki/File:The_Observation_Tower_of_the_Warsaw_Uprising_Museum.JPG
// Kaynak: commons.wikimedia.org/wiki/File:Fabryka_Norblina_luty_2014.JPG
// Kaynak: commons.wikimedia.org/wiki/File:Warszawa_-_Hala_Mirowska.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Hala_Mirowska_at_night_Warsaw_November_view.jpg
// Kaynak: commons.wikimedia.org/wiki/File:123N-2165,_Warszawa,_2014-09-07.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Kościół_św._Karola_Boromeusza_na_Woli_w_Warszawie_2019.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Warszawa_obozowa_76.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Stara_Gazownia_Warszawa.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Plac_Europejski_w_Warszawie.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Warszawa-Rondo_Daszyńskiego_metro_station.jpg
// Kaynak: f.1944.pl/UserFiles/6/a/6/6a66dd44977e17a8f747020320896453.pdf
// Kaynak: muzeumgazowni.pl/en/about-the-museum/explore-the-site-of-the-former-city-gasworks
import { hm } from "../../../../core/time.ts";
import { SIX, WEEK, an } from "../../../kisi.ts";
import { bakkal, cayOcagi, daire, dukkan, lokanta } from "../../../oda.ts";
import { halk } from "../../halk.ts";
import { EV_SAHIBI, HALK, KEDILER, SOHBET, SOYLENTI, YOLDA } from "./wola.halk.ts";
import { HIKAYELER } from "./wola.hikayeler.ts";
import type { Semt } from "../../semt.ts";
import { MEKANLAR } from "./wola.mekanlar.ts";
import { MULK } from "./wola.mulk.ts";
import { ev } from "../evler.yapilar.ts";
import { msi } from "../ortak.yapilar.ts";
import { YAPILAR } from "./wola.yapilar.ts";

const ulice = msi("MIRÓW", [
  [5, 25, "ULICA", "POŁCZYŃSKA", "JELONKI POŁUDNIOWE"],
  [11, 13.5, "ULICA", "OBOZOWA", "KOŁO"],
  [19, 25, "ULICA", "PRĄDZYŃSKIEGO", "CZYSTE"],
  [29, 25, "ULICA", "KASPRZAKA", "CZYSTE"],
  [46, 13.5, "ULICA", "GRZYBOWSKA", "CZYSTE"],
  [46, 25, "ULICA", "TOWAROWA", "CZYSTE"],
  [59.5, 25, "RONDO", "DASZYŃSKIEGO"],
  [65, 20, "PLAC", "EUROPEJSKI"],
  [74, 25, "ULICA", "PROSTA"],
  [87, 25, "ULICA", "ŻELAZNA"],
  [95, 13.5, "ULICA", "CHŁODNA"],
  [105, 25, "ALEJA JANA", "PAWŁA II"],
  [114, 13.5, "PLAC", "MIROWSKI", "ŚRÓDMIEŚCIE PÓŁNOCNE"],
]);

const yer: Omit<Semt, "kisiler" | "kadinlar" | "bekar" | "own" | "bio" | "kediler"> = {
  on: "wol.",
  plan: {
    sea: false,
    ground: [
      [1, 9, 119, 13, "COBBLE"], [1, 20, 119, 27, "COBBLE"],
      [1, 13, 119, 20, "ALLEY"], [1, 13, 18, 14, "GRASS"], [19, 13, 28, 14, "GRASS"],
      [28, 9, 30, 21, "COBBLE"], [28, 14, 31, 19, "GRASS"], [29, 14, 30, 19, "ALLEY"],
      [52, 9, 55, 24, "COBBLE"], [55, 13, 68, 20, "PLAZA"], [55, 18, 57, 20, "GRASS"],
      [86, 13, 89, 20, "COBBLE"], [89, 13, 102, 14, "GRASS"],
      [104, 9, 108, 24, "COBBLE"], [108, 9, 119, 14, "PLAZA"],
      [28, 6, 30, 9, "COBBLE"], [52, 6, 55, 9, "COBBLE"], [87, 6, 89, 9, "COBBLE"], [104, 6, 108, 9, "COBBLE"],
    ],
    buildings: [
      { id: "wol.kolo", name: "Koło İşçi Evleri", x0: 7, y0: 4, x1: 16, y1: 9, floors: 4, res: [11, 9] },
      { id: "wol.gazownia", name: "Stara Gazownia", x0: 18, y0: 14, x1: 28, y1: 20, floors: 4, res: [23, 20] },
      { id: "wol.muze", name: "Muzeum Powstania Warszawskiego", x0: 39, y0: 3, x1: 52, y1: 9, floors: 4, res: [45, 9] },
      { id: "wol.cam", name: "Mercek Kule", x0: 55, y0: 3, x1: 63, y1: 9, floors: 8, res: [59, 9] },
      { id: "wol.spire", name: "Plac Europejski Kulesi", x0: 63, y0: 3, x1: 76, y1: 9, floors: 9, res: [69, 9] },
      { id: "wol.norblin", name: "Norblin şantiyesi", x0: 76, y0: 3, x1: 87, y1: 9, floors: 3, res: [81, 9] },
      { id: "wol.kilise", name: "Kościół św. Karola Boromeusza", x0: 89, y0: 3, x1: 99, y1: 9, floors: 5, res: [94, 9] },
      { id: "wol.hala", name: "Hala Mirowska", x0: 108, y0: 3, x1: 119, y1: 9, floors: 3, res: [113, 9] },
      { id: "wol.kitap", name: "Cetvel", x0: 74, y0: 14, x1: 80, y1: 20, floors: 3, res: [75, 20], venue: true, door: { out: [77, 20], in: [77, 19] } },
      { id: "wol.cati", name: "Teras Katı", x0: 115, y0: 15, x1: 119, y1: 20, floors: 6, res: [117, 20] },
      { id: "wol.ofis", name: "Kırkıncı Kat", x0: 68, y0: 14, x1: 74, y1: 20, floors: 7, res: [69, 20], venue: true, door: { out: [71, 20], in: [71, 19] } },
      { id: "wol.karakol", name: "Wola Polis Merkezi", x0: 30, y0: 4, x1: 35, y1: 9, floors: 4, res: [32, 9] },
      { id: "wol.blok", name: "Turna Blok", x0: 19, y0: 3, x1: 25, y1: 9, floors: 6, res: [20, 9], venue: true, door: { out: [22, 9], in: [22, 8] } },
      { id: "wol.kahve", name: "Yarım Mola", x0: 80, y0: 14, x1: 86, y1: 20, floors: 2, res: [81, 20], venue: true, door: { out: [83, 20], in: [83, 19] } },
      { id: "wol.bar", name: "Son Vardiya", x0: 31, y0: 14, x1: 37, y1: 20, floors: 4, res: [32, 20], venue: true, door: { out: [34, 20], in: [34, 19] } },
      { id: "wol.spor", name: "Potanın Altı", x0: 1, y0: 3, x1: 7, y1: 9, floors: 3, res: [2, 9], venue: true, door: { out: [4, 9], in: [4, 8] } },
      { id: "wol.kemer", name: "Demir Kapı", x0: 37, y0: 16, x1: 40, y1: 20, floors: 5, residential: true, res: [38, 20] },
      { id: "wol.terzi", name: "Pens", x0: 108, y0: 15, x1: 111, y1: 20, floors: 4, res: [109, 20] },
      { id: "wol.zil", name: "Çift Zil", x0: 99, y0: 4, x1: 104, y1: 9, floors: 5, residential: true, res: [101, 9] },
      { id: "wol.ev", name: "Sarı Ev", x0: 16, y0: 5, x1: 19, y1: 9, floors: 4, res: [17, 9] },
      { id: "wol.mulk", name: "Bir Çift", x0: 12, y0: 15, x1: 18, y1: 20, floors: 2, res: [15, 20] },
      { id: "wol.lokanta", name: "Öğle Zili", x0: 89, y0: 14, x1: 96, y1: 20, floors: 2, res: [91, 20], venue: true, door: { out: [93, 20], in: [93, 19] } },
      { id: "wol.bakkal", name: "Vagon", x0: 96, y0: 14, x1: 102, y1: 20, floors: 3, res: [97, 20], venue: true, door: { out: [99, 20], in: [99, 19] } },
      { id: "wol.kiris", name: "Kiriş Apartmanı", x0: 102, y0: 15, x1: 105, y1: 20, floors: 5, res: [103, 20] },
      { id: "wol.tamir", name: "İki Rulman", x0: 6, y0: 14, x1: 12, y1: 20, floors: 3, res: [7, 20], venue: true, door: { out: [9, 20], in: [9, 19] } },
      { id: "wol.avlu", name: "Kestane Avlusu", x0: 40, y0: 14, x1: 46, y1: 20, floors: 4, res: [41, 20], venue: true, door: { out: [43, 20], in: [43, 19] } },
      { id: "wol.eczane", name: "Mor Şişe", x0: 111, y0: 16, x1: 115, y1: 20, floors: 4, res: [113, 20] },
      { id: "wol.sube", name: "Vardiya İş Hanı", x0: 46, y0: 14, x1: 52, y1: 20, floors: 6, res: [47, 20], venue: true, door: { out: [49, 20], in: [49, 19] } },
      { id: "wol.kat", name: "Çınar Katı", x0: 35, y0: 5, x1: 39, y1: 9, floors: 4, res: [37, 9] },
      { id: "wol.berber", name: "Uç Makas", x0: 25, y0: 4, x1: 28, y1: 9, floors: 3, res: [26, 9] },
    ],
    odalar: [
      dukkan("kitap", 74, 14, 6, "books"),
      dukkan("ofis", 68, 14, 6, "kagit"),
      daire("wol.blok", 19, 3),
      cayOcagi(80, 14),
      dukkan("bar", 31, 14, 6, "shelf"),
      dukkan("spor", 1, 3, 6, "giysi"),
      lokanta(89, 14),
      bakkal(96, 14),
      dukkan("tamir", 6, 14, 6, "alet"),
      daire("wol.avlu", 40, 14),
      dukkan("sube", 46, 14, 6, "kutu"),
    ],
    props: [
      ["pump", 1, 20], ["tree", 2, 13, 2], ["tree", 7, 13, 3], ["tree", 15, 13, 0], ["tree", 21, 13, 1],
      ["tree", 26, 13, 3], ["tree", 28, 15, 2], ["tree", 30, 15, 0], ["tree", 35, 13, 0], ["tree", 42, 13, 1],
      ["tree", 50, 13, 2], ["tree", 55, 18, 0], ["tree", 67, 13, 0], ["tree", 73, 13, 1], ["tree", 90, 13, 3],
      ["tree", 100, 13, 0], ["tree", 108, 13, 2], ["tree", 118, 13, 3], ["tree", 10, 24, 1], ["tree", 25, 24, 2],
      ["tree", 34, 24, 3], ["tree", 14, 24, 0], ["tree", 68, 24, 1], ["tree", 80, 24, 3], ["tree", 93, 24, 0],
      ["tree", 111, 24, 2], ["crate", 28, 14, 1], ["crate", 30, 16, 0], ["bikes", 64, 24], ["bikes", 98, 24],
    ],
    benches: [["b0", 11, 24, "y"], ["b1", 16, 24, "y"], ["b2", 28, 17, "y"], ["b3", 59, 19, "y"],
      ["b4", 45, 24, "y"], ["b5", 62, 19, "y"], ["b6", 69, 24, "y"], ["b7", 81, 24, "y"],
      ["b8", 94, 24, "y"], ["b9", 116, 24, "y"]],
    tables: [["sofra0", "teaOut", "ttable", 66, 18, "x"], ["sofra1", "teaOut", "ttable", 83, 13, "x"]],
    spots: [
      ["w.salata", "work", 57.5, 16.5, 0, 1], ["w.kravat", "work", 66.5, 15.5, 0, 1],
      ["meet0", "meet", 6.5, 12.5, 1, 0], ["meet1", "meet", 21, 12.5, -1, 0],
      ["meet2", "meet", 58.5, 18, 1, 0], ["meet3", "meet", 64, 18.5, -1, 0], ["meet4", "meet", 49.5, 12.5, 1, 0],
      ["meet5", "meet", 64, 22.5, -1, 0], ["meet6", "meet", 87.5, 16.5, 1, 0], ["meet7", "meet", 85, 12.5, -1, 0],
      ["meet8", "meet", 96, 22.5, 1, 0], ["meet9", "meet", 109, 21.5, -1, 0], ["feed", "feed", 64.5, 15.5, 0, 1],
    ],
    solid: [[36, 24, 39, 25], [1, 14, 6, 20], [53, 24, 56, 25], [49, 24, 52, 25], [59, 16, 64, 17], [86, 18, 87, 19],
      [56, 15, 58, 16], [66, 14, 68, 15]],
    lamps: [[5, 12.85], [18, 12.85], [32, 12.85], [41, 12.85], [48, 12.85], [60, 12.85],
      [71, 12.85], [81, 12.85], [92, 12.85], [103, 12.85], [110, 12.85], [8, 23.95], [17, 23.95],
      [27, 23.95], [39, 23.95], [48, 23.95], [63, 23.95], [79, 23.95], [89, 23.95], [101, 23.95], [115, 23.95]],
    services: [
      { id: "karakol", label: "Wola Polis Merkezi · İçeri gir", x: 32.5, y: 9.5 },
      { id: "sube", label: "Şube · Vardiya İş Hanı", x: 50.5, y: 17.5 },
      { id: "benzin", label: "Pompaya yanaş · Çıkış", x: 2.5, y: 20.5 },
      { id: "ibadet", label: "Kościół św. Karola Boromeusza · İbadet et", x: 94.5, y: 9.5 },
      { id: "berber", label: "Uç Makas · Tıraş ol", x: 26.5, y: 9.5 },
      { id: "eczane", label: "Mor Şişe · İlaç al", x: 113.5, y: 20.5 },
      { id: "terzi", label: "Pens · Ölçü ver", x: 109.5, y: 20.5 },
      { id: "atm", label: "Bankamatik · Vardiya İş Hanı", x: 47.5, y: 20.5 },
      { id: "atm", label: "Bankamatik · Vagon", x: 97.5, y: 20.5 },
    ],
    homes: ["wol.blok", "wol.blok", "wol.avlu", "wol.avlu", "wol.avlu"],
    bins: [[8, 13], [25, 19], [47, 24], [60, 14], [99, 13], [103, 24]],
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
    naps: [[29.5, 14.5], [57.5, 17.5], [63.5, 19.5], [87.5, 14.5]],
    hours: {
      cay: [420, 1380], bakkal: [420, 1320], lokanta: [480, 1020],
      "wol.kitap": [540, 1140], "wol.ofis": [480, 1140], "wol.kahve": [420, 1380],
      "wol.bar": [1020, 1440], "wol.spor": [420, 1380], "wol.lokanta": [480, 1020],
      "wol.bakkal": [420, 1320], "wol.tamir": [420, 960], "wol.sube": [480, 1200],
    },
    boxes: [
      { id: "wol.atm", ad: "Bankamatiğin", x: 47.5, y: 20, yon: 0, r: 3.4, kimin: "" },
      { id: "wol.durak", ad: "Durak kamerasının", x: 54.4, y: 23.75, yon: 2, r: 3.8, kimin: "" },
    ],
    names: [
      [51, 9, 56, 13, "Rondo Daszyńskiego"], [55, 13, 68, 20, "Plac Europejski"], [52, 6, 55, 27, "Towarowa"],
      [86, 6, 89, 27, "Żelazna"], [103, 9, 108, 13, "Rondo ONZ"], [104, 6, 108, 27, "Aleja Jana Pawła II"],
      [108, 9, 119, 14, "Plac Mirowski"], [1, 9, 14, 13, "Obozowa"], [39, 9, 51, 13, "Grzybowska"],
      [89, 9, 103, 13, "Chłodna"], [14, 9, 52, 13, "Kasprzaka"], [55, 9, 103, 13, "Prosta"],
      [1, 20, 6, 26, "Połczyńska"], [6, 20, 31, 26, "Prądzyńskiego"], [31, 20, 52, 26, "Kolejowa"],
      [55, 20, 104, 26, "Pańska"], [108, 14, 119, 27, "Śródmieście Północne"], [0, 0, 120, 36, "Wola"],
    ],
    park: { arabalar: [[23, 23.1, 0], [42, 23.2, 0], [67, 23.1, 0], [84, 23.2, 0]], motorlar: [[32, 23.55, 0], [72, 23.55, 0]] },
    trafik: [[4, 12, 22, 1], [95, 17, 22, 1]],
    hat: { yeni: true, duraklar: [[14.5, "PKP Wola (Kasprzaka)"], [53.5, "Rondo Daszyńskiego"], [86.5, "Norblin"], [105.5, "Rondo ONZ"]],
      soz: "Herkes aynı kapıdan indi. Birden kucağındaki dosyayı açacak kadar yerin var." },
    look: {
      houses: {
        "wol.gazownia": { wall: "#cdbfb2", trim: "#fff2d5", roof: "tile", top: "#584e54", anit: "gazownia" },
        "wol.kitap": { wall: "#adadb2", trim: "#fff2d5", roof: "tile", top: "#394555", sign: ["PAPIER", "#263e58", "#f0ebba"], goods: "plain" },
        "wol.cati": { anit: "cati", wall: "#c78d69", trim: "#fff2d5", roof: "flat", top: "#963b29", balcony: true, shutter: "#963b29" },
        "wol.spire": { wall: "#d7d5cc", trim: "#fff2d5", roof: "flat", top: "#756b67", anit: "spire" },
        "wol.cam": { wall: "#adbac1", trim: "#fff2d5", roof: "flat", top: "#4b596a", anit: "cam" },
        "wol.ofis": { wall: "#b8b0aa", trim: "#fff2d5", roof: "flat", top: "#754f43", sign: ["BIURO", "#793d2b", "#fff1cd"], goods: "plain" },
        "wol.karakol": { anit: "karakol", wall: "#cdbfb2", trim: "#fff2d5", roof: "tile", top: "#584e54", sign: ["POLICJA", "#6d3638", "#ffe4c9"], goods: "plain" },
        "wol.muze": { wall: "#adadb2", trim: "#fff2d5", roof: "tile", top: "#394555", anit: "muze" },
        "wol.blok": { wall: "#c78d69", trim: "#fff2d5", roof: "flat", top: "#963b29", balcony: true, shutter: "#963b29" },
        "wol.kahve": { wall: "#d7d5cc", trim: "#fff2d5", roof: "tile", top: "#756b67", sign: ["KAWA", "#3d4639", "#ffeca9"], goods: "tea", awning: ["#3d4639", "#fff1d0"] },
        "wol.kilise": { wall: "#adbac1", trim: "#fff2d5", roof: "tile", top: "#4b596a", anit: "kilise" },
        "wol.bar": { wall: "#b8b0aa", trim: "#fff2d5", roof: "flat", top: "#754f43", sign: ["ZMIANA", "#793d2b", "#fff1cd"], goods: "plain" },
        "wol.spor": { wall: "#cdbfb2", trim: "#fff2d5", roof: "tile", top: "#584e54", sign: ["SPORT", "#6d3638", "#ffe4c9"], goods: "plain", awning: ["#6d3638", "#fff1d0"] },
        "wol.kemer": { anit: "kemer", wall: "#adadb2", trim: "#fff2d5", roof: "tile", top: "#394555", balcony: true, shutter: "#394555" },
        "wol.terzi": { anit: "terzi", wall: "#c78d69", trim: "#fff2d5", roof: "flat", top: "#963b29", sign: ["NICI", "#602c28", "#ffcf9f"], goods: "cloth" },
        "wol.zil": { anit: "zil", wall: "#d7d5cc", trim: "#fff2d5", roof: "tile", top: "#756b67", balcony: true, shutter: "#756b67" },
        "wol.kolo": { wall: "#adbac1", trim: "#fff2d5", roof: "tile", top: "#4b596a", anit: "kolo" },
        "wol.ev": { anit: "ev", wall: "#b8b0aa", trim: "#fff2d5", roof: "flat", top: "#754f43", balcony: true, shutter: "#754f43" },
        "wol.mulk": { wall: "#cdbfb2", trim: "#fff2d5", roof: "tile", top: "#584e54", anit: "mulk" },
        "wol.lokanta": { wall: "#adadb2", trim: "#fff2d5", roof: "tile", top: "#394555", sign: ["BAR MLECZNY", "#263e58", "#f0ebba"], goods: "food" },
        "wol.bakkal": { wall: "#c78d69", trim: "#fff2d5", roof: "flat", top: "#963b29", sign: ["WAGON", "#602c28", "#ffcf9f"], goods: "food" },
        "wol.norblin": { wall: "#d7d5cc", trim: "#fff2d5", roof: "tile", top: "#756b67", anit: "norblin" },
        "wol.kiris": { anit: "kiris", wall: "#adbac1", trim: "#fff2d5", roof: "tile", top: "#4b596a", balcony: true, shutter: "#4b596a" },
        "wol.tamir": { wall: "#b8b0aa", trim: "#fff2d5", roof: "flat", top: "#754f43", sign: ["SERWIS", "#793d2b", "#fff1cd"], goods: "plain" },
        "wol.avlu": { wall: "#cdbfb2", trim: "#fff2d5", roof: "tile", top: "#584e54", balcony: true, shutter: "#584e54" },
        "wol.eczane": { anit: "eczane", wall: "#adadb2", trim: "#fff2d5", roof: "tile", top: "#394555", sign: ["APTEKA", "#263e58", "#f0ebba"], goods: "drug" },
        "wol.sube": { wall: "#c78d69", trim: "#fff2d5", roof: "flat", top: "#963b29", sign: ["BIURA", "#602c28", "#ffcf9f"], goods: "plain" },
        "wol.hala": { wall: "#d7d5cc", trim: "#fff2d5", roof: "tile", top: "#756b67", anit: "hala" },
        "wol.kat": { anit: "kat", wall: "#adbac1", trim: "#fff2d5", roof: "tile", top: "#4b596a", balcony: true, shutter: "#4b596a" },
        "wol.berber": { anit: "berber", wall: "#b8b0aa", trim: "#fff2d5", roof: "flat", top: "#754f43", sign: ["WŁOS", "#793d2b", "#fff1cd"], goods: "hair" },
      },
      floors: {
        "wol.kitap": ["#8ca8b5", "#617e82"], "wol.ofis": ["#785766", "#553549"],
        "wol.blok": ["#599178", "#84ac99"], "wol.kahve": ["#b66d45", "#d09964"],
        "wol.bar": ["#97714e", "#674938"], "wol.spor": ["#8ca8b5", "#617e82"],
        "wol.lokanta": ["#785766", "#553549"], "wol.bakkal": ["#599178", "#84ac99"],
        "wol.tamir": ["#b66d45", "#d09964"], "wol.avlu": ["#97714e", "#674938"],
        "wol.sube": ["#8ca8b5", "#617e82"],
      },
      tones: {
        walk: ["#b6bcc3", "#c4c4c1", "#b9b8b9"], walkJ: "#7e7d85", road: "#484b57", roadD: "#3f424e",
        plaza: ["#b9babe", "#b2b7c2", "#cacdd4", "#cfd1d1"], plazaJ: "#868993", grass: ["#5e8667", "#638860", "#819d62"],
        alley: ["#967068", "#b8866d", "#a68072"], alleyJ: "#724d46",
      },
      resimler: {
        ...YAPILAR, ...ulice.resimler,
        ev: ev("modern", 3, 1, 2),
        berber: ev("kamienica", 3, 1, 2, "WŁOS"),
        karakol: ev("modern", 5, 2, 1, "POLICJA"),
        kat: ev("uzun", 4, 2, 1),
        zil: ev("kamienica", 5, 2, 0),
        kemer: ev("praga", 3, 1, 1),
        kiris: ev("yeni", 3, 1, 0),
        terzi: ev("kamienica", 3, 1, 1, "NICI"),
        eczane: ev("modern", 4, 2, 0, "APTEKA"),
        cati: ev("panel", 4, 2, 2),
        sundurma: {
          w: 66, h: 42, ox: 0, oy: -42, sh: [33, 39, 32, 3],
          ciz: [
            ["blok", 5, 9, 54, 26, "#b32035"], ["r", 7, 11, 32, 18, "#76aeba"], ["r", 8, 12, 30, 16, "#528297"],
            ["l", 9, 20, 15, 13, "#a3d5d1"], ["l", 11, 22, 19, 13, "#a3d5d1"], ["r", 23, 11, 2, 20, "#b32035"],
            ["blok", 41, 12, 15, 20, "#fae4b6"], ["r", 45, 16, 2, 13, "#aa1e32"], ["r", 44, 18, 8, 1, "#3d5171"], ["r", 44, 23, 7, 1, "#3d5171"],
            ["r", 5, 25, 2, 15, "#172a41"], ["r", 57, 26, 2, 14, "#172a41"], ["blok", 10, 31, 25, 5, "#c57a48"],
            ["blok", 2, 2, 62, 10, "#aa1e32"], ["harf", 9, 3, "RONDO", "#fffeca"],
          ],
          gece: [["r", 6, 11, 50, 1, "#9fefff"]], parlak: [[3, 2, 60, 9], [41, 12, 15, 20]], projektor: [[24, 21, 36, "#82dcec"]],
        },
        merdiven: {
          w: 68, h: 51, ox: 0, oy: -51, sh: [34, 46, 32, 4],
          ciz: [
            ["blok", 2, 27, 64, 21, "#777282"], ["r", 7, 28, 54, 19, "#211d3c"],
            ["r", 8, 32, 52, 1, "#4c465d"], ["r", 8, 36, 52, 2, "#6f677e"], ["r", 8, 41, 52, 2, "#938899"], ["r", 7, 45, 54, 2, "#b4b4b1"],
            ...Array.from({ length: 66 }, (_, i): ["r", number, number, number, number, string] => ["r", i + 1, 12 - Math.floor(Math.abs(33 - i) / 3.3), 1, 15, "#dd2763"]),
            ["l", 1, 2, 34, 23, "#fa7c9d"], ["l", 66, 2, 34, 23, "#f990aa"], ["l", 34, 6, 34, 28, "#961037"],
            ["r", 9, 11, 3, 19, "#43364a"], ["r", 56, 11, 3, 19, "#43364a"], ["e", 34, 11, 7, 7, "#6c4856"], ["e", 34, 11, 6, 6, "#ffda4f"],
            ["harf", 32, 7, "M", "#bf1c35"],
            ["l", 5, 18, 5, 39, "#cad4db"], ["l", 62, 18, 62, 39, "#cad4db"], ["l", 5, 18, 62, 18, "#d4ddd9"],
            ["l", 34, 36, 34, 49, "#ffe288"], ["l", 35, 36, 35, 49, "#978a59"],
          ],
          gece: [["r", 9, 27, 50, 2, "#ffe597"], ["r", 12, 36, 45, 1, "#c28a65"]],
          parlak: [[3, 3, 60, 13]], projektor: [[34, 32, 40, "#ffc290"]],
        },

        tezgah: {
          w: 45, h: 37, ox: 0, oy: -37,
          ciz: [
            ["blok", 2, 16, 41, 19, "#263954"], ["r", 4, 20, 36, 12, "#3d6c80"],
            ["r", 5, 3, 2, 14, "#dddde1"], ["r", 37, 3, 2, 14, "#dddde1"], ["r", 1, 1, 42, 6, "#ed903e"],
            ["r", 9, 10, 9, 6, "#83b257"], ["r", 18, 10, 8, 6, "#e77b48"], ["r", 26, 10, 9, 6, "#a2c878"],
          ],
        },
        askilik: {
          w: 41, h: 38, ox: 0, oy: -38,
          ciz: [
            ["r", 3, 3, 35, 2, "#402e35"], ["r", 6, 1, 2, 35, "#5e5d6d"], ["r", 33, 1, 2, 35, "#5e5d6d"],
            ["r", 2, 35, 10, 2, "#212433"], ["r", 29, 35, 10, 2, "#212433"],
            ...["#962d42", "#344e78", "#efbb4c", "#465160"].flatMap((renk, i): ["r", number, number, number, number, string][] => [
              ["r", 10 + i * 6, 4, 4, 4, renk], ["r", 11 + i * 6, 8, 2, 11, renk], ["r", 10 + i * 6, 18, 4, 9 - i, renk],
              ["r", 11 + i * 6, 27 - i, 2, 1, renk], ["r", 10 + i * 6, 21, 4, 1, "#fff4d3"],
            ]),
          ],
        },
      },
      mozaik: [61.5, 16.5, 2.8, "isin"],
      levhalar: ulice.levhalar,
      yazilar: { bufe: "PRASA" },
      decor: [
        ...ulice.decor,
        { k: "bufe", x: 36.5, y: 25 }, { k: "cieplo", x: 1, y: 20 }, { k: "brama", x: 28, y: 20 },
        { k: "sundurma", x: 52.85, y: 25 }, { k: "merdiven", x: 48.95, y: 25 }, { k: "havuz", x: 59, y: 17 },
        { k: "vinc", x: 85.25, y: 19 }, { k: "tezgah", x: 55.7, y: 16 }, { k: "askilik", x: 65.9, y: 15 },
        { k: "pot", x: 1.2, y: 9.65, a: 0 }, { k: "notice", x: 19.2, y: 9.65, a: 1 },
        { k: "notice", x: 6.2, y: 20.65, a: 0 }, { k: "pot", x: 31.2, y: 20.65, a: 0 },
        { k: "pot", x: 40.2, y: 20.65, a: 1 }, { k: "notice", x: 68.2, y: 20.65, a: 1 },
        { k: "board", x: 74.2, y: 20.65, a: 0 }, { k: "pot", x: 80.2, y: 20.65, a: 1 },
        { k: "board", x: 89.2, y: 20.65, a: 0 }, { k: "notice", x: 96.2, y: 20.65, a: 0 },
      ],
      flags: [[9, 25.5, 4, "isik"], [62, 25.5, 4, "isik"]],
      birds: [64.5, 15.5],
      short: {
        "wol.gazownia": "Gazhane", "wol.kitap": "Kırtasiye", "wol.cati": "Teras", "wol.spire": "Kule", "wol.cam": "Mercek",
        "wol.ofis": "Ofis", "wol.karakol": "Polis", "wol.muze": "Müze", "wol.blok": "Turna", "wol.kahve": "Kahve",
        "wol.kilise": "Kilise", "wol.bar": "Bar", "wol.spor": "Spor", "wol.kemer": "Demir", "wol.terzi": "Terzi",
        "wol.zil": "Zil", "wol.kolo": "Koło", "wol.ev": "Sarı", "wol.mulk": "Kunduracı", "wol.lokanta": "Lokanta",
        "wol.bakkal": "Bakkal", "wol.norblin": "Şantiye", "wol.kiris": "Kiriş", "wol.tamir": "Atölye", "wol.avlu": "Kestane",
        "wol.eczane": "Eczane", "wol.sube": "Şube", "wol.hala": "Hal", "wol.kat": "Çınar", "wol.berber": "Berber",
      },
      labels: [[11, 11, "Koło"], [23, 22, "Gazownia"], [45, 11, "Muzeum"], [61, 16, "Europejski"],
        [81, 11, "Norblin"], [94, 11, "Chłodna"], [113, 11, "Hala Mirowska"]],
    },
  },
  mekanlar: MEKANLAR, mulk: MULK,
  kapilar: [
    { tur: "durak", ad: "Rondo Daszyńskiego · Towarowa", x: 56.5, y: 23.5 },
    { tur: "metro", ad: "Rondo Daszyńskiego · M2", x: 52.5, y: 24.5 },
  ],
  imza: {
    yer: "Camın bittiği yerde işçi evleri başlar. Kulede güneş hâlâ batmamış, aşağıda sokak lambası yanıyor.",
    ses: "asansörün ince zili, vinçten gelen metal tıkırtısı",
    hava: "yeni dökülmüş beton ve öğleye doğru patates kızartması",
    gun: "on ikide birden açılan kapılar, altıda kendi yüzünü gördüğün camlar",
    gecim: "bir maaş öğle aralarında ufalıyor, öbürü tezgâhın başında birikiyor",
  },
  bilir: ["tramvay", "köprü", "heykel"],
  ibadet: { hristiyan: "Kościół św. Karola Boromeusza" },
  karakol: {
    masa: "“Hangi girişte kaybettiniz?” Plazanın dört girişini de çizdiler.",
    cikis: "Metrodan çıkanlarla bir süre aynı hızda yürüdün.",
  },
  kose: {
    yer: "Paydos merdiveni", tayfa: "Kilit Saati", reis: "Çelik Çanta", renk: "#535979", at: [87.5, 18.5], kuvvet: 3,
    look: [{ skin: 1, hair: 2, style: 4, top: 2, bottom: 1, build: 1, extra: 2 }, { skin: 0, hair: 4, style: 5, top: 3, bottom: 2, build: 1, extra: 4 }],
    soz: {
      tanimaz: "Basamağa bir evrak çantası koydu. “Burada toplantı var.”",
      selam: [
        "Kartın basıyor mu?",
        "Kaçıncı kata?",
        "Erken çıktı herkes.",
      ],
      dost: [
        "Çantayı alayım, otur.",
        "Senin anahtar da burada.",
        "Montun ıslanmış, as şuraya.",
      ],
      cay: "İki karton bardak soğudu. Molan çoktan bitmişti.",
      nobet: "Sabah servisini kaçırdın. İki vasıta değiştirdin.",
      yendi: "Çantanın kilidi açıldı. İçinden bir öğle yemeği çıktı.",
      yenildi: "Düşen gözlüğün camı çatladı. Hesap sana kaldı.",
      senin: "Merdiven artık boş. İş soracağın kimse kalmadı.",
      geldi: "Kilit Saati geri geldi. İş yerine kadar uğultusu duyuldu.",
      aldi: "Cebinde yalnız yemek fişleri kaldı. Taksite yetmedi.",
    },
  },
  isler: [
    {
      id: "wol.sekreter", way: "buro", name: "Kırkıncı Kat", at: "Kırkıncı Kat’ta", x: 71.5, y: 20.5, boss: "wol.edmund", mate: "wol.olena",
      from: hm(9), to: hm(17), days: WEEK, tired: 28, smart: true, open: 35,
      rungs: [{ title: "Büro elemanı", pay: 2480, weeks: 0 }, { title: "Yönetici yardımcısı", pay: 3450, weeks: 21, need: ["zihin", 5] }, { title: "Büro müdürü", pay: 4900, weeks: 58, need: ["karizma", 6] }],
      card: "Sabah asansörler dolmadan gel. Olena evrakı, Edmund saati tutar. İşin en zor yanı masası değişenlerin kendisini bulmak.",
      anlar: [
        an("kart", "Ziyaretçinin yaka kartında otuz dokuz yazıyor. Burada toplantım var diyor. Camın ardında karşı kulede de aynı saatte bir toplantı başlıyor.",
          ["Davet yazısındaki sokak adını sor", ["zihin", 4], "İki binanın adları aynı harfle başlıyor. Aşağıya haber verdin. Karşı kaldırımda onu bekleyen biri var.", "n6 i2", "Davette yalnız şirket adı var. Olena santrali arayana kadar çaylar soğudu.", "n-1 e-2"],
          ["Olena’yla konuk listesini kontrol et", null, "“Bizim listede ama yarın.” Konuk yarın için de kart çıkarabilir miyiz diye sordu.", "n3 a2"]),
        an("sira", "Asansörün önünde sekiz kişi bekliyor. Edmund arkaya doğru kayan bir koltuğu tutmuş. “Buna binmeden şu koltukla aşağıya nasıl ineceğiz?”",
          ["Yük asansörü için sıraya gir", null, "Yarısını yazıcılar doldurmuş. Kalan yere koltuğu oturttun. Edmund ayakta indi.", "n3 b2"],
          ["Koltuğu almaya gelecek ekibi ara", ["karizma", 4], "“Aşağı gelmeyin, biz de yukarı çıkamıyoruz.” Kat numarasını not aldılar. Edmund elini bıraktı.", "n6 m2", "Ekibin işi bitmiş. Koltuğu depoya kadar ittin.", "n-2 e-3"]),
        an("gun", "Odanın camı ışığı öyle bir yansıtıyor ki sunumun tam ortasında kocaman bir vinç var. Olena perdenin ipini çekti. Perde yukarı gitti.",
          ["Ekranı yan duvara al", ["beden", 4], "Grafikler göründü. Bir müşteri artık camda kendi yüzünü gördüğü için koltuğunu yana çekti.", "n6 a2", "Bağlantı kablosu o kadar uzanmadı. Masayı da çektin.", "n-1 e-3"],
          ["Basılı nüshaları dağıt", null, "Edmund ilk sayfanın arasından geçen toplantıda kaybettiği gözlüğü çıkardı.", "n3 b2"]),
        an("kat", "Akşamın son telefonu temizlik görevlisinden. “Bu odada hâlâ biri var mı?” Işıklar yanıyor. Askıda tek başına bir trençkot.",
          ["Seslenip bütün katı dolaş", ["irade", 4], "Birini mutfakta buldun. “Tüh. Ofis boşken sesim böyle mi geliyor?” Yarınki sunumu prova ediyormuş.", "n6 i2", "Kimse çıkmadı. En başa döndüğünde trençkotun sahibi seni arıyordu.", "n-1 e-3"],
          ["Edmund’a haber ver", null, "“Trençkot benim.” Telefonun öbür ucunda tramvayın kapıları kapandı.", "n3 b1"]),
      ],
    },
    {
      id: "wol.mola", way: "hizmet", name: "Öğle Zili", at: "Öğle Zili’nde", x: 93.5, y: 20.5, boss: "wol.marian", mate: "wol.eliza",
      from: hm(8), to: hm(17), days: SIX, tired: 36, eats: true, open: 48,
      rungs: [{ title: "Servis yardımcısı", pay: 2990, weeks: 0 }, { title: "Garson", pay: 3550, weeks: 16, need: ["karizma", 4] }, { title: "Salon sorumlusu", pay: 4410, weeks: 48, need: ["irade", 5] }],
      card: "On ikiyle bir arası küçük bir şehri doyuracaksın. Birden sonra o şehrin bulaşığı var. Yemek bizden, ilk molayı sen seç.",
      anlar: [
        an("yarim", "Aynı bürodan üç kişi, molaları onar dakika arayla başlıyor. Birlikte yemek istiyorlar. İlk gelenin önünde çorba çoktan yerini aldı.",
          ["Ana yemekleri sonuncuya göre çıkar", null, "İlk gelen iki kişilik ekmeği bitirdi. Üçünün de patatesi aynı anda tüttü.", "n3 m2"],
          ["Eliza’yla üç küçük tabak hazırla", ["zihin", 4], "Her molanın başına bir tabak denk geldi. Salata bittiğinde üçünün de sandalyeleri doluydu.", "n6 a3", "Sonuncunun molası kaydı. Salatayı kutuya aldın.", "n-1 e-2"]),
        an("ceket", "Bir inşaatçı reflektörlü yeleğini çıkardı. “Şurada asabilir miyim?” Askıda aynı yelekten on tane var. Birine bir de kravat takılmış.",
          ["Askılara masa numarası bağla", ["irade", 4], "Yelekler sırayla sahiplerini buldu. Kravatın sahibi öğleden sonra görüşmeye gidecekmiş.", "n6 i2", "İki masa birleşince numaralar karıştı. Eliza ceplerindeki eldivenlerden tanıdı.", "n-1 a-1"],
          ["Kendi askından yer aç", null, "Yeleği senin beyaz gömleğinle yan yana astınız. “İş değiştirirsek uzak sayılmayız.”", "n3 m2"]),
        an("yemek", "Kapıya her çarşamba gelen adam, bugün öğle menüsünü okuyup geri döndü. Pan Marian, “Salı mı bugün?” diye seslendi.",
          ["Adamı yakalayıp ne aradığını sor", ["sokak", 4], "“Annemin yaptığı gibi arpa çorbası olurdu.” Pan Marian tencereyi gösterdi. Tahta dünden kalmış.", "n6 b3", "Trafik ışığını kaçırdın. Adam hanın kapısından içeri girdi.", "n-1 e-3"],
          ["Tencereyle menüyü karşılaştır", null, "Eksik satırı tebeşirle yazdın. Adam geri geldi. “İçeriden arpa kokusu geliyordu zaten.”", "n3 e-1"]),
        an("mahsup", "Kurye on sekiz öğle yemeği almış. Eliza fişte on yedi isim gösteriyor. Bir paket diğerlerinden hafif.",
          ["Siparişi veren büroyu ara", null, "“Bir tane de kuryeye demiştim.” Adam kapıda paketini iki eliyle tuttu.", "n3 i2"],
          ["Kutulardaki harfleri eşleştir", ["zihin", 4], "Biri tek kişilik menünün tatlısını ayrı istemiş. Kutuları birleştirdin.", "n6 a2", "İki kişi aynı baş harfleri taşıyor. Tekrar liste çıkardın.", "n-1 e-2"]),
      ],
    },
    {
      id: "wol.makine", way: "zanaat", name: "İki Rulman", at: "İki Rulman’da", x: 9.5, y: 20.5, boss: "wol.brunon", mate: "wol.matylda",
      from: hm(7), to: hm(15), days: SIX, tired: 37, open: 35,
      rungs: [{ title: "Tamirci çırağı", pay: 2790, weeks: 0 }, { title: "Makine kalfası", pay: 3580, weeks: 19, need: ["zihin", 4] }, { title: "Bakım ustası", pay: 4580, weeks: 55, need: ["irade", 5] }],
      card: "Eski atölyeler taşınırken sandıklardan her gün yeni bir parça çıkıyor. Ne olduğunu anlamak için Matylda’ya, kimin olduğunu anlamak için Pan Brunon’a sor.",
      anlar: [
        an("kayip", "Döküm gövdeli bir el değirmeni geldi. Üstünde pirinç bir levha var. Adres hâlâ duruyor ama şimdi o adreste cam bir kule var.",
          ["Eski teslim defterlerinde ara", ["irade", 4], "Aynı adresin karşısında bir telefon numarası buldun. Arayan üçüncü kişiydin. Adam hepsini geri alacakmış.", "n6 b3", "Defterler sokak adına göre değil, makinenin rengine göreymiş. Baştan başladın.", "n-1 e-3"],
          ["Matylda’dan üretim yılını öğren", null, "Yılı duyunca Pan Brunon başını kaldırdı. “Bende de vardı. Kutusu yukarıda.”", "n3 a2"]),
        an("resim", "Matylda’nın müşteriye yolladığı fotoğrafa cevap geldi. “Benim makinenin kolu soldaydı.” Tezgâhta kol sağda, fişte el yazısı silik.",
          ["Fotoğraftaki harflere bak", ["zihin", 4], "Levhayı tersten okudun. Fotoğraf aynadaki gibi çıkmış. Matylda bir daha çekti.", "n6 a3", "Tek okunur harf O. Müşteriyi yeniden aradınız.", "n-1 e-2"],
          ["Müşterinin gelmesini bekle", null, "Adam makinenin öbür tarafına geçti. “Hah, böyle bakınca tamam.”", "n3 m2"]),
        an("masa", "Eski bir ustanın masası satışa çıkmış. Pan Brunon şerit metreyi uzattı. “Buraya sığarsa benim.” Masanın üstü iki metre, kapı bir karış dar.",
          ["Sökülüp sökülmediğini sahibine sor", null, "“O kapıdan buraya kim getirdi sanıyorsunuz?” Parçaları gösterdi. Pan Brunon fiyat sormaya geçti.", "n3 b2"],
          ["İkinci girişi ölçmeye git", ["beden", 4], "Kasaları çekince iki kanatlı bir kapı çıktı. Masanın yanında taburesi de sığacak.", "n6 e-3", "Kasaların arkasında duvar varmış. Geçit yıllar önce kapanmış.", "n-1 e-4"]),
        an("dinle", "Bir kadın arızayı anlatırken üç ayrı ses çıkardı. Matylda ilk ikisini not etti. Üçüncüde Pan Brunon da tezgâhın altından çıktı.",
          ["Son sesi bir daha tarif ettir", ["karizma", 5], "“Üçüncüsü kocamın sesi. Her çalıştırışta yine mi diye söylenir.” İki sesle yetindiniz.", "n6 m3", "Kadının sesi kısıldı. Suyu getirene kadar Matylda fişi bitirdi.", "n-1 e-2"],
          ["Hangi sesin önce kesildiğini sor", null, "“Sıra hep aynı. Önce tıkırtı kesilir.” Matylda müşteriyi dinleyip cihazı teslim aldı.", "n3 a2"]),
      ],
    },
    {
      id: "wol.kasa", way: "depo", name: "Hala Mirowska", at: "Hala Mirowska’da", x: 113.5, y: 9.5, boss: "wol.janina", mate: "wol.emilian",
      from: hm(6), to: hm(14), days: SIX, tired: 43, open: 57,
      rungs: [{ title: "Hal işçisi", pay: 2680, weeks: 0 }, { title: "Mal kabul görevlisi", pay: 3280, weeks: 15, need: ["beden", 4] }, { title: "Dağıtım sorumlusu", pay: 4140, weeks: 46, need: ["zihin", 5] }],
      card: "Halde altıyı çeyrek geçe günün yarısı bitti sanırsın. Sonra çiçek kasaları gelir. Pani Janina ilk çayı sayı tutunca koyar.",
      anlar: [
        an("dereotu", "Bir bağ dereotu isteyen kadının peşinden beş lokantacı girdi. Emilian ipi kesmeden önce sana baktı. “Hangi boy bağ?”",
          ["Ev için olanları ayrı diz", null, "Kadın küçüğünden iki tane aldı. “Birini komşuyla bölüşürüz.”", "n3 a2"],
          ["Lokantaların siparişini kasadan ayır", ["zihin", 4], "En alttaki beş deste tam denk geldi. Emilian sana kuru bir önlük getirdi.", "n6 a3", "Dördüncü lokanta iki kat istemiş. Bütün ipleri yeniden çözdün.", "n-1 e-3"]),
        an("kova", "Çiçek sırasına yirmi kova geldi. Pani Janina on dokuz boş yer saydı. Bir kovanın üstüne fiyonk bağlanmış.",
          ["Sevk kâğıdının arkasına bak", ["zihin", 4], "“Bugün ilk iş günü. Anneme.” Kova, karşı sırada tezgâh açan kadına gidiyor.", "n6 i2", "Kâğıt ıslanmış. Fiyongu gören üç satıcı da kendi tezgâhını işaret etti.", "n-1 e-2"],
          ["Fiyonklu kovayı Pani Janina’ya götür", null, "“Beni buraya getiren de böyle bir kovaydı.” Çiçekçiyi arayıp fazlayı haber verdi.", "n3 b2"]),
        an("elma", "Emilian’ın istifinde üç elma kasası yüksek kalmış. Arka sıradan bir ses geliyor. “Ben müşterimi göremedikten sonra bu elmayı kim alacak?”",
          ["Sırayı iki yana yay", ["beden", 5], "Geçidi açık bıraktın. Arkadaki kadın eliyle bir elma işaret etti. “İşte onu ben alırım.”", "n6 i2 e-2", "Bir sıra daha kasa geldi. Depoya iki yol yaptın.", "n-1 e-4"],
          ["Önce üsttekileri sevke ayır", null, "Emilian iki kasayı taşıdı. Üçüncünün arkasından kadının gözleri göründü.", "n3 a2 e-2"]),
        an("ad", "Sabahın son irsaliyesinde bir teslim adresi var. “Büyük saatin altı.” Pani Janina gözlüğünü taktı. “Bu yazıyı bir yerden tanıyorum.”",
          ["Şoförün aklında kalanı sor", ["sokak", 4], "“Bir de kapıda iki aslan var.” Pani Janina başını salladı. “Senin dayın yine dükkânı taşımış.”", "n6 b2", "“Yolu bulsam tarif ederim.” Adres doğrulanana kadar bekledin.", "n-1 e-2"],
          ["Satıcıya açık adres yazdır", null, "Bu sefer posta kodunu bile ekledi. Altına yine büyük saatin altı yazmış.", "n3 m2"]),
      ],
    },
  ],
  gunu: {
    ad: "Kulelerin arasındaki buz", ay: 1, gun: 21, from: hm(16), to: hm(21), x: 62, y: 17, r: 7, moral: 8,
    etiket: "Buzda ilk turu dene",
    anlat: "Meydanda patenleri bağladın. Kenarlıktan elini çekince karşıdaki ofisin ışıkları kaydı.",
    soz: "İşe her sabah senden önce gelen adamı gördün. Bugün ilk kez sen onu geçtin.",
  },
};

export const semt: Semt = {
  ...yer, ...halk(HALK, yer.plan, yer.kapilar), kediler: KEDILER, evSahibi: EV_SAHIBI, yolda: YOLDA, soylenti: SOYLENTI, sohbet: SOHBET, hikayeler: HIKAYELER,
};
