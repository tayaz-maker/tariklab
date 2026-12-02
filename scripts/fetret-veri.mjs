// FETRET: test ve terminal araçları için ortak veri yükleyici.
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as motor from "../public/games/fetret/motor/index.js";

export const KOK = resolve(dirname(fileURLToPath(import.meta.url)), "../public/games/fetret");
const oku = (ad) => JSON.parse(readFileSync(resolve(KOK, "veri", ad), "utf8"));

export const ham = { tarih: oku("tarih_verisi.json"), oyun: oku("oyun_verisi.json"), kartlar: oku("kartlar.json") };
export const veri = motor.veriHazirla(ham);
export const M = motor;
export const SEHZADELER = ["suleyman", "mehmed", "musa", "isa"];
export const MODLAR = ["tarihi", "alternatif"];
