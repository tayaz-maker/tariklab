/** What is on the boss's telephone. The route knows the ids, so that a link can open one. */
import type { SimgeAdi } from "../simge";

export type UygulamaId = "mesaj" | "rehber" | "harita" | "banka" | "borsa" | "tezgah" | "oto" | "emlak" | "bahis" | "vatandas" | "defter";

export const UYGULAMALAR: readonly { id: UygulamaId; ad: [tr: string, en: string, pl: string]; simge: SimgeAdi }[] = [
  { id: "mesaj", ad: ["Mesajlar", "Messages", "Wiadomości"], simge: "mesaj" },
  { id: "rehber", ad: ["Rehber", "Contacts", "Kontakty"], simge: "adam" },
  { id: "harita", ad: ["Harita", "Map", "Mapa"], simge: "harita" },
  { id: "banka", ad: ["Banka", "Banking", "Bank"], simge: "banka" },
  { id: "borsa", ad: ["Borsa", "Market", "Giełda"], simge: "borsa" },
  { id: "tezgah", ad: ["Tezgâh", "Shop", "Sklep"], simge: "tezgah" },
  { id: "oto", ad: ["Oto", "Cars", "Auta"], simge: "araba" },
  { id: "emlak", ad: ["Emlak", "Property", "Lokale"], simge: "emlak" },
  { id: "bahis", ad: ["Bahis", "Betting", "Zakłady"], simge: "zar" },
  { id: "vatandas", ad: ["e-Vatandaş", "e-Citizen", "e-Obywatel"], simge: "belge" },
  { id: "defter", ad: ["Defter", "Ledger", "Dziennik"], simge: "defter" },
];

/** An app, or the screen with all of them. */
export type TelefonEkrani = UygulamaId | "ana";

export const telefonEkrani = (v: unknown): TelefonEkrani | undefined =>
  v === "ana" || UYGULAMALAR.some((u) => u.id === v) ? (v as TelefonEkrani) : undefined;

/** Two rooms of the old bar moved into the telephone; links to them open what they held. */
export const TASINAN: Record<string, UygulamaId> = { tezgah: "tezgah", emlak: "banka" };
