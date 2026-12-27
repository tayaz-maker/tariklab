// A quarter nobody plays: small, complete and plain. The tests go there and back, and whoever writes a real one copies this file and changes
// everything in it (docs/social-engine/SEMT_REHBERI.md).
import { hm } from "../../core/time.ts";
import { ALL, P, SIX, hiddenJob, vendor } from "../../world/kisi.ts";
import { bakkal, cayOcagi, daire, lokanta } from "../../world/oda.ts";
import type { Semt } from "../../world/areas/semt.ts";

/** Behind a door that is out of the quarter altogether: by bus in the morning, back in the evening. */
const uzakta = (label: string, s: number, e: number) => hiddenJob(label, [100, 10], "orn.disarida", s, e, 31);

export const semt: Semt = {
  on: "orn.",
  plan: {
    ground: [
      [4, 9, 116, 13, "COBBLE"], [4, 20, 116, 24, "COBBLE"], [44, 13, 78, 20, "PLAZA"], [12, 13, 14, 20, "ALLEY"], [106, 13, 108, 20, "ALLEY"], [80, 13, 104, 20, "GRASS"], [78, 13, 80, 20, "PLAZA"],
    ],
    buildings: [
      { id: "orn.kestane", name: "Kestane Apartmanı", x0: 6, y0: 3, x1: 12, y1: 9, floors: 4, venue: true, res: [9, 9], door: { out: [9, 9], in: [9, 8] } },
      { id: "orn.cay", name: "Durak Çay Ocağı", x0: 12, y0: 3, x1: 18, y1: 9, floors: 2, venue: true, res: [13, 9], door: { out: [15, 9], in: [15, 8] } },
      { id: "orn.bakkal", name: "Köşe Bakkalı", x0: 18, y0: 3, x1: 24, y1: 9, floors: 3, venue: true, res: [18, 9], door: { out: [21, 9], in: [21, 8] } },
      { id: "orn.kitap", name: "İkinci El Kitapçı", x0: 24, y0: 3, x1: 30, y1: 9, floors: 3, res: [26, 9] },
      { id: "orn.lokanta", name: "Memur Lokantası", x0: 30, y0: 3, x1: 37, y1: 9, floors: 2, venue: true, res: [30, 9], door: { out: [33, 9], in: [33, 8] } },
      { id: "orn.ceviz", name: "Ceviz Apartmanı", x0: 37, y0: 3, x1: 43, y1: 9, floors: 5, venue: true, res: [40, 9], door: { out: [40, 9], in: [40, 8] } },
      { id: "orn.eczane", name: "Şifa Eczanesi", x0: 43, y0: 3, x1: 49, y1: 9, floors: 3, res: [45, 9] },
      { id: "orn.daire", name: "Kayıt Dairesi", x0: 49, y0: 3, x1: 62, y1: 9, floors: 4 },
      { id: "orn.terzi", name: "Terzi Hanı", x0: 62, y0: 3, x1: 69, y1: 9, floors: 3, res: [64, 9] },
      { id: "orn.akasya", name: "Akasya Apartmanı", x0: 69, y0: 3, x1: 75, y1: 9, floors: 5, res: [71, 9] },
      { id: "orn.pasaj", name: "Bozkır Pasajı", x0: 75, y0: 3, x1: 83, y1: 9, floors: 3, res: [78, 9] },
      { id: "orn.igde", name: "İğde Apartmanı", x0: 83, y0: 3, x1: 89, y1: 9, floors: 4, res: [86, 9] },
      { id: "orn.okul", name: "Halk Eğitim", x0: 14, y0: 14, x1: 24, y1: 20, floors: 2, res: [18, 20] },
      { id: "orn.sogut", name: "Söğüt Apartmanı", x0: 24, y0: 14, x1: 30, y1: 20, floors: 4, res: [27, 20] },
      { id: "orn.tamir", name: "Radyo Tamircisi", x0: 30, y0: 14, x1: 36, y1: 20, floors: 2, res: [33, 20] },
    ],
    odalar: [daire("orn.kestane", 6, 3), daire("orn.ceviz", 37, 3), cayOcagi(12, 3), bakkal(18, 3), lokanta(30, 3)],
    props: [
      ["saat", 60, 15], ["tree", 48, 15, 0], ["tree", 74, 17, 1], ["tree", 84, 15, 0], ["tree", 90, 18, 2], ["tree", 97, 15, 1], ["tree", 101, 18, 0], ["planter", 54, 14, 0], ["planter", 68, 14, 1], ["crate", 19, 9, 0], ["crate", 23, 9, 1],
    ],
    benches: [["b1", 52, 18, "y"], ["b2", 56, 18, "y"], ["b3", 64, 18, "y"], ["b4", 70, 18, "y"], ["b5", 87, 16, "y"], ["b6", 94, 16, "y"]],
    tables: [
      ["to1", "teaOut", "ttable", 47, 18, "x"], ["to2", "teaOut", "ttable", 57, 14, "x"], ["to3", "teaOut", "ttable", 64, 14, "x"],
    ],
    spots: [
      ["w.simitci", "work", 66.5, 16.5, 0, 1],
      ["feed", "feed", 50.5, 16.5, 1, 0], ["meet0", "meet", 60.5, 18.5, 0, -1], ["meet1", "meet", 61.5, 18.5, 0, -1], ["meet2", "meet", 62.5, 18.5, 0, -1],
    ],
    lamps: [[10, 12.85], [22, 12.85], [34, 12.85], [46, 12.85], [58, 12.85], [70, 12.85], [82, 12.85], [94, 12.85], [106, 12.85], [16, 23.85], [30, 23.85], [46, 19.6], [60, 23.85], [76, 19.6], [92, 23.85], [106, 23.85]],
    services: [
      { id: "atm", label: "ATM'yi kullan", x: 48.5, y: 9.5 }, { id: "eczane", label: "Şifa Eczanesi'ne gir", x: 45.5, y: 9.5 },
    ],
    homes: ["orn.kestane", "orn.kestane", "orn.ceviz", "orn.ceviz", "orn.ceviz"],
    solid: [[60, 15, 61, 16]],
    bins: [[17.5, 12.8], [43.4, 12.8], [77.6, 13.4], [40.4, 20.4]],
    stroll: [[8, 11], [20, 11], [36, 11], [50, 11], [66, 11], [80, 11], [96, 11], [112, 11], [50, 14], [62, 14], [72, 16], [13, 16], [107, 16], [16, 22], [32, 22], [48, 22], [66, 22], [84, 22], [104, 22], [86, 18], [95, 14]],
    routes: { sweep: [[8, 12], [24, 10], [42, 12], [58, 14], [74, 14], [50, 19]], devriye: [[50, 15], [30, 11], [10, 11], [13, 18], [30, 22], [60, 22], [90, 22], [107, 16], [90, 11], [70, 15]] },
    naps: [[49.6, 14.3], [20.4, 10.2], [86.4, 17.4], [70.2, 19.4]],
    hours: { cay: [420, 1410], bakkal: [450, 1380], lokanta: [630, 1350], "orn.cay": [420, 1410], "orn.bakkal": [450, 1380], "orn.lokanta": [630, 1350] },
    boxes: [{ id: "orn.banka", ad: "Dairenin önündeki bankamatiğin", x: 48.5, y: 9, yon: 0, r: 3.4, kimin: "" }],
    names: [[44, 13, 80, 20, "Saat Meydanı"], [80, 13, 106, 20, "İğde Parkı"], [12, 13, 14, 20, "Postacı Aralığı"], [106, 13, 108, 20, "Kuyu Aralığı"], [0, 9, 120, 13, "Memur Caddesi"], [0, 20, 120, 24, "Arka Sokak"], [0, 0, 120, 36, "Örnek Mahalle"]],
    shelter: [[12, 8, 37, 10.2]],
    trafik: [[62, 12, 22, 1], [93.5, 12, 22, 1]],
    look: {
      houses: {
        "orn.kestane": { wall: "#d8b48a", trim: "#fff2d0", roof: "tile", top: "#a8523a", balcony: true, sign: ["KESTANE APT", "#5a2f1a", "#ffe9a8"] },
        "orn.cay": { wall: "#9a4a3a", trim: "#fff2d0", roof: "tile", top: "#6a2f2a", chimney: true, sign: ["ÇAY OCAĞI", "#3a1a16", "#ffd98a"], awning: ["#c62f24", "#fff6df"], goods: "tea" },
        "orn.bakkal": { wall: "#e8dca8", trim: "#ffffff", roof: "flat", top: "#6a8a5a", shutter: "#3f7a4a", sign: ["BAKKAL", "#1f5a3a", "#ffffff"], awning: ["#2f8a4a", "#fff6df"], goods: "food" },
        "orn.kitap": { wall: "#8fa8c4", trim: "#f4f0e0", roof: "tile", top: "#4a5a8a", sign: ["KİTAP", "#22305a", "#ffe08a"], awning: ["#ffc93f", "#fff6df"], goods: "books" },
        "orn.lokanta": { wall: "#c86a4a", trim: "#fff2d0", roof: "tile", top: "#8a3a3a", chimney: true, sign: ["LOKANTA", "#fff0c8", "#a82a2a"], awning: ["#b8322f", "#fff6df"], goods: "food" },
        "orn.ceviz": { wall: "#b8c4b0", trim: "#ffffff", roof: "flat", top: "#6a7a7a", shutter: "#4a6a5a", balcony: true, sign: ["CEVİZ APT", "#2f4a3a", "#ffe9a8"] },
        "orn.eczane": { wall: "#c4dcc0", trim: "#ffffff", roof: "flat", top: "#c4504e", sign: ["ECZANE", "#ffffff", "#e0202c"], awning: ["#e0303a", "#ffffff"], goods: "drug" },
        "orn.daire": { wall: "#cfd4dc", trim: "#ffffff", roof: "flat", top: "#5a6a8a", sign: ["KAYIT", "#22406a", "#ffffff"], goods: "paper" },
        "orn.terzi": { wall: "#d8a8b0", trim: "#fff2d0", roof: "tile", top: "#7a4a7a", sign: ["TERZİ", "#4a2a5a", "#ffe9a8"], awning: ["#7a4fb0", "#fff6df"], goods: "cloth" },
        "orn.akasya": { wall: "#e0c070", trim: "#fff6df", roof: "flat", top: "#8a7a3a", balcony: true, shutter: "#6a5a2a" },
        "orn.pasaj": { wall: "#8a94b8", trim: "#e8f0ff", roof: "flat", top: "#4a5078", sign: ["PASAJ", "#1f1440", "#4fe3e0"], goods: "plain" },
        "orn.igde": { wall: "#c8d090", trim: "#ffffff", roof: "tile", top: "#5a7a3a", balcony: true, shutter: "#4a6a2a" },
        "orn.okul": { wall: "#e0d8c0", trim: "#ffffff", roof: "tile", top: "#a85a3a", sign: ["HALK EĞİTİM", "#7a3a1a", "#fff2d0"], goods: "paper" },
        "orn.sogut": { wall: "#a8c8c4", trim: "#ffffff", roof: "tile", top: "#3f7a7a", balcony: true, shutter: "#2f6a6a" },
        "orn.tamir": { wall: "#c8b090", trim: "#fff2d0", roof: "flat", top: "#7a6a5a", sign: ["RADYO", "#3a2a1a", "#ffb84a"], awning: ["#c87a2a", "#fff6df"], goods: "tools" },
      },
      floors: { "orn.kestane": ["#d89a5a", "#c4854a"], "orn.cay": ["#c8a47a", "#7a4a3a"], "orn.bakkal": ["#d8d8d0", "#a8a89a"], "orn.lokanta": ["#f0e0c0", "#c88a6a"], "orn.ceviz": ["#c8a070", "#b48a5c"] },
      tones: { walk: ["#d8d0c0", "#cec5b4", "#e4dccc"], walkJ: "#9a8f7c", plaza: ["#c8c0b8", "#beb5ac", "#d4ccc4", "#b4aba2"], plazaJ: "#8a8078" },
      resimler: {
        // a clock on a post: whoever writes a quarter draws at least one thing that stands nowhere else
        saat: {
          w: 26, h: 64, ox: -5, oy: -48, sh: [13, 14, 9, 3],
          ciz: [["blok", 6, 54, 14, 7, "#8a8f9e"], ["r", 11, 20, 4, 35, "#3a4060"], ["r", 11, 20, 1, 35, "#6a7090"], ["e", 13, 12, 10, 10, "#3a4060"], ["e", 13, 12, 8, 8, "#f4ecd0"], ["l", 13, 12, 13, 6, "#1a1a2a"], ["l", 13, 12, 17, 14, "#1a1a2a"]],
          gece: [["e", 13, 12, 8, 8, "#ffe9a0"], ["l", 13, 12, 13, 6, "#1a1a2a"], ["l", 13, 12, 17, 14, "#1a1a2a"]],
        },
      },
      levhalar: [["MEMUR", "CADDESİ"], ["ARKA", "SOKAK"]],
      decor: [{ k: "levha", x: 43, y: 9.35, a: 0 }, { k: "levha", x: 78.5, y: 20.35, a: 1 }, { k: "notice", x: 58, y: 9.4 }, { k: "flowers", x: 62, y: 17, a: 1 }],
      birds: [60, 16],
      short: { "orn.kestane": "Kestane", "orn.cay": "Çay", "orn.bakkal": "Bakkal", "orn.kitap": "Kitap", "orn.lokanta": "Lokanta", "orn.ceviz": "Ceviz", "orn.eczane": "Eczane", "orn.daire": "Kayıt", "orn.terzi": "Terzi", "orn.akasya": "Akasya", "orn.pasaj": "Pasaj", "orn.igde": "İğde", "orn.okul": "Halk Eğt.", "orn.sogut": "Söğüt", "orn.tamir": "Radyo" },
    },
  },
  kisiler: [
    P("orn.sabri", "Sabri Kocataş", "Sabri Usta", 59, "orn.cay", [2, 5, 0, 12, 1, 2, 9], hm(6), hm(22, 30), 0.9, "bench stroll home", vendor("çaycı", "w.cay", hm(7), hm(16), ALL, ["cay", "tost", "salep"])),
    P("orn.yusuf", "Yusuf Kocataş", "Yusuf", 23, "orn.cay", [2, 0, 5, 3, 0, 0, 8], hm(9), hm(0, 30), 0.8, "stroll bench meet", vendor("çaycı", "w.cay", hm(16), hm(23, 30), ALL, ["cay", "tost", "salep"])),
    P("orn.nermin", "Nermin Bulut", "Nermin Abla", 51, "orn.bakkal", [1, 1, 3, 6, 5, 1, 8], hm(6, 15), hm(22, 30), 0.8, "tea bench home cats", vendor("bakkal", "w.bakkal", hm(7, 30), hm(23), ALL, ["su", "sandvic", "meyve"])),
    P("orn.cavit", "Cavit Ergen", "Cavit Usta", 49, "orn.lokanta", [3, 0, 4, 13, 1, 2, 9], hm(8), hm(23, 30), 0.6, "tea bench home", vendor("aşçı", "w.lokanta", hm(10, 30), hm(22), ALL, ["yemek", "corba"])),
    P("orn.pinar", "Pınar Ergen", "Pınar", 28, "orn.lokanta", [2, 1, 8, 13, 0, 0, 8], hm(8, 30), hm(23, 15), 0.8, "bench stroll shop tea cats", { kind: "waiter", label: "garson", start: hm(11), end: hm(21), days: ALL, place: "orn.lokanta" }),
    P("orn.hidir", "Hıdır Taşçı", "Hıdır", 40, "orn.sogut", [3, 0, 7, 11, 1, 1, 9], hm(5, 30), hm(21, 45), 0.9, "tea bench home stroll", vendor("simitçi", "w.simitci", hm(6, 30), hm(18), ALL, ["simit", "kestane"])),
    P("orn.refik", "Refik Soylu", "Refik Bey", 67, "orn.kitap", [1, 6, 1, 5, 1, 0, 70], hm(7, 30), hm(23), 0.6, "tea bench home stroll", hiddenJob("kitapçı", [26, 9], "orn.kitap", hm(10), hm(19))),
    P("orn.esma", "Esma Yurtsever", "Esma Hanım", 44, "orn.ceviz", [1, 3, 2, 0, 0, 0, 4], hm(7, 15), hm(23, 30), 0.6, "tea stroll bench shop cats", hiddenJob("eczacı", [45, 9], "orn.eczane", hm(9), hm(19))),
    P("orn.tahir", "Tahir Güngör", "Tahir Bey", 56, "orn.akasya", [2, 5, 1, 1, 1, 2, 69], hm(6, 45), hm(23), 0.5, "tea bench home", hiddenJob("memur", [55, 9], "orn.daire", hm(8, 30), hm(17, 30), 31)),
    P("orn.selda", "Selda Güngör", "Selda", 38, "orn.akasya", [1, 2, 3, 9, 5, 0, 16], hm(6, 45), hm(23, 30), 0.7, "tea shop stroll bench", hiddenJob("memur", [55, 9], "orn.daire", hm(8, 30), hm(17, 30), 31)),
    P("orn.niyazi", "Niyazi Demir", "Niyazi Usta", 62, "orn.terzi", [2, 5, 1, 5, 1, 1, 69], hm(7), hm(22, 45), 0.7, "tea bench stroll home", hiddenJob("terzi", [64, 9], "orn.terzi", hm(9, 30), hm(18, 30))),
    P("orn.bahar", "Bahar Yurtsever", "Bahar", 21, "orn.ceviz", [1, 3, 5, 10, 0, 0, 16], hm(8, 30), hm(0, 45), 0.8, "meet stroll tea bench cats", uzakta("öğrenci", hm(9, 30), hm(16))),
    P("orn.engin", "Engin Aral", "Engin", 33, "orn.igde", [2, 1, 0, 4, 0, 1, 20], hm(7), hm(0, 15), 0.6, "tea stroll meet bench", uzakta("mühendis", hm(8, 15), hm(18, 30))),
    P("orn.sultan", "Sultan Demir", "Sultan Teyze", 64, "orn.igde", [1, 5, 3, 8, 5, 1, 576], hm(5, 45), hm(22), 0.7, "bench cats shop home stroll", null),
    P("orn.kadri", "Kadri Bozok", "Kadri Usta", 53, "orn.tamir", [2, 0, 4, 4, 1, 2, 13], hm(7, 30), hm(23), 0.6, "tea bench home stroll", hiddenJob("radyo tamircisi", [33, 20], "orn.tamir", hm(9), hm(19))),
    P("orn.leyla", "Leyla Acar", "Leyla Hoca", 47, "orn.okul", [1, 2, 2, 6, 5, 0, 20], hm(6, 30), hm(23), 0.8, "tea bench shop stroll", hiddenJob("öğretmen", [18, 20], "orn.okul", hm(9), hm(20))),
    P("orn.halil", "Halil Çetin", "Halil", 45, "orn.sogut", [3, 0, 0, 8, 1, 1, 33], hm(5, 15), hm(21, 30), 0.6, "tea bench home", { kind: "route", label: "temizlik işçisi", start: hm(6), end: hm(12, 30), days: SIX, route: "sweep" }),
    P("orn.murat", "Murat Kaya", "Memur Murat", 35, "orn.sogut", [2, 0, 0, 1, 0, 2, 128], hm(7), hm(23), 0.5, "tea bench stroll home", { kind: "route", label: "polis memuru", start: hm(8), end: hm(20), days: ALL, route: "devriye" }),
  ],
  kadinlar: ["orn.nermin", "orn.pinar", "orn.esma", "orn.selda", "orn.bahar", "orn.sultan", "orn.leyla"],
  kediler: [["orn.mudur", "Müdür", 0], ["orn.evrak", "Evrak", 1], ["orn.sayin", "Sayın", 2]],
  kapilar: [{ tur: "durak", ad: "Memur Caddesi durağı", x: 100.5, y: 9.5 }, { tur: "otogar", ad: "Örnek Otogarı", x: 112.5, y: 11.5 }],
  imza: {
    yer: "Meydanda bir saat var; daireden iki dakika ileri, kimse şikâyetçi değil.", ses: "saat başı dairenin zili", hava: "kuru, açık, akşamları ayaz", gun: "14 Ekim Saat Günü", gecim: "evrak takibi",
  },
  bio: { "orn.sabri": ["Bu ocağı babamdan aldım; dairenin çayı buradan gider.", "Memurun çayı açık olur, imzası koyu.", "Emekli olacaktım; Yusuf demi tutturana kadar buradayım."] },
  own: { "orn.sabri": ["Saat onda kırk bardak çıkar; daire o zaman uyanır.", "Saat iki dakika ileri; çay da öyle, demini beklemeden soruyorlar."] },
};
