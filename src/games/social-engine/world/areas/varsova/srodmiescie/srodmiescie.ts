// ŚRÓDMIEŚCIE · Paltonun iç cebinde bir sıra fişi, ötekinde bir çift sahne bileti.
// Yön: Üst yol Marszałkowska boyunca güneyden kuzeye uzanır. Altta Nowogrodzka'dan Aleje Jerozolimskie'ye çıkıp garın önünden doğuya gidilir. İki eksen Centrum'da katlanır.
// Sıra: Marszałkowska 3/5 > Politechnika > Plac Zbawiciela > Plac Konstytucji > Centrum > Chmielna / Centralna > Plac Defilad > Nowy Świat > rondo Charles'a de Gaulle'a > Muzeum Narodowe
// Tanınan: Marszałkowska, Politechnika Warszawska, Plac Zbawiciela, Plac Konstytucji, Warszawa Centralna, Aleje Jerozolimskie, Plac Defilad, Pałac Kultury i Nauki, Chmielna, Nowy Świat, Muzeum Narodowe, Centrum
// Kaynak: commons.wikimedia.org/wiki/File:Pałac_Kultury_i_Nauki_czerwiec_2016.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Warsaw,_Central_Railway_Station.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Gmach_Główny_Politechniki_Warszawskiej_2018.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Warszawa_-_Kościół_Najświętszego_Zbawiciela.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Ul._Marszałkowska_3-5,_Warszawa_%281%29.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Budynek_Teatru_Roma_2017.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Ulica_Chmielna_w_Warszawie_2015.JPG
// Kaynak: commons.wikimedia.org/wiki/File:Facade_NMW_01.jpg
// Kaynak: commons.wikimedia.org/wiki/File:Sztuczna_palma_rondo_gen._Charles%E2%80%99a_de_Gaulle%E2%80%99a_w_Warszawie.JPG
// Kaynak: warszawawiadomosci.pl/rozklady/linia/4
// Kaynak: www.mnw.art.pl/edukacja/archiwum/noc-muzeow-2017/
// Kaynak: nabory.kprm.gov.pl/mazowieckie/warszawa/starszy-specjalista%2C10774
// Kaynak: www.pw.edu.pl/kampus/gmach-glowny
// Kaynak: www.openstreetmap.org/#map=15/52.2298/21.0103
// Kaynak: pkin.pl/kontakt/
// Kaynak: commons.wikimedia.org/wiki/File%3AWarszawa_Centralna_train_station.01.jpg
// Kaynak: commons.wikimedia.org/wiki/File%3APL_Warsaw_Ko%C5%9Bci%C3%B3%C5%82_Naj%C5%9Bwi%C4%99tszego_Zbawiciela.jpg
// Kaynak: metro.waw.pl/metro-warszawskie/linia-m1/polaczenie-stacji-centrum-z-dworcami-pkp/
// Kaynak: bip.mnw.art.pl/
// Kaynak: trino.pttk.pl/images/trasy/w/9w17.pdf#page=1
// Kaynak: commons.wikimedia.org/wiki/File%3AUlica_Chmielna_w_Warszawie_2015.JPG
// Kaynak: blog.piloci.teatrroma.pl/kontakt-2/
import { hm } from "../../../../core/time.ts";
import { SIX, WEEK, an } from "../../../kisi.ts";
import { bakkal, cayOcagi, daire, dukkan, lokanta } from "../../../oda.ts";
import { halk } from "../../halk.ts";
import type { Semt } from "../../semt.ts";
import { EV_SAHIBI, HALK, KEDILER, SOHBET, SOYLENTI, YOLDA } from "./srodmiescie.halk.ts";
import { HIKAYELER } from "./srodmiescie.hikayeler.ts";
import { MEKANLAR } from "./srodmiescie.mekanlar.ts";
import { MULK } from "./srodmiescie.mulk.ts";
import { YAPILAR } from "./srodmiescie.yapilar.ts";

