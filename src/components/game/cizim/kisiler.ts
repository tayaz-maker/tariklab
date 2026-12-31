/** How the people of the game look. Names, titles and ages of mind come from src/game/data.ts; nothing is added to them here. */
import type { Kimlik } from "./portre-cizim";

export const KISILER: Record<string, Kimlik> = {
  // --- rivals, by name
  "Kör Cevat": { ten: "bugday", yuz: "kare", yas: 2, sac: "kisa", sacRenk: "#4a4443", bas: "kasket", basRenk: "#3a3632", kil: "biyik", kilRenk: "#5a5250", goz: "bant", giysi: "ceket", giysiRenk: "#3b3330", giysiIc: "#8e8578", agiz: "asik" },
  "Tombalacı Rıza": { ten: "acik", yuz: "yuvarlak", yas: 1, sac: "kisa", sacRenk: "#2a1f1a", bas: "fotr", basRenk: "#5b2f37", kil: "ince", goz: "kisik", agiz: "gulus", giysi: "yelek", giysiRenk: "#6d2836", giysiIc: "#e4dccb", taki: "papyon", ayna: true },
  "Kripto Cemo": { ten: "solgun", yuz: "ince", yas: 0, sac: "daginik", sacRenk: "#2b211d", kil: "kirli", gozluk: "ince", goz: "acik", giysi: "kapuson", giysiRenk: "#25343c", giysiIc: "#d7e4e6", agiz: "gulus" },
  "Çakır Metin": { ten: "bugday", yuz: "uzun", yas: 0, sac: "sifir", sacRenk: "#1d1715", bas: "bere", basRenk: "#20222a", kil: "kirli", goz: "cakir", giysi: "mont", giysiRenk: "#31463a", agiz: "asik", ayna: true },
  "Sarı Recep": { ten: "acik", yuz: "kare", yas: 1, sac: "arkaya", sacRenk: "#c08a35", kil: "biyik", kilRenk: "#b57d2e", giysi: "takim", giysiRenk: "#2a3348", giysiIc: "#e8e4dc", taki: "kravat", agiz: "duz" },
  "Jilet Semih": { ten: "solgun", yuz: "ince", yas: 0, sac: "sifir", sacRenk: "#16110f", goz: "kisik", yara: "yanak", giysi: "deri", giysiRenk: "#17171c", giysiIc: "#4a4d57", agiz: "asik", ayna: true },
  "Haydar Usta": { ten: "esmer", yuz: "kare", yas: 2, sac: "kisa", sacRenk: "#b9b2a8", bas: "balikci", basRenk: "#2d4356", kil: "sakal", kilRenk: "#c9c2b8", giysi: "balikci", giysiRenk: "#d5cbb4", agiz: "duz" },
  "Naci Bey": { ten: "bugday", yuz: "uzun", yas: 2, sac: "arkaya", sacRenk: "#8d8882", kil: "pala", kilRenk: "#76706a", goz: "kisik", giysi: "takim", giysiRenk: "#3a1b2b", giysiIc: "#efe8dc", taki: "karanfil", agiz: "duz", ayna: true },
  "Piranha Orhan": { ten: "acik", yuz: "yuvarlak", yas: 1, sac: "kel", gozluk: "gunes", kil: "top", kilRenk: "#1c1716", giysi: "balikci", giysiRenk: "#15161b", agiz: "duz" },
  "Deli Tarık": { ten: "esmer", yuz: "kare", yas: 0, sac: "daginik", sacRenk: "#1a1412", kil: "kirli", goz: "acik", agiz: "sirit", giysi: "tulum", giysiRenk: "#2c4a73", giysiIc: "#d8d2c6", yara: "kas" },
  "Fatoş Abla": { ten: "bugday", yuz: "oval", yas: 1, sac: "kivircik", sacRenk: "#4a1f1c", kadin: true, agiz: "ruj", giysi: "deri", giysiRenk: "#5a1f2a", giysiIc: "#1d1719", taki: "halka", ayna: true },
  "Vanlı Cuma": { ten: "esmer", yuz: "kare", yas: 1, sac: "yandan", sacRenk: "#17110f", kil: "pala", kilRenk: "#17110f", giysi: "ceket", giysiRenk: "#4a4030", giysiIc: "#cfc6b4", agiz: "duz" },
  "DJ Barış": { ten: "acik", yuz: "ince", yas: 0, sac: "topuz", sacRenk: "#3a2418", kil: "sakal", kilRenk: "#3a2418", gozluk: "ayna", giysi: "bluz", giysiRenk: "#2a1c3a", taki: "kulaklik", agiz: "duz", ayna: true },

  // --- the bosses of the other cities, by name
  "Yokuş Kemal": { ten: "esmer", yuz: "kare", yas: 1, sac: "sifir", sacRenk: "#17120f", bas: "bere", basRenk: "#2c2a26", kil: "kirli", goz: "kisik", yara: "kas", giysi: "mont", giysiRenk: "#43392c", agiz: "asik" },
  "Talaş Nihat": { ten: "acik", yuz: "yuvarlak", yas: 2, sac: "kel", kil: "biyik", kilRenk: "#8f877c", gozluk: "ince", giysi: "yelek", giysiRenk: "#6b4a2c", giysiIc: "#e6dcc8", agiz: "gulus", ayna: true },
  "Demir Yılmaz": { ten: "bugday", yuz: "kare", yas: 1, sac: "kisa", sacRenk: "#1c1613", kil: "pala", kilRenk: "#1c1613", goz: "kisik", giysi: "deri", giysiRenk: "#23262c", giysiIc: "#7a7f88", agiz: "asik" },
  "Kasa Orhan": { ten: "bugday", yuz: "yuvarlak", yas: 1, sac: "yandan", sacRenk: "#2b201a", bas: "kasket", basRenk: "#4a4238", kil: "biyik", giysi: "gomlek", giysiRenk: "#7a3b30", agiz: "duz" },
  "Merdiven Suat": { ten: "esmer", yuz: "ince", yas: 0, sac: "daginik", sacRenk: "#1a1411", kil: "kirli", goz: "acik", giysi: "kapuson", giysiRenk: "#39434a", giysiIc: "#c9ccd2", agiz: "duz", ayna: true },
  "Köseleci Ferit": { ten: "acik", yuz: "uzun", yas: 1, sac: "arkaya", sacRenk: "#3a2b20", kil: "ince", kilRenk: "#3a2b20", gozluk: "kemik", giysi: "ceket", giysiRenk: "#5a4634", giysiIc: "#e2d8c4", agiz: "gulus" },
  "Şalgam Hakkı": { ten: "esmer", yuz: "kare", yas: 1, sac: "arkaya", sacRenk: "#15100e", kil: "pala", kilRenk: "#15100e", giysi: "gomlek", giysiRenk: "#5a1f3a", taki: "zincir", agiz: "sirit" },
  "Pist Cengiz": { ten: "bugday", yuz: "ince", yas: 2, sac: "kisa", sacRenk: "#7d766d", bas: "sapka", basRenk: "#2f3b2c", kil: "sakal", kilRenk: "#8a837a", giysi: "tulum", giysiRenk: "#4a5238", giysiIc: "#d6cdb8", agiz: "duz", ayna: true },
  "Diken Selma": { ten: "bugday", yuz: "oval", yas: 1, sac: "dalgali", sacRenk: "#1b1318", kadin: true, agiz: "ruj", goz: "kisik", giysi: "deri", giysiRenk: "#2b1a22", giysiIc: "#8a2f45", taki: "halka" },
  "Şasi Murat": { ten: "acik", yuz: "kare", yas: 0, sac: "kisa", sacRenk: "#2a201a", kil: "kirli", goz: "acik", giysi: "tulum", giysiRenk: "#35506b", giysiIc: "#d3d6d8", agiz: "sirit" },
  "Çınar Ekrem": { ten: "bugday", yuz: "uzun", yas: 2, sac: "arkaya", sacRenk: "#a49c92", kil: "biyik", kilRenk: "#8d867c", giysi: "ceket", giysiRenk: "#4b4a3a", giysiIc: "#e7dfcd", agiz: "duz", ayna: true },
  "Vardiya Turan": { ten: "bugday", yuz: "kare", yas: 1, sac: "kisa", sacRenk: "#1e1714", kil: "kirli", goz: "kisik", giysi: "yelek", giysiRenk: "#b5661f", giysiIc: "#3a3f46", agiz: "asik" },
  "Vinç Rahmi": { ten: "esmer", yuz: "uzun", yas: 2, sac: "kisa", sacRenk: "#6f6962", bas: "balikci", basRenk: "#23323f", kil: "sakal", kilRenk: "#938c83", giysi: "mont", giysiRenk: "#2c4250", agiz: "duz", ayna: true },
  "Şezlong Bora": { ten: "acik", yuz: "ince", yas: 0, sac: "topuz", sacRenk: "#8a5a2a", kil: "kirli", gozluk: "ayna", giysi: "gomlek", giysiRenk: "#2f7d86", taki: "zincir", agiz: "sirit" },
  "Beton Necdet": { ten: "acik", yuz: "yuvarlak", yas: 1, sac: "yandan", sacRenk: "#4a3a2e", kil: "ince", kilRenk: "#4a3a2e", giysi: "takim", giysiRenk: "#4d5158", giysiIc: "#efe9df", taki: "kravat", agiz: "gulus", ayna: true },
  "Fener Salih": { ten: "esmer", yuz: "kare", yas: 1, sac: "kisa", sacRenk: "#17110e", kil: "biyik", goz: "kisik", giysi: "mont", giysiRenk: "#5a4a2a", agiz: "duz" },
  "Turunç İdris": { ten: "bugday", yuz: "uzun", yas: 0, sac: "kut", sacRenk: "#1f1713", kil: "kirli", yara: "yanak", giysi: "deri", giysiRenk: "#7a3f18", giysiIc: "#1d1a18", agiz: "asik", ayna: true },
  "Tepsi Mustafa": { ten: "bugday", yuz: "yuvarlak", yas: 2, sac: "kel", kil: "pala", kilRenk: "#6f6961", giysi: "yelek", giysiRenk: "#5a2430", giysiIc: "#e8dfd0", agiz: "duz" },
  "Etiket Zeki": { ten: "acik", yuz: "ince", yas: 0, sac: "yandan", sacRenk: "#2a1f1a", gozluk: "kemik", kil: "ince", giysi: "kazak", giysiRenk: "#3d2f5a", agiz: "gulus", ayna: true },
  "Örs Kadir": { ten: "acik", yuz: "kare", yas: 2, sac: "kisa", sacRenk: "#8a6a45", kil: "sakal", kilRenk: "#8a6a45", goz: "cakir", giysi: "tulum", giysiRenk: "#3a3634", giysiIc: "#b9a88c", agiz: "duz" },
  "Tütün Nafiz": { ten: "bugday", yuz: "uzun", yas: 1, sac: "arkaya", sacRenk: "#2c211a", bas: "fotr", basRenk: "#4d3a24", kil: "ince", kilRenk: "#2c211a", giysi: "ceket", giysiRenk: "#5c4a2c", giysiIc: "#e5dabf", agiz: "duz", ayna: true },
  "Halat Turgay": { ten: "acik", yuz: "uzun", yas: 1, sac: "kisa", sacRenk: "#6a4a2c", bas: "bere", basRenk: "#1f3a4a", kil: "kirli", goz: "cakir", giysi: "balikci", giysiRenk: "#2a3d52", agiz: "asik" },
  "Dalga Osman": { ten: "acik", yuz: "kare", yas: 2, sac: "daginik", sacRenk: "#a59d92", kil: "uzunsakal", kilRenk: "#b3aba0", giysi: "balikci", giysiRenk: "#c9bfa6", agiz: "gulus", ayna: true },
  "Balkon Yusuf": { ten: "esmer", yuz: "oval", yas: 1, sac: "kisa", sacRenk: "#14100d", kil: "biyik", goz: "acik", giysi: "gomlek", giysiRenk: "#38506a", taki: "zincir", agiz: "duz" },
  "Kestirme Ferhat": { ten: "esmer", yuz: "ince", yas: 0, sac: "daginik", sacRenk: "#191310", bas: "sapka", basRenk: "#8a2f2a", kil: "kirli", goz: "acik", giysi: "kapuson", giysiRenk: "#2f3a2c", giysiIc: "#c4cbb8", agiz: "sirit", ayna: true },

  // --- the crew, by id
  gozcu: { ten: "bugday", yuz: "ince", yas: 0, sac: "kisa", sacRenk: "#1d1613", bas: "sapka", basRenk: "#2a3a55", goz: "acik", giysi: "kapuson", giysiRenk: "#3a4048", giysiIc: "#c9ccd2", agiz: "duz" },
  sofor: { ten: "esmer", yuz: "uzun", yas: 1, sac: "kisa", sacRenk: "#1b1412", gozluk: "gunes", kil: "biyik", giysi: "deri", giysiRenk: "#4b3324", giysiIc: "#d8d0c2", agiz: "duz", ayna: true },
  tahsil: { ten: "acik", yuz: "oval", yas: 0, sac: "kut", sacRenk: "#1a1318", kadin: true, agiz: "ruj", giysi: "takim", giysiRenk: "#1f2229", giysiIc: "#e9e3da", taki: "inci" },
  tetik: { ten: "solgun", yuz: "kare", yas: 1, sac: "sifir", sacRenk: "#15100e", bas: "bere", basRenk: "#131318", kil: "kirli", goz: "kisik", yara: "kas", giysi: "balikci", giysiRenk: "#1a1b21", agiz: "asik", ayna: true },
  avukat: { ten: "acik", yuz: "uzun", yas: 1, sac: "yandan", sacRenk: "#4a3527", gozluk: "kemik", giysi: "takim", giysiRenk: "#3a3f47", giysiIc: "#f0ece4", taki: "kravat", agiz: "duz" },

  // --- the four women of Hayat, by id
  p1: { ten: "solgun", yuz: "oval", yas: 0, sac: "duz", sacRenk: "#6b1f52", kadin: true, agiz: "ruj", giysi: "bluz", giysiRenk: "#1b1a22", taki: "kulaklik" },
  p2: { ten: "bugday", yuz: "oval", yas: 0, sac: "atkuyrugu", sacRenk: "#3a221a", kadin: true, gozluk: "ince", giysi: "gomlek", giysiRenk: "#cfd8e2", agiz: "duz", ayna: true },
  p3: { ten: "acik", yuz: "oval", yas: 0, sac: "dalgali", sacRenk: "#a8672c", kadin: true, giysi: "takim", giysiRenk: "#7a3b2c", giysiIc: "#efe6d8", taki: "halka", agiz: "gulus" },
  p4: { ten: "bugday", yuz: "oval", yas: 1, sac: "topuz", sacRenk: "#16100f", kadin: true, agiz: "ruj", giysi: "saten", giysiRenk: "#8a1f34", taki: "inci", ayna: true },

  // --- the six literary acquaintances (src/game/baglantilar.ts), by name; our own drawings, after nobody
  Pertev: { ten: "solgun", yuz: "ince", yas: 1, sac: "yandan", sacRenk: "#3a302b", bas: "fotr", basRenk: "#2f3238", kil: "ince", kilRenk: "#3a302b", goz: "kisik", giysi: "mont", giysiRenk: "#3c4148", giysiIc: "#8d9299", agiz: "duz" },
  "Volfram Bey": { ten: "acik", yuz: "yuvarlak", yas: 2, sac: "kel", kil: "ince", kilRenk: "#b3aca2", gozluk: "kemik", goz: "kisik", giysi: "takim", giysiRenk: "#3f3a44", giysiIc: "#ece6da", taki: "kravat", agiz: "gulus", ayna: true },
  "Cino Paşa": { ten: "esmer", yuz: "uzun", yas: 1, sac: "daginik", sacRenk: "#231a16", kil: "sakal", kilRenk: "#2b201b", goz: "acik", giysi: "yelek", giysiRenk: "#7a3a2a", giysiIc: "#e2d6bd", taki: "halka", agiz: "sirit" },
  "Tuğrul Dolu": { ten: "bugday", yuz: "kare", yas: 0, sac: "arkaya", sacRenk: "#1c1512", kil: "kirli", goz: "cakir", yara: "kas", giysi: "gomlek", giysiRenk: "#e6e1d6", agiz: "asik", ayna: true },
  "Ferhan Pala": { ten: "esmer", yuz: "ince", yas: 1, sac: "dalgali", sacRenk: "#2a1d16", kil: "uzunsakal", kilRenk: "#2f221b", goz: "acik", giysi: "kazak", giysiRenk: "#4f5a3a", agiz: "duz" },
  "Alime Yuvan": { ten: "solgun", yuz: "oval", yas: 2, sac: "topuz", sacRenk: "#a9a39a", kadin: true, gozluk: "ince", goz: "kisik", giysi: "bluz", giysiRenk: "#3a3340", taki: "zincir", agiz: "asik" },

  // --- people who are only named in the ledger
  "Tefeci Nuri": { ten: "solgun", yuz: "uzun", yas: 2, sac: "kel", kil: "ince", kilRenk: "#9b948c", gozluk: "ince", giysi: "yelek", giysiRenk: "#3b3f36", giysiIc: "#d9d2c2", goz: "kisik", agiz: "gulus" },
  "Büfeci Hasan": { ten: "bugday", yuz: "yuvarlak", yas: 1, sac: "kisa", sacRenk: "#2a201b", kil: "biyik", giysi: "gomlek", giysiRenk: "#7d8f6a", agiz: "gulus", ayna: true },
  "Hurdacı Veli": { ten: "esmer", yuz: "ince", yas: 2, sac: "daginik", sacRenk: "#6b655f", kil: "uzunsakal", kilRenk: "#7b746c", giysi: "kazak", giysiRenk: "#6a4a32", agiz: "duz" },
  doktor: { ten: "acik", yuz: "uzun", yas: 1, sac: "yandan", sacRenk: "#5b554f", gozluk: "kemik", kil: "kirli", giysi: "onluk", giysiRenk: "#dfe4e4", giysiIc: "#4b6a72", agiz: "duz" },
  amir: { ten: "bugday", yuz: "kare", yas: 1, sac: "kisa", sacRenk: "#2b2320", kil: "biyik", giysi: "uniforma", giysiRenk: "#22304a", giysiIc: "#b9c6d8", taki: "kravat", agiz: "asik", ayna: true },
};
