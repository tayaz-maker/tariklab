// MOKOTÓW · Yurt odası bir kişilik. Çarşamba akşamları dokuz kişilik.
// Yön: Üstte Rakowiecka boyunca batıdan doğuya gidilir. Kampüsün kuzeyindeki Pole Mokotowskie iç avluya alındı. Alt yol Służewiec'ten doğuya çıkar, Puławska'da kuzeye kıvrılır.
// Sıra: Rakowiecka > SGH ana bina > al. Niepodległości > Biblioteka SGH / Wołoska > Domaniewska > Puławska > Królikarnia > Gołębnik > Morskie Oko > Pałac Szustra
// Tanınan: Rakowiecka, Sanktuarium św. Andrzeja Boboli, Pole Mokotowskie, aleja Niepodległości, SGH, Biblioteka SGH, Służewiec, Domaniewska, Puławska, Królikarnia, Park Morskie Oko, Gołębnik, Pałac Szustra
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
import { EV_SAHIBI, HALK, KEDILER, SOHBET, SOYLENTI, YOLDA } from "./mokotow.halk.ts";
import { HIKAYELER } from "./mokotow.hikayeler.ts";
import { MEKANLAR } from "./mokotow.mekanlar.ts";
import { MULK } from "./mokotow.mulk.ts";
import { YAPILAR } from "./mokotow.yapilar.ts";

