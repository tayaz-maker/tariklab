/**
 * What everybody looks like. One description serves the figures in the living
 * room and the portraits on paper, so a face is the same face everywhere.
 * Read-only: nothing here is stored in a life.
 */
const hash = (text) => { let h = 2166136261; for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ (h >>> 15)) >>> 0; };
const pick = (list, seed) => list[seed % list.length];

/** Clothes and hair that make a person recognisable across a whole life. */
const KNOWN = {
  anne: { kadin: 1, ten: 1, sac: "kahve", tarz: "topuz", ust: 0xb5432f, hirka: 0xd9b36a, etek: 0x4a4038, ayak: 0x5a3a2a, plus: 24 },
  baba: { ten: 1, sac: "kahve", tarz: "kel", biyik: true, ust: 0x6f8296, alt: 0x4b4a45, yaka: 0xf2efe6, genis: 1, plus: 28 },
  kardes: { kadin: 1, ten: 1, sac: "kumral", tarz: "kut", ust: 0x5b7fa8, alt: 0x3b3b40 },
  mehmet: { ten: 2, sac: "siyah", tarz: "kisa", sakal: true, ust: 0x3f6b4a, alt: 0x37404d, plus: 1 },
  elif: { kadin: 1, ten: 0, sac: "kizil", tarz: "uzun", ust: 0x1f7a78, alt: 0x2f3440, plus: 0 },
  selin: { kadin: 1, ten: 1, sac: "kumral", tarz: "at", ust: 0xe0a63a, alt: 0x47505c, plus: 2 },
  emre: { ten: 1, sac: "kahve", tarz: "kivircik", gozluk: true, ust: 0x7a5a93, alt: 0x37404d, plus: 0 },
  burak: { ten: 1, sac: "siyah", tarz: "kisa", ust: 0xf2efe6, hirka: 0x2b3a55, alt: 0x2b3040, plus: 4 },
  nine: { kadin: 1, ten: 1, sac: "beyaz", tarz: "yemeni", ortu: 0xeae3d2, ust: 0x6b4a6e, hirka: 0x8a6f52, etek: 0x3f3a44 },
  dede: { ten: 1, sac: "beyaz", tarz: "kel", biyik: true, sapka: 0x6a6456, ust: 0x7b7466, yaka: 0xf2efe6, alt: 0x45413a, genis: 1 },
  selma: { kadin: 1, ten: 1, sac: "siyah", tarz: "yemeni", ortu: 0xc45a77, ust: 0x5b7a6a, etek: 0x4b4350, onluk: 0xf0e6d2 },
  ayse_doc: { kadin: 1, ten: 0, sac: "siyah", tarz: "kut", gozluk: true, ust: 0x7fb2c4, hirka: 0xf7f7f2, alt: 0x3a4250 },
  usta: { ten: 2, sac: "gri", tarz: "kisa", biyik: true, sapka: 0x2f5f8a, ust: 0x2f5f8a, alt: 0x2f4a6a },
};
/** People known by what they do. `ad` is the label the page prints (TR, EN, PL). */
export const ROLLER = {
  mudur: { ad: ["Müdür", "Manager", "Kierownik"], yas: 49, ten: 1, sac: "gri", tarz: "kisa", gozluk: true, ust: 0xf2efe6, hirka: 0x3b3f47, alt: 0x2d3138, genis: 1 },
  isark: { ad: ["İş arkadaşı", "Colleague", "Kolega z pracy"], yas: 31, kadin: 1, ten: 1, sac: "siyah", tarz: "at", ust: 0x8fb0c4, alt: 0x37404d },
  musteri: { ad: ["Müşteri", "Customer", "Klient"], yas: 44, ten: 2, sac: "kahve", tarz: "kisa", ust: 0xb0803f, alt: 0x4b4a45 },
  guvenlik: { ad: ["Güvenlik", "Security", "Ochrona"], yas: 38, ten: 2, sac: "siyah", tarz: "kisa", biyik: true, sapka: 0x1f2a44, ust: 0x24304a, alt: 0x1f2636 },
  komsu: { ad: ["Komşu", "Neighbour", "Sąsiadka"], yas: 51, ...KNOWN.selma },
  kapici: { ad: ["Kapıcı", "Caretaker", "Dozorca"], yas: 54, ten: 2, sac: "gri", tarz: "kisa", biyik: true, sapka: 0x5a4a3a, ust: 0x7a6a52, alt: 0x4a4438 },
  usta: { ad: ["Usta", "Repairman", "Fachowiec"], yas: 56, ...KNOWN.usta },
  evsahibi: { ad: ["Ev sahibi", "Landlord", "Właściciel mieszkania"], yas: 61, ten: 1, sac: "gri", tarz: "kel", biyik: true, ust: 0x8c6a4a, yaka: 0xf2efe6, alt: 0x3f3a36, genis: 1 },
  evark: { ad: ["Ev arkadaşı", "Flatmate", "Współlokator"], yas: 23, ten: 1, sac: "kumral", tarz: "kivircik", ust: 0x6a8f4f, alt: 0x43506a },
  doktor: { ad: ["Doktor", "Doctor", "Lekarka"], yas: 41, ...KNOWN.ayse_doc },
  memur: { ad: ["Memur", "Clerk", "Urzędnik"], yas: 46, ten: 1, sac: "kahve", tarz: "kisa", biyik: true, gozluk: true, ust: 0xdfe3d5, hirka: 0x6b6f5c, alt: 0x3f423a },
  hakim: { ad: ["Hâkim", "Judge", "Sędzia"], yas: 55, kadin: 1, ten: 1, sac: "gri", tarz: "topuz", gozluk: true, ust: 0x241d22, yaka: 0xb8252c, etek: 0x241d22 },
  avukat: { ad: ["Avukat", "Lawyer", "Prawnik"], yas: 36, ten: 1, sac: "siyah", tarz: "kisa", ust: 0xf2efe6, hirka: 0x2a2730, alt: 0x26262e },
  polis: { ad: ["Polis", "Police officer", "Policjant"], yas: 34, ten: 1, sac: "siyah", tarz: "kisa", sapka: 0x1d2c55, ust: 0x2c3f73, alt: 0x1d2745 },
  komutan: { ad: ["Komutan", "Commander", "Dowódca"], yas: 43, ten: 2, sac: "siyah", tarz: "kisa", sapka: 0x55614a, ust: 0x5f6b4f, alt: 0x4a5440, genis: 1 },
  er: { ad: ["Asker arkadaşı", "Fellow soldier", "Kolega z wojska"], yas: 21, ten: 2, sac: "siyah", tarz: "kisa", ust: 0x5f6b4f, alt: 0x4a5440 },
  hoca: { ad: ["Hoca", "Teacher", "Nauczycielka"], yas: 45, kadin: 1, ten: 0, sac: "kahve", tarz: "topuz", gozluk: true, ust: 0x54708f, hirka: 0xa9b7a0, etek: 0x3f4450 },
  esnaf: { ad: ["Esnaf", "Shopkeeper", "Sklepikarz"], yas: 47, ten: 2, sac: "siyah", tarz: "kisa", biyik: true, ust: 0xd9d2c0, onluk: 0x2f6f53, alt: 0x4b4a45, genis: 1 },
  galerici: { ad: ["Galerici", "Car dealer", "Sprzedawca aut"], yas: 42, ten: 2, sac: "siyah", tarz: "kisa", gozluk: true, ust: 0xc4544a, alt: 0x2f3138, genis: 1 },
  sofor: { ad: ["Şoför", "Driver", "Kierowca"], yas: 50, ten: 2, sac: "gri", tarz: "kisa", biyik: true, ust: 0x9ab0bd, alt: 0x37404d, genis: 1 },
  kuzen: { ad: ["Kuzen", "Cousin", "Kuzyn"], yas: 26, ten: 1, sac: "siyah", tarz: "kisa", ust: 0xf2efe6, hirka: 0x202634, alt: 0x202634 },
  buyuk: { ad: ["Büyükler", "The elders", "Starsi z rodziny"], yas: 71, ...KNOWN.nine },
  tanidik: { ad: ["Bir tanıdık", "Someone you know", "Ktoś znajomy"], yas: 33, ten: 1, sac: "kumral", tarz: "kisa", ust: 0x9a6f8c, alt: 0x43464f },
};
const TOPS = [0x5b7fa8, 0xb0803f, 0x6a8f4f, 0x9a6f8c, 0x3f7f7a, 0xc0603c, 0x7d6b9c, 0x54708f], LOWS = [0x37404d, 0x4b4a45, 0x3b3b40, 0x47505c], HAIR = ["siyah", "kahve", "kumral", "kahve", "siyah", "siyah"];
const WORK = [[/hemşire|dokt|eczac|psikolog/i, { hirka: 0xf7f7f2 }], [/güvenlik/i, { sapka: 0x1f2a44, ust: 0x24304a }], [/usta|formen|elektrik/i, { ust: 0x2f5f8a, sapka: 0xe0a63a }], [/avukat|banka|yazılım|mühendis|lojistik|insan kaynak/i, { ust: 0xf2efe6, hirka: 0x2b3a55 }], [/esnaf|garson|barista|kuaför/i, { onluk: 0x2f6f53 }], [/taksici|kurye|nakliye/i, { sapka: 0xb8322a }]];

