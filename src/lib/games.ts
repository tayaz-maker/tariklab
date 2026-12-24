export type CatalogGame = {
  slug: string;
  title: string;
  subtitle: string;
  status: "live" | "soon" | "archived";
  href: string | null;
  icon: string;
  /** Portal presentation only: play style, pace and cover accent. */
  meta?: { genre: string; pace: string; accent: string; badge?: string };
};

/** The portal's hero slot. */
export const FEATURED_SLUG = "tc-sim-boardworld";

export type GameCategory = "strategy" | "life" | "dossier" | "tabletop";

/**
 * Portal-only grouping. Routes, game status and each game's save namespace stay
 * owned by the game catalogue above/below; this simply gives the home screen a
 * readable first choice without filtering or hiding any playable game.
 */
export const GAME_CATEGORIES: ReadonlyArray<{ id: GameCategory; slugs: readonly string[] }> = [
  // Territory, turf and state power: you grow and hold something on a map.
  { id: "strategy", slugs: ["cete-savaslari", "hanedanian", "racon", "fetret", "bukucu", "tc-sim-devlet", "esik"] },
  // One life, one building, one village, one hundred days: running people over time.
  { id: "life", slugs: ["social-engine", "tc-sim", "tc-sim-boardworld", "apartman", "addicted", "son-kasaba", "son-100-gun"] },
  // Read the record, connect the evidence, decide.
  { id: "dossier", slugs: ["kayip-telefon", "ihtilal"] },
  // Short table sessions: the two card duels and the four classic board and puzzle games.
  { id: "tabletop", slugs: ["veto-h", "gett-oh", "satranc", "amiral-batti", "peg-solitaire", "labirent"] },
];

export const HTML5_SLUGS = [
  "hanedanian",
  "labirent",
  "peg-solitaire",
  "satranc",
  "amiral-batti",
  "racon",
  "bukucu",
  "tc-sim",
  "tc-sim-boardworld",
  "apartman",
  "son-100-gun",
  "kayip-telefon",
  "tc-sim-devlet",
  "son-kasaba",
  "veto-h",
  "gett-oh",
  "ihtilal",
  "esik",
  "fetret",
  "addicted",
] as const;

export type Html5Slug = (typeof HTML5_SLUGS)[number];

/** Public route aliases. Each game owns its save namespace and migration policy. */
export const PLAY_ALIASES: Record<string, string> = {
  hanedan: "hanedanian",
  "son-koy-manager": "son-kasaba",
};

export function canonicalPlaySlug(slug: string): string {
  return PLAY_ALIASES[slug] || slug;
}

export function isHtml5Slug(slug: string): slug is Html5Slug {
  return (HTML5_SLUGS as readonly string[]).includes(canonicalPlaySlug(slug) as Html5Slug);
}

