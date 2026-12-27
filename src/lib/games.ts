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

export type GameCategory = "strategy" | "life";

/** Portal-only grouping: the two shelves of the home page. Routes and saves stay with the catalogue below. */
export const GAME_CATEGORIES: ReadonlyArray<{ id: GameCategory; slugs: readonly string[] }> = [
  // A throne, a gang, a dynasty, a neighbourhood, a village, a camper: you hold something together and answer for it.
  { id: "strategy", slugs: ["fetret", "cete-savaslari", "hanedanian", "racon", "son-kasaba", "irrevocable"] },
  // One life among neighbours.
  { id: "life", slugs: ["social-engine", "tc-sim", "tc-sim-boardworld", "apartman", "addicted", "son-100-gun", "clocked"] },
];

export const HTML5_SLUGS = [
  "hanedanian",
  "racon",
  "tc-sim",
  "tc-sim-boardworld",
  "apartman",
  "son-kasaba",
  "ihtilal",
  "fetret",
  "addicted",
  "son-100-gun",
  "irrevocable",
  "clocked",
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
    slug: "son-100-gun",
    title: "Son 100 Gün",
    subtitle: "18+ · Yüz günün, üç işin, dokuz sonun var. Kapıyı çalanlara, küsenlere ve deftere dikkat.",
    status: "live",
    href: "/oyna/son-100-gun",
    icon: "son-100-gun",
    meta: { genre: "Hayat · hikâye · 18+", pace: "20 hafta · 30-40 dakika", accent: "#b9742c", badge: "Yeni" },
  },
  {
    slug: "irrevocable",
    title: "Irrevocable",
    subtitle: "18+ · Bir karavan, bir köpek, altmış bir durak. New York'tan Alaska'ya, oradan dünyanın ucuna; dönüş yok.",
    status: "live",
    href: "/oyna/irrevocable",
    icon: "irrevocable",
    meta: { genre: "Yol · yaşam · 18+", pace: "61 durak · 3-5 saat", accent: "#c8762c", badge: "Yeni" },
  },
  {
    slug: "clocked",
    title: "CLOCKED",
    subtitle: "18+ · Kolundaki saat hem ömrün hem cüzdanın. Akrep Sokağı'nda otuz gün; sıfırı gören gider.",
    status: "live",
    href: "/oyna/clocked",
    icon: "clocked",
    meta: { genre: "Hayatta kalma · 18+", pace: "30 gün · tek hayat", accent: "#2fd39a", badge: "Yeni" },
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
    slug: "apartman",
    title: "Apartman",
    subtitle: "On altı komşu, bir asansör, haftada bir toplantı. Kapı çal, söz ver, oy topla.",
    status: "live",
    href: "/oyna/apartman",
    icon: "apartman",
    meta: { genre: "Bina yönetimi", pace: "Kısa seanslar", accent: "#5a6f8c" },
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
    slug: "ihtilal",
    title: "İhtilâl",
    subtitle: "Hüküm yazılır. Arşiv unutmaz.",
    status: "archived",
    href: "/oyna/ihtilal",
    icon: "ihtilal",
  },
];