const boyOf = (age) => (age < 2 ? "bebek" : age < 12 ? "cocuk" : age < 17 ? "ergen" : age >= 66 ? "yasli" : "yetiskin");
/** Time shows on everybody: hair greys, backs bend a little, children grow. */
function yasla(look, age) {
  const out = { ...look, boy: boyOf(age), yas: age };
  if (age >= 74) out.sac = "beyaz"; else if (age >= (look.kadin ? 60 : 54) && look.sac !== "beyaz") out.sac = "gri";
  if (age >= 70 && !out.kadin && out.tarz === "kisa") out.tarz = "kel";
  if (age >= 62) out.gozluk = true;
  if (age < 17) { delete out.sakal; delete out.biyik; }
  return out;
}

const startYear = (state) => state.meta?.startYear || state.time?.year || 2027;
const gecen = (state) => Math.max(0, (state.time?.year || 0) - startYear(state));

/** The player: always the red top, so the eye finds itself at once. */
export function oyuncuGorunumu(state) {
  const p = state.player, seed = hash(`${p.name}|${p.birthDate || ""}`), woman = p.gender === "woman", man = p.gender === "man";
  const look = { ad: "sen", kadin: woman ? 1 : 0, ten: seed % 3, sac: pick(HAIR, seed >>> 3), tarz: woman ? pick(["uzun", "kut", "at", "topuz"], seed >>> 6) : man ? pick(["kisa", "kisa", "kivircik"], seed >>> 6) : "kut", ust: 0xc8161d, alt: pick([0x33425a, 0x3b3b40, 0x47505c], seed >>> 9) };
  if (man && p.age >= 24 && (seed >>> 12) % 3 === 0) look.sakal = true;
  return yasla(look, p.age);
}

