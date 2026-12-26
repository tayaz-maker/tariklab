export const NAVIGATION_ITEMS = [
  { label: "Bugün", view: "dashboard" },
  { label: "Gelenler", view: "inbox" },
  { label: "Sen", view: "character" },
  { label: "Hafta", view: "calendar" },
  { label: "Para", view: "finance" },
  { label: "Bankalar", view: "banks" },
  { label: "Araç", view: "emlak" },
  { label: "Çarşı", view: "market" },
  { label: "İş", view: "career" },
  { label: "Eğitim", view: "education" },
  { label: "İnsanlar", view: "people" },
  { label: "Yakınlar", view: "relationships" },
  { label: "Ev", view: "home" },
  { label: "Şehir Haritası", view: "city" },
  { label: "Zaman / Odak", view: "decisions" },
  { label: "Hedefler", view: "goals" },
  { label: "Kayıt", view: "saves" },
  { label: "Ayarlar", view: "settings" },
  { label: "Beden", view: "body" },
  { label: "Geçmiş", view: "history" },
  { label: "Yıl dosyası", view: "yearbook" },
  { label: "Telefon", view: "telefon" },
  { label: "Al-Sat", view: "esya" },
  { label: "Kumar", view: "kumar" },
  { label: "Saat", view: "saat" },
  { label: "e-Vatandaş", view: "evatandas" },
];

export const getNavigationTarget = (view) =>
  NAVIGATION_ITEMS.some((item) => item.view === view) ? view : null;
// One canonical screen per route; quick access never creates another renderer.
/** The menu: six tiles and a short list. */
export const MENU_PRIMARY = ["dashboard", "decisions", "telefon", "finance", "character", "goals"];
export const MENU_REST = ["career", "education", "saat", "history", "yearbook", "settings", "saves"];
/** What lives in the telephone: talk, money, places. Neighbours in a group are tabs of each other. */
export const PHONE_GROUPS = [
  ["inbox", "people", "relationships", "calendar"],
  ["banks", "market", "esya", "emlak", "kumar"],
  ["city", "home", "evatandas"],
];
export const PHONE_APPS = PHONE_GROUPS.flat();
/** What opens from the watch on the wrist. */
export const WATCH_APPS = ["body"];
const screenNames = {
  tr: ["Hayatın", "Mesajlar", "Sen", "Takvim", "Paran ve borcun", "Bankalar", "Araç al, sat", "Çarşı", "İş ve kariyer", "Eğitim", "Rehber", "Yakınların", "Ev ve konut", "Şehir haritası", "Haftalık kararlar", "Hedefler", "Kayıtlar", "Ayarlar", "Beden ve sağlık", "Olay geçmişi", "Yıl dosyası", "Telefon", "Eşya al, sat", "Kumar", "Kol saatin", "Resmî işlerin"],
  en: ["Your life", "Messages", "You", "Calendar", "Money and debts", "Banks", "Buy or sell a vehicle", "Market", "Work and career", "Education", "Contacts", "Loved ones", "Home and housing", "City map", "Weekly decisions", "Goals", "Saves", "Settings", "Body and health", "Event history", "Yearbook", "Phone", "Buy and sell things", "Gambling", "Your watch", "Official matters"],
  pl: ["Twoje życie", "Wiadomości", "Ty", "Kalendarz", "Finanse i długi", "Banki", "Kup lub sprzedaj pojazd", "Sklep", "Praca i kariera", "Edukacja", "Kontakty", "Twoi bliscy", "Dom i mieszkanie", "Mapa miasta", "Decyzje tygodnia", "Cele", "Zapisy", "Ustawienia", "Ciało i zdrowie", "Historia wydarzeń", "Rocznik", "Telefon", "Kup i sprzedaj rzeczy", "Hazard", "Twój zegarek", "Sprawy urzędowe"],
};
export function screenTitle(view, language = "tr") {
  const index = NAVIGATION_ITEMS.findIndex(item => item.view === view);
  return (screenNames[language] || screenNames.tr)[index] || screenNames.tr[0];
}
export function screenFromLocation(location) {
  try { return getNavigationTarget(new URLSearchParams((location?.hash || "").slice(1)).get("screen") || new URLSearchParams(location?.search || "").get("screen")); }
  catch { return null; }
}