export const GAMES: CatalogGame[] = [
  {
    slug: "social-engine",
    title: "SOCIAL ENGINE",
    subtitle: "DARAMCIK’ta işini, çevreni ve nasıl bir hayat süreceğini seç.",
    status: "live",
    href: "/oyna/social-engine",
    icon: "hayat",
    meta: { genre: "Şehir & suç", pace: "Prototip", accent: "#6b5b95", badge: "Geliştiriliyor" },
  },
  {
    slug: "cete-savaslari",
    title: "Çete Savaşları",
    subtitle: "Racon, semt, nakit TL.",
    status: "live",
    href: "/cete-savaslari",
    icon: "cete",
    meta: { genre: "Yeraltı simülasyonu", pace: "Uzun kampanya", accent: "#c45c4a" },
  },
  {
    slug: "hanedanian",
    title: "HANEDANIAN",
    subtitle: "Bir aile, yüz yıl, kırk iki il. Çocuklarını yetiştir, evlendir, sefere yolla; Kurultay'da çoğunluğu topla.",
    status: "live",
    href: "/oyna/hanedanian",
    icon: "hanedan",
    meta: { genre: "Hanedan stratejisi", pace: "Uzun kampanya", accent: "#b08968" },
  },
  {
    slug: "racon",
    title: "Racon Manager",
    subtitle: "Adamlar ölür. İsim kalır.",
    status: "live",
    href: "/oyna/racon",
    icon: "racon",
    meta: { genre: "Mahalle yönetimi", pace: "Sezonluk", accent: "#9a6a3a" },
  },
  {
    slug: "fetret",
    title: "FETRET 1402-1413",
    subtitle: "Ankara'dan sonra taht boş. Dört şehzade, on bir yıl; sonunda tek biri kalır.",
    status: "live",
    href: "/oyna/fetret",
    icon: "fetret",
    meta: { genre: "Tarihî strateji", pace: "1-2 saat", accent: "#a8802a", badge: "Yeni" },
  },
  {
    slug: "addicted",
    title: "ADDICTED",
    subtitle: "18+ · Otuz gün, bir bağımlılık. Direnecek misin, yoksa maskeyi mi taşıyacaksın? Kimse bilmeyecek; ta ki bilene kadar.",
    status: "live",
    href: "/oyna/addicted",
    icon: "addicted",
    meta: { genre: "Hayat · RPG · 18+", pace: "30 gün · 1-2 saat", accent: "#c95a9a", badge: "Yeni" },
  },
  {
    slug: "tc-sim",
    title: "TC SIM",
    subtitle: "Klasik TC SIM: İstanbul'da 18 yaşında başlayan tek bir hayat. Haftalık kararlar, yıllarca süren sonuçlar.",
    status: "live",
    href: "/oyna/tc-sim",
    icon: "tc-sim",
    meta: { genre: "Hayat · klasik", pace: "Haftalık tempo", accent: "#3f7d6e" },
  },
  {
    slug: "tc-sim-boardworld",
    title: "TC SIM: Boardworld",
    subtitle: "Üç şehir, 31 gerçek ilçe. İş bul, ev tut, insanlarla tanış; hayatını saat saat kur.",
    status: "live",
    href: "/oyna/tc-sim-boardworld",
    icon: "hayat",
    meta: { genre: "Hayat · açık dünya", pace: "Saat saat", accent: "#2f6b57", badge: "Yeni harita" },
  },
  {
    slug: "bukucu",
    title: "Son Mahalle Bükücü",
    subtitle: "İstanbul tapusu. Semti tutan büker. Para TL.",
    status: "archived",
    href: "/oyna/bukucu",
    icon: "bukucu",
  },
  {
    slug: "labirent",
    title: "Labirent",
    subtitle: "Kapalı yollar, tek çıkış.",
    status: "archived",
    href: "/oyna/labirent",
    icon: "labirent",
  },
  {
    slug: "peg-solitaire",
    title: "Tek Taş",
    subtitle: "Atla, bir tane bırak.",
    status: "archived",
    href: "/oyna/peg-solitaire",
    icon: "tek-tas",
  },
  {
    slug: "satranc",
    title: "Satranç",
    subtitle: "Tahta, hamle, şah mat.",
    status: "archived",
    href: "/oyna/satranc",
    icon: "satranc",
  },
  {
    slug: "amiral-batti",
    title: "Amiral Battı",
    subtitle: "Izgarada filo. İsabet, ıska, battı.",
    status: "archived",
    href: "/oyna/amiral-batti",
    icon: "amiral",
  },
  {
    slug: "apartman",
    title: "Apartman",
    subtitle: "On altı komşu, bir asansör, haftada bir toplantı. Kapı çal, söz ver, oy topla.",
    status: "live",
    href: "/oyna/apartman",
    icon: "apartman",
    meta: { genre: "Bina yönetimi", pace: "Kısa seanslar", accent: "#5a6f8c" },
  },
  {
    slug: "kayip-telefon",
    title: "Kayıp Telefon",
    subtitle: "Bir telefon kaybolur. İçindeki hayat ortaya çıkar.",
    status: "archived",
    href: "/oyna/kayip-telefon",
    icon: "kayip-telefon",
  },
  {
    slug: "son-100-gun",
    title: "Son 100 Gün",
    subtitle: "Son yüz gün. Her kararın ağırlığı artıyor.",
    status: "archived",
    href: "/oyna/son-100-gun",
    icon: "son-100-gun",
  },
  {
    slug: "tc-sim-devlet",
    title: "TC SIM: DEVLET",
    subtitle: "Çok dönemli devlet simülasyonu. Kurumlar, ekonomi ve toplum 1923'ten 2030'a.",
    status: "archived",
    href: "/oyna/tc-sim-devlet",
    icon: "tc-sim-devlet",
  },
  {
    slug: "son-kasaba",
    title: "SON KÖY MANAGER",
    subtitle: "Herkes gidiyor. Sen kalıp köyü ayakta tutmaya çalışıyorsun.",
    status: "live",
    href: "/oyna/son-koy-manager",
    icon: "son-kasaba",
    meta: { genre: "Köy yönetimi", pace: "Mevsimlik", accent: "#9a7b4f" },
  },
  {
    slug: "veto-h",
    title: "VETO-H!",
    subtitle: "Seçim gecesi. Kampanyanı kur, rakibinin hamlesine cevap ver.",
    status: "archived",
    href: "/oyna/veto-h",
    icon: "veto-h",
  },
  {
    slug: "gett-oh",
    title: "GETT-OH!",
    subtitle: "İstanbul gecesi. Adamını sahaya sür, raconunu kartlarla koy.",
    status: "archived",
    href: "/oyna/gett-oh",
    icon: "gett-oh",
  },
  {
    slug: "ihtilal",
    title: "İhtilâl",
    subtitle: "Hüküm yazılır. Arşiv unutmaz.",
    status: "archived",
    href: "/oyna/ihtilal",
    icon: "ihtilal",
  },
  {
    slug: "esik",
    title: "Kıyı Eşiği",
    subtitle: "Kurgusal kıyıda rıhtım, merdiven, rampa ve köprü. Kopuk erişimin nedeni yazılır.",
    status: "archived",
    href: "/oyna/esik",
    icon: "esik",
  },
];