/** A person of the circle, or a role such as "mudur". */
export function gorunumOf(state, id) {
  if (!id || id === "sen") return oyuncuGorunumu(state);
  if (id === "partner") id = state.social?.currentPartnerNpcId || "elif";
  const role = ROLLER[id], person = state.people?.find((p) => p.id === id);
  if (role && !person) return yasla({ ad: id, ...role }, role.yas);
  const known = KNOWN[id], years = gecen(state), base = Number.isFinite(person?.age) ? person.age : known?.plus != null ? state.player.age - years + known.plus : 30;
  const seed = hash(id), woman = known ? known.kadin : person?.gender === "woman" ? 1 : 0;
  const look = known || { kadin: woman, ten: seed % 3, sac: pick(HAIR, seed >>> 3), tarz: woman ? pick(["uzun", "kut", "at", "topuz"], seed >>> 6) : pick(["kisa", "kivircik", "kisa"], seed >>> 6), ust: pick(TOPS, seed >>> 9), alt: pick(LOWS, seed >>> 12), ...(WORK.find(([re]) => re.test(person?.occupation || ""))?.[1] || {}), ...(!woman && (seed >>> 14) % 3 === 0 ? { biyik: true } : {}), ...((seed >>> 16) % 4 === 0 ? { gozluk: true } : {}) };
  return yasla({ ad: id, ...look }, base + years);
}
/** Age of a person as the page may print it; null when the game does not know it. */
export const yasOf = (state, id) => { const p = state.people?.find((x) => x.id === id); return Number.isFinite(p?.age) || KNOWN[id]?.plus != null ? gorunumOf(state, id).yas : null; };

