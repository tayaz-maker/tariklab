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