const yer: Omit<Semt, "kisiler" | "kadinlar" | "bekar" | "own" | "bio" | "kediler"> = {
  on: "mok.",
  plan: {
    sea: false,
    ground: [
      [2, 9, 118, 13, "COBBLE"], [2, 20, 118, 24, "COBBLE"],
      [2,13,118,20,"ALLEY"], [0,24,120,26,"COBBLE"], [50,13,65,20,"GRASS"], [97,13,104,20,"GRASS"],
    ],
    // Leave the three spare houses and the school entrance free.
    buildings: [
      { id: "mok.karakol", name: "Rakowiecka Karakolu", x0: 1, y0: 3, x1: 7, y1: 9, floors: 3 },
      { id: "mok.buk", name: "Kayın Evi", x0: 7, y0: 3, x1: 13, y1: 9, floors: 3, res: [10, 9] },
      { id: "mok.kosciol", name: "Sanktuarium św. Andrzeja Boboli", x0: 13, y0: 3, x1: 22, y1: 9, floors: 4 },
      { id: "mok.yurt", name: "Öğrenci Evi Sabah", x0: 22, y0: 3, x1: 30, y1: 9, floors: 5, res: [24, 9], venue: true, door: { out: [26, 9], in: [26, 8] } },
      { id: "mok.tamir", name: "Radyo Tamiri Lehim", x0: 30, y0: 3, x1: 36, y1: 9, floors: 2, res: [31, 9], venue: true, door: { out: [33, 9], in: [33, 8] } },
      { id: "mok.tugla", name: "Tuğla Kamienica", x0: 36, y0: 3, x1: 42, y1: 9, floors: 4, res: [37, 9], venue: true, door: { out: [39, 9], in: [39, 8] } },
      { id: "mok.firin", name: "Fırın Altı Buçuk", x0: 42, y0: 3, x1: 48, y1: 9, floors: 2, res: [44, 9], venue: true, door: { out: [45, 9], in: [45, 8] } },
      { id: "mok.sgh", name: "SGH Varşova Ekonomi Okulu", x0: 48, y0: 3, x1: 62, y1: 9, floors: 4, res: [55, 9] },
      { id: "mok.kutuphane", name: "SGH Kütüphanesi", x0: 62, y0: 3, x1: 72, y1: 9, floors: 4, res: [67, 9] },
      { id: "mok.tenis", name: "Tenis Kulübü Toprak", x0: 72, y0: 3, x1: 78, y1: 9, floors: 2, res: [73, 9], venue: true, door: { out: [75, 9], in: [75, 8] } },
      { id: "mok.brzoza", name: "Huş Apartmanı", x0: 78, y0: 3, x1: 84, y1: 9, floors: 4, res: [81, 9] },
      { id: "mok.sube", name: "Yeşil Merdiven İş Hanı", x0: 84, y0: 3, x1: 90, y1: 9, floors: 5, res: [85, 9], venue: true, door: { out: [87, 9], in: [87, 8] } },
      { id: "mok.kres", name: "Anaokulu Kirpi", x0: 90, y0: 3, x1: 96, y1: 9, floors: 3, res: [93, 9] },
      { id: "mok.bar", name: "Bar Çim Saat", x0: 96, y0: 3, x1: 102, y1: 9, floors: 2, res: [99, 9] },
      { id: "mok.eczane", name: "Kestane Eczanesi", x0: 102, y0: 3, x1: 108, y1: 9, floors: 3, res: [105, 9] },
      { id: "mok.klinik", name: "Mokotów Polikliniği", x0: 108, y0: 3, x1: 114, y1: 9, floors: 4, res: [111, 9] },
      { id: "mok.blok", name: "Puławska Bloğu", x0: 114, y0: 3, x1: 119, y1: 9, floors: 10, res: [116, 9] },
      { id: "mok.ofis", name: "Domaniewska Ofisleri", x0: 1, y0: 14, x1: 12, y1: 20, floors: 5, res: [7, 20] },
      { id: "mok.levha", name: "Büyük Levha Blok", x0: 12, y0: 14, x1: 18, y1: 20, floors: 7, res: [15, 20] },
      { id: "mok.market", name: "Market Kavanoz", x0: 18, y0: 14, x1: 24, y1: 20, floors: 3, res: [19, 20], venue: true, door: { out: [21, 20], in: [21, 19] } },
      { id: "mok.sutbari", name: "Süt Barı Kepçe", x0: 24, y0: 14, x1: 31, y1: 20, floors: 2, res: [25, 20], venue: true, door: { out: [27, 20], in: [27, 19] } },
      { id: "mok.bisiklet", name: "Bisikletçi Jant", x0: 31, y0: 14, x1: 37, y1: 20, floors: 2, res: [32, 20], venue: true, door: { out: [34, 20], in: [34, 19] } },
      { id: "mok.mulk", name: "Bisiklet Atölyesi", x0: 37, y0: 14, x1: 44, y1: 20, floors: 2, res: [40, 20] },
      { id: "mok.kahve", name: "Kafe Virgül", x0: 44, y0: 14, x1: 50, y1: 20, floors: 2, res: [45, 20], venue: true, door: { out: [47, 20], in: [47, 19] } },
      { id: "mok.muze", name: "Królikarnia", x0: 65, y0: 14, x1: 77, y1: 20, floors: 3, res: [71, 20] },
      { id: "mok.sosna", name: "Çam Konutu", x0: 77, y0: 14, x1: 83, y1: 20, floors: 4, res: [80, 20] },
      { id: "mok.yeni", name: "Yeni Site", x0: 83, y0: 14, x1: 89, y1: 20, floors: 3, res: [86, 20] },
      { id: "mok.gotyk", name: "Gołębnik", x0: 89, y0: 14, x1: 97, y1: 20, floors: 3 },
      { id: "mok.szuster", name: "Pałac Szustra", x0: 104, y0: 14, x1: 114, y1: 20, floors: 3 },
      { id: "mok.villa", name: "Bahçeli Villa", x0: 114, y0: 14, x1: 119, y1: 20, floors: 2, res: [116, 20] },
    ],
    odalar: [
      daire("mok.yurt", 23, 3),
      dukkan("tamir", 30, 3, 6, "elektrik"),
      dukkan("firin", 42, 3, 6, "shelf"),
      daire("mok.tugla", 36, 3),
      dukkan("tenis", 72, 3, 6, "giysi"),
      dukkan("sube", 84, 3, 6, "kutu"),
      bakkal(18, 14),
      lokanta(24, 14),
      dukkan("bisiklet", 31, 14, 6, "bisiklet"),
      cayOcagi(44, 14),
    ],
    props: [
      ["pump", 118, 19], ["bikes", 19, 24], ["crate", 2, 24, 1], ["tree", 2, 13, 1], ["tree", 12, 13, 2],
      ["tree", 22, 13, 3], ["tree", 28, 13, 0], ["tree", 43, 13, 1], ["tree", 49, 13, 2], ["tree", 60, 13, 3],
      ["tree", 74, 13, 0], ["tree", 82, 13, 1], ["tree", 90, 13, 2], ["tree", 103, 13, 3], ["tree", 117, 13, 0],
      ["tree", 50, 15, 1], ["tree", 51, 19, 2], ["tree", 64, 19, 3], ["tree", 97, 15, 0], ["tree", 101, 14, 1],
      ["tree", 102, 19, 2], ["tree", 98, 19, 3], ["planter", 43, 9, 0], ["planter", 103, 9, 1], ["planter", 24, 20, 2],
      ["fridge", 22, 3], ["shelf", 29, 3, 1], ["table", 23, 5], ["stool", 24, 5],
      ["rug", 32, 6], ["crate", 30, 7, 0], ["planter", 35, 8, 0], ["rug", 74, 6], ["crate", 72, 7, 1],
      ["planter", 77, 8, 1], ["rug", 86, 6], ["crate", 84, 7, 2], ["planter", 89, 8, 2],
    ],
    benches: [
      ["b0", 6, 24, "y"], ["b1", 17, 24, "y"], ["b2", 25, 24, "y"], ["b3", 29, 24, "y"], ["b4", 68, 24, "y"],
      ["b5", 76, 24, "y"], ["b6", 89, 24, "y"], ["b7", 110, 24, "y"],
    ],
    tables: [
      ["sofra0", "teaOut", "ttable", 46, 12, "x"], ["sofra1", "teaOut", "ttable", 48, 24, "x"],
    ],
    spots: [
      ["w.sebze", "work", 23.5, 20.5, 0, 1], ["w.bufe", "work", 58.5, 18.5, 0, 1],
      ["feed", "feed", 100.5, 17.5, 0, 1], ["meet0", "meet", 8.5, 12.5, 1, 0],
      ["meet1", "meet", 25.5, 12.5, -1, 0], ["meet2", "meet", 54.5, 18.5, 1, 0], ["meet3", "meet", 59.5, 14.5, -1, 0],
      ["meet4", "meet", 62.5, 17.5, 1, 0], ["meet5", "meet", 92.5, 12.5, -1, 0], ["meet6", "meet", 99.5, 17.5, 1, 0],
      ["meet7", "meet", 108.5, 12.5, -1, 0],
    ],
    solid: [[44, 24, 47, 25], [58, 24, 61, 25], [51, 14, 58, 17], [58, 16, 61, 17], [9, 24, 13, 25],
      [99, 15, 101, 16]],
    lamps: [
      [3, 12.9], [12, 12.9], [20, 12.9], [30, 12.9], [41, 12.9], [48, 12.9], [60, 12.9], [69, 12.9],
      [82, 12.9], [96, 12.9], [104, 12.9], [117, 12.9], [6, 23.9], [18, 23.9], [27, 23.9], [33.7, 23.9],
      [48, 23.9], [54.4, 23.9], [68, 23.9], [76, 23.9], [89, 23.9], [98, 23.9], [109, 23.9], [117, 23.9],
    ],
    services: [
      { id: "karakol", label: "Rakowiecka Karakoluna gir", x: 4, y: 9.5 },
      { id: "sube", label: "Şube · Yeşil Merdiven İş Hanı", x: 88.5, y: 6.5 },
      { id: "benzin", label: "Pompaya yanaş · Doğu çıkışı", x: 117.5, y: 20.5 },
      { id: "ibadet", label: "Sanktuarium św. Andrzeja Boboli · İbadet et", x: 17.5, y: 9.5 },
      { id: "berber", label: "Yeni Site Berberi · Tıraş ol", x: 86.5, y: 20.5 },
      { id: "eczane", label: "Kestane Eczanesi · İlaç al", x: 105.5, y: 9.5 },
      { id: "saglik", label: "Mokotów Polikliniği · Muayene ol", x: 111.5, y: 9.5 },
      { id: "terzi", label: "Puławska Terzisi · Ölçü ver", x: 116.5, y: 9.5 },
      { id: "atm", label: "Bankamatik · İş hanı", x: 88.5, y: 9.5 },
      { id: "atm", label: "Bankamatik · Wołoska", x: 18.5, y: 20.5 },
    ],
    homes: ["mok.yurt", "mok.tugla", "mok.tugla", "mok.tugla", "mok.tugla"],
    bins: [[14, 12], [27, 12], [62, 12], [108, 12], [16, 24], [71, 24], [108, 24]],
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
    naps: [[52.5, 18.5], [59.5, 14.5], [96.5, 12.5], [61.5, 18.5], [99.5, 18.5]],
    hours: {
      cay: [450, 960], bakkal: [360, 1200], lokanta: [420, 960],
      "mok.tamir": [540, 1020], "mok.tenis": [480, 1020], "mok.sube": [480, 1200], "mok.market": [360, 1200],
      "mok.sutbari": [420, 960], "mok.kahve": [450, 960], "mok.bisiklet": [600, 1080], "mok.firin": [390, 720],
    },
    boxes: [
      { id: "mok.bankamatik", ad: "Bankamatiğin", x: 88.5, y: 9, yon: 0, r: 3.4, kimin: "" },
      { id: "mok.goz", ad: "Şubenin üst katındaki büronun", x: 85.4, y: 9, yon: 0, r: 4, kimin: "" },
      { id: "mok.durakgoz", ad: "Durağın yanındaki direğin", x: 51.1, y: 23.85, yon: 2, r: 3.8, kimin: "" },
    ],
    names: [
      [1, 9, 33, 13, "Rakowiecka"], [33, 9, 48, 13, "Yurt önü"], [48, 9, 62, 13, "Aleja Niepodległości"],
      [62, 9, 96, 13, "Rakowiecka"], [96, 9, 119, 13, "Puławska"], [50, 13, 65, 20, "Pole Mokotowskie"],
      [1, 20, 19, 26, "Służewiec · Domaniewska"], [19, 20, 32, 26, "Wołoska"], [32, 20, 50, 26, "Domaniewska"],
      [50, 20, 65, 26, "Aleja Niepodległości"], [65, 20, 97, 26, "Puławska"], [97, 13, 114, 26, "Park Morskie Oko"],
      [0, 0, 120, 36, "Mokotów"],
    ],
    park: { arabalar: [[23, 23.35, 0], [35, 23.1, 0], [78, 23.15, 0], [112.6, 23.1, 0]], motorlar: [[27, 12.5, 0], [99.5, 12.5, 0], [88, 23.4, 0]] },
    trafik: [[8, 15, 11, 1], [79, 14, 11, 1]],
    look: {
      houses: {
        "mok.karakol": { wall: "#c0d5e9", trim: "#fff3da", roof: "flat", top: "#416499", sign: ["POLICJA", "#123b90", "#fffdf5"], goods: "plain" },
        "mok.buk": { wall: "#e4c99e", trim: "#fff3da", roof: "flat", top: "#906452", sign: ["BUK", "#334669", "#ffeabb"], balcony: true, shutter: "#906452" },
        "mok.kosciol": { wall: "#a98c7e", trim: "#fff3da", roof: "flat", top: "#553948", anit: "kosciol" },
        "mok.yurt": { wall: "#ddd4bf", trim: "#fff3da", roof: "flat", top: "#766977", anit: "akademik" },
        "mok.tamir": { wall: "#b8a999", trim: "#fff3da", roof: "tile", top: "#744e4e", sign: ["RADIO", "#324352", "#ffd395"], awning: ["#744e4e", "#fff3da"], goods: "makine" },
        "mok.tugla": { wall: "#e3b480", trim: "#fff3da", roof: "flat", top: "#994f44", sign: ["POKÓJ", "#6c3952", "#ffecd2"], balcony: true, shutter: "#994f44" },
        "mok.firin": { wall: "#d5cfcd", trim: "#fff3da", roof: "tile", top: "#767687", sign: ["PIEKARNIA", "#4a3461", "#fbe1f1"], awning: ["#767687", "#fff3da"], goods: "bread", chimney: true },
        "mok.sgh": { wall: "#c6ccaa", trim: "#fff3da", roof: "flat", top: "#585965", anit: "sgh" },
        "mok.kutuphane": { wall: "#cfada5", trim: "#fff3da", roof: "tile", top: "#5f5363", anit: "biblioteka" },
        "mok.tenis": { wall: "#bbcbd1", trim: "#fff3da", roof: "tile", top: "#415974", sign: ["TENIS", "#264565", "#aef4ff"], goods: "cloth" },
        "mok.brzoza": { wall: "#e4c99e", trim: "#fff3da", roof: "flat", top: "#906452", sign: ["BRZOZA", "#334669", "#ffeabb"], balcony: true, shutter: "#906452" },
        "mok.sube": { wall: "#a98c7e", trim: "#fff3da", roof: "flat", top: "#553948", sign: ["BIURA", "#6e2f3e", "#fff8cd"], goods: "plain" },
        "mok.kres": { wall: "#ddd4bf", trim: "#fff3da", roof: "tile", top: "#766977", sign: ["JEŻ", "#34304c", "#ffe3a1"], goods: "stars" },
        "mok.bar": { wall: "#b8a999", trim: "#fff3da", roof: "tile", top: "#744e4e", sign: ["TRAWA", "#324352", "#ffd395"], awning: ["#744e4e", "#fff3da"], goods: "tea", chimney: true },
        "mok.eczane": { wall: "#b7ddd7", trim: "#fff3da", roof: "flat", top: "#378b91", sign: ["APTEKA", "#fbffff", "#188566"], awning: ["#2e9556", "#fff3da"], goods: "drug" },
        "mok.klinik": { wall: "#d5cfcd", trim: "#fff3da", roof: "flat", top: "#767687", sign: ["ZDROWIE", "#4a3461", "#fbe1f1"], goods: "plain" },
        "mok.blok": { wall: "#c6ccaa", trim: "#fff3da", roof: "tile", top: "#585965", sign: ["NIĆ", "#154543", "#e7f9d5"], awning: ["#585965", "#fff3da"], goods: "cloth" },
        "mok.ofis": { wall: "#cfada5", trim: "#fff3da", roof: "flat", top: "#5f5363", anit: "mordor" },
        "mok.levha": { wall: "#bbcbd1", trim: "#fff3da", roof: "flat", top: "#415974", sign: ["BLOK 1", "#264565", "#aef4ff"], balcony: true, shutter: "#415974" },
        "mok.market": { wall: "#e4c99e", trim: "#fff3da", roof: "tile", top: "#906452", sign: ["SŁOIK", "#334669", "#ffeabb"], awning: ["#906452", "#fff3da"], goods: "food", chimney: true },
        "mok.sutbari": { wall: "#a98c7e", trim: "#fff3da", roof: "tile", top: "#553948", sign: ["ŁYŻKA", "#6e2f3e", "#fff8cd"], awning: ["#553948", "#fff3da"], goods: "food", chimney: true },
        "mok.bisiklet": { wall: "#ddd4bf", trim: "#fff3da", roof: "flat", top: "#766977", sign: ["ROWER", "#34304c", "#ffe3a1"], goods: "tools" },
        "mok.mulk": { wall: "#b8a999", trim: "#fff3da", roof: "tile", top: "#744e4e", anit: "mulk" },
        "mok.kahve": { wall: "#e3b480", trim: "#fff3da", roof: "tile", top: "#994f44", sign: ["PRZECINEK", "#6c3952", "#ffecd2"], awning: ["#994f44", "#fff3da"], goods: "tea", chimney: true },
        "mok.muze": { wall: "#d5cfcd", trim: "#fff3da", roof: "tile", top: "#767687", anit: "krolikarnia" },
        "mok.sosna": { wall: "#c6ccaa", trim: "#fff3da", roof: "flat", top: "#585965", sign: ["SOSNA", "#154543", "#e7f9d5"], balcony: true, shutter: "#585965" },
        "mok.yeni": { wall: "#cfada5", trim: "#fff3da", roof: "flat", top: "#5f5363", sign: ["WŁOS", "#923951", "#fff6df"], awning: ["#5f5363", "#fff3da"], goods: "hair", balcony: true },
        "mok.gotyk": { wall: "#bbcbd1", trim: "#fff3da", roof: "flat", top: "#415974", anit: "gotyk" },
        "mok.szuster": { wall: "#e4c99e", trim: "#fff3da", roof: "tile", top: "#906452", anit: "szuster" },
        "mok.villa": { wall: "#a98c7e", trim: "#fff3da", roof: "tile", top: "#553948", sign: ["WILLA", "#6e2f3e", "#fff8cd"], shutter: "#117456", balcony: true },
      },
      floors: {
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
        ...YAPILAR,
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

      levhalar: [["SŁUŻEWIEC", "OFİSLERİ"], ["DOMANIEWSKA", "CADDESİ"], ["WOŁOSKA", "YOLU"], ["RAKOWIECKA", "SOKAĞI"],
        ["BİSİKLET", "YOLU"], ["POLE", "MOKOTOWSKIE"], ["ALEJA", "NIEPODLEGŁOŚCI"], ["KRÓLIKARNIA", "PARKI"],
        ["PUŁAWSKA", "CADDESİ"], ["GOŁĘBNIK", "KAPISI"], ["MORSKIE", "OKO"], ["PAŁAC", "SZUSTRA"]],
      yazilar: { bufe: "PRASA" },
      decor: [
        { k: "sundurma", x: 43.85, y: 25 }, { k: "merdiven", x: 57.85, y: 25 }, { k: "staw", x: 50.4, y: 17.6 },
        { k: "koc", x: 53.5, y: 19.8 }, { k: "serwis", x: 36.6, y: 24.95 }, { k: "stol", x: 98.6, y: 16.5 },
        { k: "sebze", x: 22.72, y: 20.9 }, { k: "kioskm", x: 58.1, y: 17 }, { k: "busik", x: 8.55, y: 25 }, { k: "levha", x: 4.5, y: 25, a: 0 },
        { k: "levha", x: 14.5, y: 25, a: 1 }, { k: "levha", x: 23, y: 25, a: 2 }, { k: "levha", x: 31.5, y: 25, a: 3 },
        { k: "levha", x: 42.1, y: 25, a: 4 }, { k: "levha", x: 51.5, y: 25, a: 5 }, { k: "levha", x: 62.5, y: 25, a: 6 },
        { k: "levha", x: 73, y: 25, a: 7 }, { k: "levha", x: 84, y: 25, a: 8 }, { k: "levha", x: 93.5, y: 25, a: 9 },
        { k: "levha", x: 106, y: 25, a: 10 }, { k: "levha", x: 114, y: 25, a: 11 }, { k: "flowers", x: 5, y: 25, a: 0 },
        { k: "flowers", x: 34, y: 25, a: 1 }, { k: "flowers", x: 90, y: 25, a: 2 }, { k: "flowers", x: 112, y: 25, a: 0 },
        { k: "pot", x: 7.24, y: 9.64, a: 0 }, { k: "notice", x: 36.24, y: 9.64, a: 1 }, { k: "board", x: 72.24, y: 9.64, a: 0 },
        { k: "pot", x: 84.24, y: 9.64, a: 1 }, { k: "pot", x: 96.24, y: 9.64, a: 0 }, { k: "notice", x: 108.24, y: 9.64, a: 1 },
        { k: "board", x: 18.24, y: 20.64, a: 0 }, { k: "pot", x: 31.24, y: 20.64, a: 1 }, { k: "pot", x: 44.24, y: 20.64, a: 0 },
        { k: "notice", x: 77.24, y: 20.64, a: 1 }, { k: "board", x: 114.24, y: 20.64, a: 0 },
      ],
      flags: [[26, 25.5, 3, "isik"], [99, 25.5, 3, "isik"]],
      birds: [100, 17],
      short: {
        "mok.karakol": "Karakol", "mok.buk": "Buk", "mok.kosciol": "Kilise", "mok.yurt": "Yurt",
        "mok.tamir": "Radyo", "mok.tugla": "Kamienica", "mok.firin": "Fırın", "mok.sgh": "SGH",
        "mok.kutuphane": "Kütüphane", "mok.tenis": "Kort", "mok.brzoza": "Brzoza", "mok.sube": "Han",
        "mok.kres": "Kreş", "mok.bar": "Bar", "mok.eczane": "Eczane", "mok.klinik": "Klinik",
        "mok.blok": "Blok", "mok.ofis": "Mordor", "mok.levha": "Levha", "mok.market": "Market",
        "mok.sutbari": "Süt barı", "mok.bisiklet": "Jant", "mok.mulk": "Atölye", "mok.kahve": "Kafe",
        "mok.muze": "Müze", "mok.sosna": "Sosna", "mok.yeni": "Site", "mok.gotyk": "Kule",
        "mok.szuster": "Saray", "mok.villa": "Villa",
      },
      labels: [[7, 22, "Mordor"], [26, 11, "Yurt"], [55, 11, "SGH"], [60, 16, "Çim"],
        [71, 22, "Królikarnia"], [103, 19, "Morskie Oko"]],
    },
  },
  mekanlar: MEKANLAR, mulk: MULK,
  kapilar: [
    { tur: "durak", ad: "Pole Mokotowskie · Rakowiecka", x: 47.5, y: 23.55 },
    { tur: "metro", ad: "Pole Mokotowskie · M1", x: 56.5, y: 24.5 },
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
    yer: "arka sahanlık", tayfa: "Geç Kalanlar", reis: "Tek Kollu Saat", renk: "#634c88", at: [95.5, 11.5], kuvvet: 3,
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
      id: "mok.tabak", way: "hizmet", name: "Süt Barı Kepçe", at: "Süt Barı Kepçe’de", x: 27.5, y: 20.5, boss: "mok.dariusz", mate: "mok.wiesia",
      from: hm(7), to: hm(16), days: SIX, tired: 35, eats: true, open: 54,
      rungs: [{ title: "Mutfak yardımcısı", pay: 2940, weeks: 0 }, { title: "Aşçı", pay: 3420, weeks: 14, need: ["irade", 4] }, { title: "Mutfak şefi", pay: 4190, weeks: 48, need: ["zihin", 5] }],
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
      id: "mok.jant", way: "zanaat", name: "Bisikletçi Jant", at: "Bisikletçi Jant’ta", x: 34.5, y: 20.5, boss: "mok.michal", mate: { name: "Kalfa", look: { skin: 1, hair: 4, style: 2, top: 9, bottom: 2, build: 0, extra: 8 } },
      from: hm(10), to: hm(18), days: SIX, tired: 33, open: 42, small: true,
      rungs: [{ title: "Bisikletçi çırağı", pay: 2630, weeks: 0 }, { title: "Atölye ustası", pay: 3550, weeks: 16, need: ["zihin", 4] }, { title: "Servis sorumlusu", pay: 4380, weeks: 50, need: ["beden", 5] }],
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
      id: "mok.sefer", way: "hizmet", name: "Mordor Ofis Servisi", at: "Domaniewska Ofisleri’nde", x: 7.5, y: 20.5, boss: { name: "Sefer amiri", look: { skin: 0, hair: 3, style: 3, top: 4, bottom: 1, build: 2, extra: 32 } }, mate: "mok.grzegorz",
      from: hm(5, 30), to: hm(13, 30), days: SIX, tired: 35, open: 46,
      rungs: [{ title: "Servis görevlisi", pay: 2620, weeks: 0 }, { title: "Sefer sorumlusu", pay: 3280, weeks: 18, need: ["sokak", 4] }, { title: "Hareket amiri", pay: 4070, weeks: 52, need: ["irade", 5] }],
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
      id: "mok.cogal", way: "buro", name: "Kütüphane Kopya Odası", at: "SGH Kütüphanesi’nde", x: 67.5, y: 9.5, boss: "mok.gosia", mate: "mok.defne",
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
    ad: "Dünya Günü pikniği", ay: 6, gun: 4, from: hm(11), to: hm(17), x: 59, y: 16, r: 7, moral: 8,
    etiket: "Fidanı eve taşıyacak birini bul",
    anlat: "Göletin yanındaki şenlikte eline küçücük bir fidan verdiler. Yurt odasında iki kişisiniz. Ağaç üçüncü olacak.",
    soz: "Alt kattaki komşu camın önünde yer açtı. Sulama çizelgesine ikiniz de adınızı yazdınız.",
  },
};

export const semt: Semt = {
  ...yer, ...halk(HALK, yer.plan, yer.kapilar), kediler: KEDILER, evSahibi: EV_SAHIBI, yolda: YOLDA, soylenti: SOYLENTI, sohbet: SOHBET, hikayeler: HIKAYELER,
};