/** One of the player's children, by their entry in the life. */
export function cocukGorunumu(state, child, age) {
  const seed = hash(child.id || child.name), woman = child.gender ? child.gender === "woman" || child.gender === "girl" : seed % 2;
  return yasla({ ad: child.id || child.name, kadin: woman ? 1 : 0, ten: oyuncuGorunumu(state).ten, sac: pick(HAIR, seed >>> 3), tarz: woman ? pick(["at", "uzun", "kut"], seed >>> 5) : pick(["kisa", "kivircik"], seed >>> 5), ust: pick([0xe0a63a, 0x3f7f7a, 0xc45a77, 0x5b7fa8], seed >>> 7), alt: 0x3b3b40 }, age);
}
export const rolAdi = (id, lang = "tr") => ROLLER[id]?.ad[lang === "en" ? 1 : lang === "pl" ? 2 : 0] || "";

/** Where a job is done, as one of the places of the scene. */
const ISYERI = {
  carsi: "market cashier_big sales_floor shop_owner", kafe: "waiter barista club_staff musician_gig", sokak: "courier taxi driver_logistics municipal security", durak: "",
  atolye: "technician factory electrician warehouse apprentice_craft logistics_lead foreman master_tech construction", kuafor: "hairdresser",
  hastane: "nurse_aide pharmacy_tech nurse nurse_senior doctor_res", sinif: "teacher_aide teacher academic_asst", resmi: "bank_teller clerk_public",
};
const ISTEN = new Map(Object.entries(ISYERI).flatMap(([yer, ids]) => ids.split(" ").filter(Boolean).map((id) => [id, yer])));
export const yerOf = (jobId) => ISTEN.get(jobId) || "is";
export const isYeri = (state) => yerOf(state.career?.jobId);
const ONLUK = { carsi: { onluk: 0x1f6f4f }, kafe: { onluk: 0x2a2b2d }, kuafor: { onluk: 0x3f3a4a }, atolye: { ust: 0x2f5f8a, alt: 0x2f4a6a, etek: undefined }, hastane: { ust: 0x8fc7bd, hirka: 0xf4f6f6 } };
/** What the player wears at work. In an office the red top stays under a jacket. */
export const isKiyafeti = (state) => ({ ...oyuncuGorunumu(state), ...(ONLUK[isYeri(state)] || (state.career?.jobId === "security" ? { ust: 0x24304a, sapka: 0x1f2a44 } : isYeri(state) === "is" ? { hirka: 0x2f3742 } : {})) });
/** Best clothes for a wedding, the usual ones elsewhere. */
export function sokakKiyafeti(state, yer) {
  const look = oyuncuGorunumu(state);
  return yer !== "dugun" ? look : look.kadin ? { ...look, ust: 0x8f1f3a, etek: 0x8f1f3a } : { ...look, ust: 0xf4f1ea, hirka: 0x23262e, alt: 0x23262e };
}