const yer: Omit<Semt, "kisiler" | "kadinlar" | "bekar" | "own" | "bio" | "kediler"> = {
  on: "srd.",
  plan: {
    sea: false,
    ground: [
      [2, 9, 118, 13, "COBBLE"], [2, 20, 118, 24, "COBBLE"],
      [2, 13, 118, 20, "COBBLE"], [0, 24, 120, 26, "COBBLE"],
      // Long street walls interrupted by recessed courts and the two squares on Marszałkowska.
      [7, 8, 15, 9, "PLAZA"], [26, 7, 35, 9, "PLAZA"], [27, 9, 34, 10, "PLAZA"],
      [40, 6, 47, 9, "PLAZA"], [43, 3, 44, 9, "ALLEY"], [38, 9, 53, 10, "PLAZA"],
      [73, 8, 82, 9, "COBBLE"], [82, 6, 91, 9, "ALLEY"], [83, 7, 85, 8, "GRASS"],
      [99, 7, 103, 9, "ALLEY"], [103, 8, 108, 9, "PLAZA"],
      // The theatre lane opens into the chestnut court. A second cut leads behind the photographer.
      [7, 17, 11, 20, "ALLEY"], [7, 18, 9, 19, "GRASS"], [11, 13, 13, 20, "PLAZA"],
      [21, 19, 33, 20, "PLAZA"], [78, 17, 83, 20, "ALLEY"], [81, 13, 83, 20, "PLAZA"],
      [83, 19, 89, 20, "ALLEY"], [78, 18, 79, 19, "GRASS"],
      // Keep the view from Centrum to the palace clear between the two planted edges.
      [57, 13, 71, 20, "PLAZA"], [59, 9, 73, 10, "PLAZA"],
      [57, 14, 58, 20, "GRASS"], [70, 14, 71, 20, "GRASS"], [57, 20, 71, 21, "PLAZA"],
      [95, 13, 102, 20, "PLAZA"], [96, 14, 100, 19, "GRASS"], [95, 15, 101, 18, "GRASS"],
      [112, 18, 115, 20, "ALLEY"],
    ],
    // Lipa, Wisła and Kasztan are reserved for the owner's residents.
    buildings: [
      { id: "srd.karakol", name: "Śródmieście Komiserliği", x0: 1, y0: 3, x1: 7, y1: 9, floors: 3, res: [4, 9] },
      { id: "srd.daire", name: "Yabancılar Dairesi", x0: 7, y0: 3, x1: 15, y1: 8, floors: 4, res: [11, 8] },
      { id: "srd.okul", name: "Politechnika", x0: 15, y0: 3, x1: 26, y1: 9, floors: 4, res: [20, 9] },
      { id: "srd.kosciol", name: "Kościół Najświętszego Zbawiciela", x0: 26, y0: 3, x1: 35, y1: 7, floors: 4 },
      { id: "srd.eczane", name: "Saray Eczanesi", x0: 35, y0: 3, x1: 40, y1: 9, floors: 3, res: [36, 9], venue: true, door: { out: [38, 9], in: [38, 8] } },
      { id: "srd.meydan", name: "Zbawiciel Evi", x0: 40, y0: 3, x1: 43, y1: 6, floors: 4, res: [41, 6] },
      { id: "srd.lipa", name: "Ihlamur Avlusu", x0: 44, y0: 3, x1: 47, y1: 6, floors: 4, res: [45, 6] },
      { id: "srd.mdm", name: "Marszałkowska Bloğu", x0: 47, y0: 3, x1: 53, y1: 9, floors: 5, res: [50, 9], venue: true, door: { out: [50, 9], in: [50, 8] } },
      { id: "srd.sube", name: "Bez Çanta İş Hanı", x0: 53, y0: 3, x1: 59, y1: 9, floors: 5, res: [54, 9], venue: true, door: { out: [56, 9], in: [56, 8] } },
      { id: "srd.saray", name: "Kültür ve Bilim Sarayı", x0: 59, y0: 3, x1: 73, y1: 9, floors: 5, res: [66, 9] },
      { id: "srd.kule", name: "On Beş Katlı Blok", x0: 73, y0: 3, x1: 82, y1: 8, floors: 15, res: [77, 8] },
      { id: "srd.cati", name: "Çatı Katı Evleri", x0: 82, y0: 3, x1: 87, y1: 6, floors: 4, res: [84, 6] },
      { id: "srd.wisla", name: "Vistül Pansiyonu", x0: 87, y0: 3, x1: 91, y1: 6, floors: 4, res: [89, 6] },
      { id: "srd.pasaz", name: "Chmielna Geçidi", x0: 91, y0: 3, x1: 99, y1: 9, floors: 4 },
      { id: "srd.kulup", name: "Kulüp Bodrum", x0: 99, y0: 3, x1: 103, y1: 7, floors: 2, res: [101, 7] },
      { id: "srd.nowy", name: "Nowy Świat Evi", x0: 103, y0: 3, x1: 108, y1: 8, floors: 4, res: [105, 8] },
      { id: "srd.saglik", name: "Merkez Polikliniği", x0: 108, y0: 3, x1: 111, y1: 9, floors: 3, res: [109, 9] },
      { id: "srd.sinema", name: "Sinema Fener", x0: 111, y0: 3, x1: 114, y1: 9, floors: 3, res: [112, 9] },
      { id: "srd.kitap", name: "Sahaf Sayfa Kırk", x0: 114, y0: 3, x1: 119, y1: 9, floors: 3, res: [115, 9], venue: true, door: { out: [116, 9], in: [116, 8] } },
      { id: "srd.market", name: "Gececi Market", x0: 1, y0: 14, x1: 7, y1: 20, floors: 3, res: [2, 20], venue: true, door: { out: [4, 20], in: [4, 19] } },
      { id: "srd.kasztan", name: "Kestane Avlusu", x0: 7, y0: 14, x1: 11, y1: 17, floors: 4, res: [9, 17] },
      { id: "srd.sahne", name: "Küçük Tiyatro Perde Arası", x0: 13, y0: 14, x1: 21, y1: 20, floors: 3, res: [17, 20] },
      { id: "srd.gar", name: "Merkez Garı", x0: 21, y0: 14, x1: 33, y1: 19, floors: 3, res: [27, 19] },
      { id: "srd.kahve", name: "Kafe Kadife", x0: 33, y0: 14, x1: 39, y1: 20, floors: 2, res: [34, 20], venue: true, door: { out: [36, 20], in: [36, 19] } },
      { id: "srd.terzi", name: "Terzi İlik", x0: 39, y0: 14, x1: 45, y1: 20, floors: 3, res: [40, 20], venue: true, door: { out: [42, 20], in: [42, 19] } },
      { id: "srd.avlu", name: "Avlulu Kamienica", x0: 45, y0: 14, x1: 51, y1: 20, floors: 5, res: [48, 20], venue: true, door: { out: [48, 20], in: [48, 19] } },
      { id: "srd.kebap", name: "Döner Kulesi", x0: 51, y0: 14, x1: 57, y1: 20, floors: 2, res: [52, 20], venue: true, door: { out: [54, 20], in: [54, 19] } },
      { id: "srd.sutbari", name: "Süt Barı Papatya", x0: 71, y0: 14, x1: 78, y1: 20, floors: 3, res: [72, 20], venue: true, door: { out: [74, 20], in: [74, 19] } },
      { id: "srd.ofis", name: "Cam Ofis Kulesi", x0: 78, y0: 14, x1: 81, y1: 17, floors: 5, res: [79, 17] },
      { id: "srd.mulk", name: "Avlu Fotoğrafçısı", x0: 83, y0: 14, x1: 89, y1: 19, floors: 2, res: [86, 19] },
      { id: "srd.votka", name: "Votka Barı Son Tramvay", x0: 89, y0: 14, x1: 95, y1: 20, floors: 3, res: [90, 20], venue: true, door: { out: [92, 20], in: [92, 19] } },
      { id: "srd.muze", name: "Muzeum Narodowe w Warszawie", x0: 102, y0: 14, x1: 112, y1: 20, floors: 4 },
      { id: "srd.otel", name: "Otel Meridyen", x0: 112, y0: 14, x1: 115, y1: 18, floors: 5, res: [113, 18] },
      { id: "srd.berber", name: "Yandan Ayır", x0: 115, y0: 14, x1: 119, y1: 20, floors: 3, res: [116, 20] },
    ],
    odalar: [
      dukkan("eczane", 35, 3, 5),
      daire("srd.mdm", 47, 3),
      dukkan("terzi", 39, 14, 6, "kumas"),
      dukkan("votka", 89, 14, 6),
      dukkan("sube", 53, 3, 6, "kutu"),
      dukkan("kitap", 114, 3, 5, "books"),
      bakkal(1, 14),
      cayOcagi(33, 14),
      daire("srd.avlu", 45, 14),
      dukkan("kebap", 51, 14, 6),
      lokanta(71, 14),
    ],
    props: [
      ["pump", 118, 19], ["bikes", 7, 24], ["crate", 33, 24, 1], ["tree", 2, 13, 0], ["tree", 14, 13, 1],
      ["tree", 23, 13, 2], ["tree", 39, 13, 3], ["tree", 48, 13, 0], ["tree", 57, 14, 1], ["tree", 70, 14, 2],
      ["tree", 79, 13, 3], ["tree", 86, 13, 0], ["tree", 102, 13, 1], ["tree", 111, 13, 2], ["tree", 117, 13, 3],
      ["planter", 96, 14, 0], ["tree", 100, 18, 1], ["planter", 40, 8, 0], ["planter", 104, 8, 1],
      ["planter", 7, 18, 1], ["planter", 78, 18, 2], ["planter", 83, 7, 0], ["planter", 46, 8, 1],
      ["planter", 57, 19, 2], ["planter", 70, 19, 2],
      ["rug", 55, 6], ["crate", 53, 7, 0], ["planter", 58, 8, 0], ["rug", 116, 6], ["books", 114, 7, 1],
      ["planter", 118, 8, 1], ["rug", 53, 17], ["crate", 51, 18, 2], ["planter", 56, 19, 2],
    ],
    benches: [
      ["mdm", 51, 10, "y"], ["b0", 5, 24, "y"], ["b1", 17, 24, "y"], ["b2", 25, 24, "y"], ["b3", 51, 24, "y"], ["b4", 72, 24, "y"],
      ["b5", 84, 24, "y"], ["b6", 101, 24, "y"], ["b7", 114, 24, "y"],
    ],
    tables: [
      ["sofra0", "teaOut", "ttable", 36, 24, "x"], ["sofra1", "teaOut", "ttable", 49, 12, "x"],
    ],
    spots: [
      ["w.busk", "work", 64.5, 15.5, 0, 1], ["w.halka", "work", 60.5, 18.5, 0, 1], ["w.corba", "work", 73.5, 11.5, 0, 1],
      ["w.cicek", "work", 38.5, 24.5, 0, 1], ["aud0", "aud", 63.5, 16.5, 1, 0], ["aud1", "aud", 65.5, 16.5, -1, 0],
      ["aud2", "aud", 64.5, 17.5, 0, -1], ["feed", "feed", 66.5, 18.5, 0, 1], ["meet0", "meet", 8.5, 12.5, 1, 0],
      ["meet1", "meet", 25.5, 12.5, -1, 0], ["meet2", "meet", 58.5, 15.5, 1, 0], ["meet3", "meet", 63.5, 14.5, -1, 0],
      ["meet4", "meet", 68.5, 17.5, 1, 0], ["meet5", "meet", 86.5, 12.5, -1, 0], ["meet6", "meet", 96.5, 18.5, 1, 0],
      ["meet7", "meet", 109.5, 12.5, -1, 0],
    ],
    solid: [[57, 24, 60, 25], [64, 24, 67, 25], [58, 16, 61, 17], [97, 17, 98, 18], [32, 12, 34, 13]],
    lamps: [
      [3, 12.9], [14, 12.9], [23, 12.9], [34, 12.9], [41, 12.9], [48, 12.9], [57, 12.9], [69, 12.9],
      [80, 12.9], [90, 12.9], [103, 12.9], [113, 12.9], [3, 23.9], [12, 23.9], [22, 23.9], [29, 23.9],
      [40, 23.9], [50, 23.9], [56, 23.9], [69, 23.9], [81, 23.9], [92, 23.9], [105, 23.9], [116, 23.9],
    ],
    services: [
      { id: "karakol", label: "Śródmieście Komiserliğine gir", x: 4, y: 9.5 },
      { id: "sube", label: "Şube · Bez Çanta İş Hanı", x: 57.5, y: 6.5 },
      { id: "benzin", label: "Pompaya yanaş · Aleje Jerozolimskie", x: 117.5, y: 20.5 },
      { id: "ibadet", label: "Kościół Najświętszego Zbawiciela · İbadet et", x: 30.5, y: 7.5 },
      { id: "berber", label: "Yandan Ayır · Tıraş ol", x: 116.5, y: 20.5 },
      { id: "eczane", label: "Saray Eczanesi · İlaç al", x: 36.5, y: 9.5 },
      { id: "saglik", label: "Merkez Polikliniği · Muayene ol", x: 109.5, y: 9.5 },
      { id: "terzi", label: "Terzi İlik · Ölçü ver", x: 40.5, y: 20.5 },
      { id: "atm", label: "Bankamatik · Marszałkowska", x: 54.5, y: 9.5 },
      { id: "atm", label: "Bankamatik · Gar çıkışı", x: 34.5, y: 20.5 },
    ],
    homes: ["srd.avlu", "srd.avlu", "srd.mdm", "srd.mdm", "srd.mdm"],
    bins: [[14, 12], [27, 12], [62, 12], [108, 12], [16, 24], [93, 24], [110, 24]],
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
    naps: [[58.5, 14.5], [65.5, 14.5], [96.5, 15.5], [67.5, 18.5], [99.5, 15.5]],
    hours: {
      cay: [540, 1020], bakkal: [0, 1440], lokanta: [420, 900],
      "srd.sube": [480, 1200], "srd.kitap": [660, 1140], "srd.market": [0, 1440], "srd.kahve": [540, 1020], "srd.kebap": [660, 1440], "srd.sutbari": [420, 900],
      "srd.eczane": [480, 960], "srd.terzi": [540, 1020], "srd.votka": [1020, 1440],
    },
    boxes: [
      { id: "srd.bankamatik", ad: "Bankamatiğin", x: 54.5, y: 9, yon: 0, r: 3.4, kimin: "" },
      { id: "srd.goz", ad: "Şubenin üst katındaki büronun", x: 54.4, y: 9, yon: 0, r: 4, kimin: "" },
      { id: "srd.durakgoz", ad: "Durağın yanındaki direğin", x: 64.1, y: 23.85, yon: 2, r: 3.8, kimin: "" },
    ],
    names: [
      [1, 8, 25, 13, "Marszałkowska"], [25, 7, 35, 13, "Plac Zbawiciela"], [35, 6, 59, 13, "Plac Konstytucji"],
      [59, 8, 76, 13, "Marszałkowska"], [76, 6, 119, 13, "Chmielna"], [57, 13, 71, 20, "Plac Defilad"],
      [1, 13, 21, 26, "Nowogrodzka"], [21, 13, 57, 26, "Aleje Jerozolimskie"], [57, 20, 71, 26, "Centrum"],
      [71, 13, 95, 26, "Aleje Jerozolimskie"], [95, 13, 102, 26, "Nowy Świat"], [102, 13, 119, 26, "Aleje Jerozolimskie"],
      [0, 0, 120, 36, "Śródmieście"],
    ],
    park: { arabalar: [[26, 23.1, 0], [37, 23.2, 0], [76, 23.2, 0], [88, 23.1, 0]], motorlar: [[24, 12.5, 0], [84, 12.5, 0.2], [112, 23.4, 0]] },
    trafik: [[9, 12, 22, 1], [98, 11, 22, 1]],
    hat: { yeni: true, duraklar: [[27.5, "Plac Zbawiciela"], [59.5, "Centrum"], [92.5, "Świętokrzyska"]], soz: "Cama buğuyla çizdiğin kalbi silecek sandın. Adam yanına bir tane daha çizdi." },
    look: {
      houses: {
        "srd.meydan": { wall: "#c9b487", trim: "#e8dfc8", roof: "flat", top: "#6a4a44", balcony: true },
        "srd.nowy": { wall: "#c9b487", trim: "#e8dfc8", roof: "tile", top: "#7c5548", sign: ["SKLEP", "#874140", "#fff0dd"], goods: "plain" },
        "srd.otel": { wall: "#9f9a94", trim: "#e8dfc8", roof: "flat", top: "#5c5a62", sign: ["HOTEL", "#143056", "#ffda80"], goods: "plain" },
        "srd.sinema": { wall: "#c28271", trim: "#f9c63b", roof: "flat", top: "#54405f", sign: ["KINO", "#642044", "#fff2ab"], awning: ["#782b47", "#ffc064"], goods: "plain" },
        "srd.karakol": { wall: "#c0d5e9", trim: "#fff3da", roof: "flat", top: "#416499", sign: ["POLICJA", "#123b90", "#fffdf5"], goods: "plain" },
        "srd.daire": { wall: "#c6ccaa", trim: "#fff3da", roof: "flat", top: "#585965", anit: "oturum" },
        "srd.okul": { wall: "#d5cfcd", trim: "#fff3da", roof: "flat", top: "#767687", anit: "politeknik" },
        "srd.kosciol": { wall: "#e3b480", trim: "#fff3da", roof: "flat", top: "#994f44", anit: "kosciol" },
        "srd.eczane": { wall: "#b7ddd7", trim: "#fff3da", roof: "tile", top: "#378b91", sign: ["APTEKA", "#fbffff", "#107645"], awning: ["#d32747", "#fff3da"], goods: "drug" },
        "srd.lipa": { wall: "#d0c4a8", trim: "#e8dfc8", roof: "flat", top: "#6a4a44", sign: ["LIPA", "#34304c", "#ffe3a1"], balcony: true, shutter: "#766977" },
        "srd.mdm": { wall: "#b7a98f", trim: "#e8dfc8", roof: "flat", top: "#6a4a44", sign: ["MDM", "#66443a", "#ffe1be"], balcony: true },
        "srd.sube": { wall: "#c9b487", trim: "#e8dfc8", roof: "flat", top: "#6a4a44", sign: ["BIURA", "#334669", "#ffeabb"], awning: ["#906452", "#fff3da"], goods: "plain" },
        "srd.saray": { wall: "#bbcbd1", trim: "#fff3da", roof: "tile", top: "#415974", anit: "saray" },
        "srd.kule": { wall: "#a8a59e", trim: "#e8dfc8", roof: "flat", top: "#5c5a62", sign: ["XV", "#923951", "#fff6df"], goods: "plain" },
        "srd.cati": { wall: "#c2a27c", trim: "#e8dfc8", roof: "tile", top: "#74504a", sign: ["PODDASZE", "#154543", "#e7f9d5"], balcony: true, shutter: "#585965" },
        "srd.wisla": { wall: "#d0c4a8", trim: "#e8dfc8", roof: "flat", top: "#74504a", sign: ["WISŁA", "#4a3461", "#fbe1f1"], balcony: true, shutter: "#767687" },
        "srd.pasaz": { wall: "#e3b480", trim: "#fff3da", roof: "tile", top: "#994f44", anit: "pasaz" },
        "srd.kulup": { wall: "#b8a999", trim: "#fff3da", roof: "tile", top: "#744e4e", sign: ["KLUB", "#324352", "#ffd395"], awning: ["#744e4e", "#fff3da"], goods: "plain" },
        "srd.saglik": { wall: "#ddd4bf", trim: "#fff3da", roof: "flat", top: "#766977", sign: ["MED", "#34304c", "#ffe3a1"], goods: "plain" },
        "srd.kitap": { wall: "#a98c7e", trim: "#fff3da", roof: "flat", top: "#553948", sign: ["KSIĄŻKI", "#6e2f3e", "#fff8cd"], goods: "books" },
        "srd.market": { wall: "#e4c99e", trim: "#fff3da", roof: "tile", top: "#906452", sign: ["SKLEP", "#334669", "#ffeabb"], awning: ["#906452", "#fff3da"], goods: "food", chimney: true },
        "srd.kasztan": { wall: "#b7a98f", trim: "#e8dfc8", roof: "flat", top: "#5c5a62", sign: ["KASZTAN", "#264565", "#aef4ff"], balcony: true, shutter: "#415974" },
        "srd.sahne": { wall: "#cfada5", trim: "#fff3da", roof: "flat", top: "#5f5363", anit: "teatr" },
        "srd.gar": { wall: "#c6ccaa", trim: "#fff3da", roof: "flat", top: "#585965", anit: "gar" },
        "srd.kahve": { wall: "#d5cfcd", trim: "#fff3da", roof: "tile", top: "#767687", sign: ["KAWA", "#4a3461", "#fbe1f1"], awning: ["#767687", "#fff3da"], goods: "tea", chimney: true },
        "srd.terzi": { wall: "#e3b480", trim: "#fff3da", roof: "flat", top: "#994f44", sign: ["IGŁA", "#6c3952", "#ffecd2"], goods: "cloth" },
        "srd.avlu": { wall: "#c2a27c", trim: "#e8dfc8", roof: "flat", top: "#74504a", sign: ["BRAMA", "#324352", "#ffd395"], balcony: true, shutter: "#744e4e" },
        "srd.kebap": { wall: "#cc9566", trim: "#ffe8bb", roof: "tile", top: "#994b3d", sign: ["KEBAB", "#943339", "#ffda72"], goods: "food", chimney: true },
        "srd.sutbari": { wall: "#a98c7e", trim: "#fff3da", roof: "tile", top: "#553948", sign: ["PAPATYA", "#6e2f3e", "#fff8cd"], awning: ["#553948", "#fff3da"], goods: "food", chimney: true },
        "srd.ofis": { wall: "#86bdc4", trim: "#fff3da", roof: "flat", top: "#906452", sign: ["BIURA", "#334669", "#ffeabb"], awning: ["#906452", "#fff3da"], goods: "plain" },
        "srd.mulk": { wall: "#bbcbd1", trim: "#fff3da", roof: "tile", top: "#415974", anit: "mulk" },
        "srd.votka": { wall: "#cfada5", trim: "#fff3da", roof: "tile", top: "#5f5363", sign: ["WÓDKA", "#923951", "#fff6df"], awning: ["#5f5363", "#fff3da"], goods: "tea", chimney: true },
        "srd.muze": { wall: "#c6ccaa", trim: "#fff3da", roof: "tile", top: "#585965", anit: "muze" },
        "srd.berber": { wall: "#d5cfcd", trim: "#fff3da", roof: "flat", top: "#767687", sign: ["FRYZJER", "#4a3461", "#fbe1f1"], awning: ["#767687", "#fff3da"], goods: "hair" },
      },
      floors: {
        "srd.eczane": ["#79ab94", "#a7c9b0"],
        "srd.mdm": ["#795644", "#614230"],
        "srd.votka": ["#472739", "#693858"],
        "srd.terzi": ["#66496f", "#9a789e"],
        "srd.sube": ["#78474e", "#915960"],
        "srd.kitap": ["#80a398", "#d7e6b6"],
        "srd.market": ["#ce8760", "#bb6d51"],
        "srd.kahve": ["#45587c", "#667990"],
        "srd.avlu": ["#894f4d", "#e5b581"],
        "srd.kebap": ["#7faca7", "#d5d9b3"],
        "srd.sutbari": ["#b08862", "#996449"],
      },
      tones: {
        walk: ["#cfcfce", "#dcd5cc", "#bfc0c5"], walkJ: "#9a9697", road: "#575865", roadD: "#4b4854",
        plaza: ["#ddc8ab", "#e9d8bc", "#d1cabf", "#d5c0ae"], plazaJ: "#9f8580",
        grass: ["#739763", "#7c9f69", "#9db06f"], alley: ["#c9977c", "#d5b49c", "#d6b29a"], alleyJ: "#99775e",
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
            ["blok", 2, 2, 62, 10, "#aa1e32"], ["harf", 9, 3, "CENTRUM", "#fffeca"],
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
      mozaik: [64, 16, 2.5, "isin"],
      levhalar: [["GÜNEY", "GİRİŞİ"], ["PLAC", "POLITECHNIKI"], ["DWORZEC", "CENTRALNY"], ["PLAC", "ZBAWICIELA"],
        ["PLAC", "KONSTYTUCJI"], ["MARSZAŁKOWSKA", "CADDESİ"], ["PLAC", "DEFILAD"], ["ALEJE", "JEROZOLIMSKIE"],
        ["CHMIELNA", "SOKAĞI"], ["NOWY", "ŚWIAT"], ["MUZEUM", "NARODOWE"], ["KÖPRÜ", "YOLU"]],
      yazilar: { bufe: "BUŁKI" },
      decor: [
        { k: "sundurma", x: 56.85, y: 25 }, { k: "merdiven", x: 63.95, y: 25 }, { k: "palma", x: 95.95, y: 18 },
        { k: "kiosk", x: 57.85, y: 17 }, { k: "neon", x: 89.6, y: 25 }, { k: "lawka", x: 66.1, y: 19 },
        { k: "zegar", x: 30.5, y: 24.8 }, { k: "rower", x: 16.2, y: 12.9 }, { k: "levha", x: 5.5, y: 25, a: 0 },
        { k: "levha", x: 15, y: 25, a: 1 }, { k: "levha", x: 25.5, y: 25, a: 2 }, { k: "levha", x: 34.5, y: 25, a: 3 },
        { k: "levha", x: 45, y: 25, a: 4 }, { k: "levha", x: 54, y: 25, a: 5 }, { k: "levha", x: 62.45, y: 25, a: 6 },
        { k: "levha", x: 74, y: 25, a: 7 }, { k: "levha", x: 85, y: 25, a: 8 }, { k: "levha", x: 96.5, y: 25, a: 9 },
        { k: "levha", x: 107.5, y: 25, a: 10 }, { k: "levha", x: 113.5, y: 25, a: 11 }, { k: "flowers", x: 5, y: 25, a: 0 },
        { k: "flowers", x: 39, y: 25, a: 1 }, { k: "flowers", x: 90, y: 25, a: 2 }, { k: "flowers", x: 112, y: 25, a: 0 },
        { k: "pot", x: 40.1, y: 6.64, a: 0 }, { k: "notice", x: 53.24, y: 9.64, a: 1 }, { k: "board", x: 73.24, y: 8.64, a: 0 },
        { k: "pot", x: 86.24, y: 6.64, a: 1 }, { k: "pot", x: 99.24, y: 7.64, a: 0 }, { k: "notice", x: 113.24, y: 9.64, a: 1 },
        { k: "board", x: 10.24, y: 17.64, a: 0 }, { k: "pot", x: 39.24, y: 20.64, a: 1 }, { k: "pot", x: 51.24, y: 20.64, a: 0 },
        { k: "notice", x: 80.24, y: 17.64, a: 1 }, { k: "board", x: 89.24, y: 20.64, a: 0 }, { k: "pot", x: 112.24, y: 18.64, a: 1 },
      ],
      flags: [[7, 25.5, 5, "isik"], [99, 25.5, 4, "fener"]],
      birds: [66, 18],
      short: {
        "srd.meydan": "Zbawiciel", "srd.nowy": "Nowy Świat", "srd.otel": "Otel", "srd.sinema": "Sinema",
        "srd.karakol": "Karakol", "srd.daire": "Oturum", "srd.okul": "Politeknik", "srd.kosciol": "Kilise",
        "srd.eczane": "Eczane", "srd.lipa": "Lipa", "srd.mdm": "MDM", "srd.sube": "Han",
        "srd.saray": "Saray", "srd.kule": "Blok", "srd.cati": "Çatı", "srd.wisla": "Wisła",
        "srd.pasaz": "Geçit", "srd.kulup": "Kulüp", "srd.saglik": "Klinik", "srd.kitap": "Kitap",
        "srd.market": "Bakkal", "srd.kasztan": "Kestane", "srd.sahne": "Sahne", "srd.gar": "Gar",
        "srd.kahve": "Kafe", "srd.terzi": "Terzi", "srd.avlu": "Avlu", "srd.kebap": "Döner",
        "srd.sutbari": "Süt barı", "srd.ofis": "Ofis", "srd.mulk": "Fotoğraf", "srd.votka": "Votka barı",
        "srd.muze": "Müze", "srd.berber": "Berber",
      },
      labels: [[11, 11, "Oturum"], [30, 11, "Zbawiciela"], [45, 11, "Konstytucji"], [28, 22, "Centralna"], [63, 16, "Defilad"],
        [84, 11, "Chmielna"], [98, 21, "Nowy Świat"], [107, 22, "Müze"]],
    },
  },
  mekanlar: MEKANLAR, mulk: MULK,
  kapilar: [
    { tur: "durak", ad: "Centrum · tramvay ve otobüs", x: 60.5, y: 23.55 },
    { tur: "metro", ad: "Centrum · M1", x: 68.5, y: 24.5 },
    { tur: "yaya", ad: "Nowy Świat · Stare Miasto", x: 116.5, y: 11.5 },
  ],
  imza: {
    yer: "Garın altından geçip sarayın saatine çıkarsın. Kaldırımla aranda üç kat var.",
    ses: "makas şakırtısı, tramvay çanı, avludan sokağa kaçan bir bas notası",
    hava: "ıslak yün ve tereyağında çevrilen soğan kokusu",
    gun: "öğlen süt barının önünde, gece paltonun fişini ararken kuyruk olur",
    gecim: "biri adını kâğıda sığdırmaya, biri kirasını zarfa koymaya çalışıyor",
  },
  bilir: ["heykel", "tramvay", "köprü"],
  ibadet: { hristiyan: "Kościół Najświętszego Zbawiciela" },
  karakol: {
    masa: "Görevli kayıp eldiven kutusunu açtı. “Sağ tekleri ayırdık. Sol daha gelmedi.”",
    cikis: "Tutanağın arasından bir vestiyer fişi düştü. Seninki değildi.",
  },
  kose: {
    yer: "arka avlu", tayfa: "Son Prova", reis: "Bordo Palto", renk: "#945370", at: [98.5, 11.5], kuvvet: 3,
    look: [{ skin: 3, hair: 3, style: 1, top: 3, bottom: 2, build: 1, extra: 1 }, { skin: 1, hair: 1, style: 3, top: 4, bottom: 1, build: 0, extra: 8 }],
    soz: {
      tanimaz: "Bordo paltolu adam duvara yaslandı. “Kimin provasına geldin?”",
      selam: [
        "Selam. Yine mi mesai?",
        "Sıra bize de gelir mi?",
        "Islak paltoyu oraya asma.",
      ],
      dost: [
        "Bir tabure de sana çekeyim.",
        "Gel. Şarkı bitmedi daha.",
        "Kahve sende, süt bende.",
      ],
      cay: "Şeker dibe çöktü. İkiniz de aynı anda fincanı çevirdiniz.",
      nobet: "Avluda dikildin. Sabah ilk tramvayı da kaçırdın.",
      yendi: "Adam faturayı katladı. “Bugünlük bu kadar.”",
      yenildi: "Bordo palto askıda kaldı. Kırılan camı cebinden ödedin.",
      senin: "Masanın üstünde iki soğuk fincan kaldı. Vardiyan gitti.",
      geldi: "Son Prova kepengi indirirken geri geldi.",
      aldi: "Bordo Palto, “Bir eksiği var mı?” diye sordu. Parayı saydın.",
    },
  },
  isler: [
    {
      id: "srd.kepce", way: "hizmet", name: "Süt Barı Papatya", at: "Süt Barı Papatya’da", x: 74.5, y: 20.5, boss: "srd.grazyna", mate: "srd.halina",
      from: hm(7), to: hm(14), days: SIX, tired: 34, eats: true, open: 53,
      rungs: [{ title: "Tezgâh yardımcısı", pay: 1720, weeks: 0 }, { title: "Sıcakçı", pay: 2050, weeks: 16, need: ["irade", 4] }, { title: "Mutfak sorumlusu", pay: 2900, weeks: 44, need: ["zihin", 5] }],
      card: "Süt barının küçük penceresinden koca bir öğle sırası doyuracaksın. Tepsiyi iki elle tut. Halina tabakları sayar, Grażyna kaşıkları.",
      anlar: [
        an("tahta", "Biri elinde bavul, pencereye eğildi. “Bar mleczny” yazısını gösterdi. “Bir bardak süt alacaktım. Herkesin önünde de mantı var.”",
          ["Sütü sor, pierogi tepsisini de göster", null, "İkisini de aldı. “Sütü bitirince bir tabak daha isteyebilir miyim?”", "n3 m2"],
          ["Halina’yla resimli menü çiz", ["zihin", 4], "Bavullu adam lahanayı ilk bakışta tanıdı. Halina altına Lehçesini yazdı.", "n6 a3", "Patatesle elmayı ayırana kadar pencereyi üç kere tıklattılar.", "n-2 e-2"]),
        an("kompot", "Tezgâhta bir sürahi komposto kalmış. Önündeki tepside altı boş bardak var. Halina eğilip saydı. “Kasada yedi tane sattım ben.”",
          ["Fişleri sırayla çağır", ["irade", 4], "Yedinci bardağı adam çoktan doldurmuş. Meyveleri kaşıkla avlıyordu.", "n6 i2", "İki kere aynı numarayı okudun. Halina baştan saydı.", "n-1 a-1"],
          ["Grażyna’dan bir sürahi daha iste", null, "Depodan vişne çıktı. Altı kişi birden elmalıdan vazgeçti.", "n3 e-3"]),
        an("masa", "Bir masada boş bir iskemle, üzerinde palto. Önünde çorbası soğuyan bir adam. Paltonun sahibi de çorba almaya gitmiş.",
          ["Kendi tabureni salona taşı", null, "Adam kaşığı eline aldı. Arka tarafta bir mola boyu ayakta kaldın.", "m2 e-4"],
          ["Askılığın önünü açıp yer iste", ["karizma", 5], "Paltosunu asanlardan biri seninkini de aldı. Dört kişiye daha yer çıktı.", "n6 i3", "Cebinde tren bileti varmış. Adam paltosunun yanından ayrılmadı.", "n-1 m-2"]),
        an("pencere", "Kirli tabak penceresinden bir avuç bozukluk uzandı. Arkasından bir ses. “Çorba yine aynı fiyata mı?”",
          ["Kasaya kadar eşlik et", null, "“Kırk yıldır buradayım. İki pencerenin yerini ne zaman değiştirdiniz?” Grażyna adamı sesinden tanıdı.", "n3 b3"],
          ["Eski düzeni Grażyna’ya sor", ["sokak", 4], "Bulaşık penceresinin üstündeki boyanın altında KASA yazısı hâlâ okunuyormuş. Adam sana yerini gösterdi.", "n5 b4", "“Çorbasını alabilse anlatacak.” Sırayı biraz tutmuşsun.", "n-2 e-2"]),
      ],
    },
    {
      id: "srd.kulis", way: "zanaat", name: "Küçük Tiyatro Perde Arası", at: "Perde Arası’nda", x: 17.5, y: 20.5, boss: "srd.ola", mate: "srd.irena",
      from: hm(16), to: hm(22), days: SIX, tired: 36, open: 34,
      rungs: [{ title: "Sahne işçisi", pay: 1850, weeks: 0 }, { title: "Dekor ustası", pay: 2450, weeks: 19, need: ["beden", 4] }, { title: "Sahne amiri", pay: 3400, weeks: 56, need: ["irade", 5] }],
      card: "Bu akşam Varşova’da bir mutfak, yarın açık deniz. İki dekor aynı depoya sığacak. Anahtar vestiyerde, Irena’da.",
      anlar: [
        an("kapi", "Oyuncu kapıyı çarpıp çıkacak. Dün menteşeyi yağlamışlar. Ola arka sıradan sesleniyor. “Küsüp gittiğini biz nereden anlayacağız?”",
          ["Kuliste tahta kapağı indir", ["irade", 4], "Kapı kapanırken tam vaktinde vurdun. Arkadaki seyirciler de irkildi.", "n7 b2", "Kapı daha açılmadan gürültü koptu. Oyuncu şaşırıp kapıyı çaldı.", "n-2 m-2"],
          ["Oyuncuya masadaki anahtarları göster", null, "Çıkarken anahtarları masaya öyle bir attı ki ilk sırada kimse kımıldamadı.", "n3 a2"]),
        an("kar", "Kar sahnesine bir dakika var. Kâğıt kar dolu sandık öbür salonda kalmış. Irena kucağında bir koli eski programla geldi.",
          ["Irena’yla programları ufala", null, "Yağış seyrek kaldı. Bir eleştirmen omzundan kendi adını silkeledi.", "n3 a3 e-3"],
          ["Arka geçitten sandığı yetiştir", ["beden", 5], "İlk taneyi oyuncunun avucuna denk getirdin. Sonra iki omzuna birden tipi indi.", "n7 e-5", "Perdeye yetiştin ama kar dindi. Yarın için depoya bırakıyorsun.", "n-2 e-6"]),
        an("golge", "Provada duvardaki saat her akşam sekizi on geçiyor. Bu kez üçü çeyrek geçe de kalın bir ibre belirdi.",
          ["Işığın önünden geçenleri izle", ["zihin", 5], "Uzun ibre, Irena’nın askıya astığı şemsiyenin sapıymış.", "n6 a3", "Sahneye eğildin. Üçüncü ibrenin yanına koca bir burun eklendi.", "n-1 m-2"],
          ["Saatin yerini değiştir", null, "Ola onayladı. Duvarın eski yerinde şimdi tek başına bir çizgi var.", "n2 b2"]),
        an("tram", "Son söz söylenir söylenmez Marszałkowska’dan tramvay zili duyuluyor. Ola metni karıştırdı. “Bizde tramvay yoktu.”",
          ["Irena’yla sokağa bakan pencereyi kapat", null, "Oyun sessiz bitti. Alkışlar kesilince kulisi havalandırdınız.", "n3 a2"],
          ["Zili oyuna katmayı teklif et", ["karizma", 5], "Oyuncu durup saatine baktı. “Bunu da kaçırdık.” Perde kahkahayla kapandı.", "n7 m4", "Tramvay bu kez sessiz geçti. Oyuncuyla birbirinize baktınız.", "n-2 b-1"]),
      ],
    },
    {
      id: "srd.masa", way: "hizmet", name: "Votka Barı Son Tramvay", at: "Son Tramvay’da", x: 92.5, y: 20.5, boss: "srd.jacek", mate: "srd.natalia",
      from: hm(18), to: hm(24), days: SIX, tired: 37, small: true, open: 45,
      rungs: [{ title: "Avlu garsonu", pay: 1900, weeks: 0 }, { title: "Bar görevlisi", pay: 2350, weeks: 15, need: ["karizma", 4] }, { title: "Gece sorumlusu", pay: 3200, weeks: 49, need: ["irade", 5] }],
      card: "Nowy Świat’tan avluya girince solda. İçeride ayakta servis, dışarıda yüksek masalar. Üst kattakilerin de sabah işi var.",
      anlar: [
        an("limon", "Biri avlunun öbür ucunda elini kaldırdı. “Bana da aynısından.” Masadaki üç bardakta da birer limon dilimi yüzüyor.",
          ["Gidip ne istediğini sor", null, "“Limonlu su. Bir de o masadaki gibi temiz bir bardak.” İkisini de götürdün.", "n3 m1"],
          ["Suları sürahiyle dağıtmayı öner", ["karizma", 4], "Serin suyu bekleyen üç masa daha varmış. Natalia sürahileri dizdi.", "n6 a3", "İçi nane dolu tek sürahiyi boşaltmadan geri getirdin. Sade istemişler.", "n-1 e-3"]),
        an("akustik", "Üst kattan bir pencere açıldı. “Gece yarısından önce kaç kere daha iyi ki doğdun diyeceksiniz?” Avluda iki ayrı kutlama var.",
          ["Pastaları aynı anda çıkar", ["karizma", 5], "İki grup birlikte söyledi. Pencereden biri eğilip son notayı uzattı.", "n6 i3", "Bir grubun doğum günü sahibi henüz gelmemiş. Pastayı içeri taşıdın.", "n-2 e-3"],
          ["İkinci gruba içeride yer aç", null, "Kutlama içeri taşındı. Avluya gelen son ses şişen balonun gıcırtısıydı.", "n3 e-2"]),
        an("tas", "Jacek son hesabı kontrol ediyor. Masanın numarası dört. Avludaki üç küçük barın da dördüncü masası yan yana.",
          ["Adisyondaki siparişi Natalia’ya oku", null, "“Kırık saplı fincanı görüyorsun ya, bizim dördüncü orası.”", "n3 a2"],
          ["Masa numaralarını farklı renklere boya", ["zihin", 4], "Sabah komşu barlardan biri de kırmızı istedi. Jacek ona sarıyı ayırmış.", "n6 b2", "Kırmızı ışıkta bütün numaralar aynı göründü. Yeni kartonlar kestin.", "n-2 e-3"]),
        an("gece", "Gece kulübüne gidecek bir grup kapıda bekliyor. Birinin paltosu askıda yok. Diğer beşinin elinde birer siyah palto.",
          ["Fişlerle askıları tek tek eşleştir", ["irade", 5], "En kalın paltonun içinden ikincisi çıktı. “Ben de diyordum, niye bu kadar ağır?”", "n6 m3", "İki arkadaş fişlerini değiştirmiş. Baştan saydın, kapı önünde kuyruk oldu.", "n-2 e-4"],
          ["Jacek’i çağır, kapıyı açık tut", null, "İki kişiyi birden vestiyere aldı. Bu kez altısı da paltosunu giyip çıktı.", "n3 b1"]),
      ],
    },
    {
      id: "srd.evrak", way: "buro", name: "Cam Ofis Kulesi", at: "Cam Ofis Kulesi’nde", x: 79.5, y: 17.5, boss: "srd.agnieszka", mate: "srd.elif",
      from: hm(9), to: hm(17), days: WEEK, tired: 27, smart: true, open: 35,
      rungs: [{ title: "Ofis yardımcısı", pay: 2300, weeks: 0 }, { title: "Yazışma sorumlusu", pay: 3100, weeks: 17, need: ["zihin", 4] }, { title: "Büro şefi", pay: 4700, weeks: 53, need: ["karizma", 5] }],
      card: "Merkezde küçük bir büro. Kuryeyi karşılayacak, gelen yazılara bakacak ve toplantı odasını akşam boş bırakacak biri aranıyor.",
      anlar: [
        an("kisa", "Elif toplantı listesini çıkardı. İsimlerin yarısı kesilmiş. Agnieszka kâğıda bakıp kaşlarını çattı. “Ben ilk defa Ag diye çağrılacağım.”",
          ["Yazdırmadan önce sütunları ayarla", ["zihin", 4], "Soyadlarını da sığdırdın. Agnieszka kendine bir çıktı daha aldı.", "n6 b2", "Sağdaki tarih öbür sayfaya gitti. Yazıcıya yeniden kâğıt koydun.", "n-2 e-2"],
          ["Elif’le yaka kartı yaz", null, "Masayı boşalttınız. Agnieszka kartları toplarken Ag yazanı cebine attı.", "n2 a3"]),
        an("kurye", "Kurye binanın karşısında kalmış. Aleje Jerozolimskie’yi yer altından geçmiş ama yine aynı köşedeki çiçekçinin önünde.",
          ["Girişteki merdivenlere kadar git", null, "İkiniz de aynı anda el salladınız. “Siz de mi kayboldunuz?”", "n3 e-3"],
          ["Geçidi telefonda tarif et", ["sokak", 4], "Sarayın kulesi sağında kalınca durmasını söyledin. Kapıdan elini gördün.", "n6 i2", "İki köşede de çiçekçi varmış. Elif adamı almaya indi.", "n-2 a-1"]),
        an("saat", "Yabancı ortağa gidecek takvimde toplantı saati on. Elif telefonda iki parmağını kaldırdı. “Hangi şehrin onu?”",
          ["İki şehrin saatini de yaz", ["zihin", 5], "Herkes aynı anda bağlandı. Agnieszka bir an ne diyeceğini şaşırdı.", "n7 a2", "Takvim programı farkı bir kez daha eklemiş. Elif daveti geri çekti.", "n-2 e-3"],
          ["Önce karşı tarafı ara", null, "“Aslında öğleden sonra boşuz.” Masadaki sabah kahvaltısı öğle yemeğine döndü.", "n3 e-2"]),
        an("cikis", "Mesai bitti. İşi daha ilk gününden uzayan biri, koridorda kravatıyla uyukluyor. Son çıkana anahtar bırakmanız gerek.",
          ["Birlikte toparlanmayı öner", ["karizma", 4], "“Kimse kalkmayınca ben de kalkamadım.” Montunu aldı. İçerideki iki kişi daha peşine takıldı.", "n6 i2", "Müşterinin aramasını bekliyormuş. Telefonu çalınca kapıyı sen açtın.", "n-1 e-2"],
          ["Anahtarın hangi kapıya uyduğunu göster", null, "Çıkarken arkandan seslendi. “Do widzenia! Yarın hangi kapıdan giriyorum?”", "n3 m2"]),
      ],
    },
  ],
  gunu: {
    ad: "Müzeler Gecesi", ay: 5, gun: 20, from: hm(18), to: hm(23), x: 107, y: 21, r: 6, moral: 8,
    etiket: "İki sıra arasında yer tut",
    anlat: "Müzenin kuyruğuna girdin. Önündeki kadın dönüp sordu. “Mısır için mi bekliyoruz, vestiyer için mi?”",
    soz: "Kuyruk merdivenleri dolandı. Camdaki yansımanız içerideki ilk grup fotoğrafı oldu.",
  },
};

/** The doors are taken from this plan. People and their stories have their own files. */
export const semt: Semt = {
  ...yer, ...halk(HALK, yer.plan, yer.kapilar), kediler: KEDILER, evSahibi: EV_SAHIBI, yolda: YOLDA, soylenti: SOYLENTI, sohbet: SOHBET, hikayeler: HIKAYELER,
};
