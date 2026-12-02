/** Türkçe hâl ekleri: özel adlara kesme işaretiyle doğru eki getirir (ünlü uyumu ve kaynaştırma harfi). */
const UNLULER = "aeıioöuüâîûAEIİOÖUÜÂÎÛ";
const KALIN = "aıouâûAIOU";
const DAR = { a: "ı", ı: "ı", â: "ı", e: "i", i: "i", î: "i", o: "u", u: "u", û: "u", ö: "ü", ü: "ü" };

function sonUnlu(ad) {
  for (let i = ad.length - 1; i >= 0; i--) if (UNLULER.includes(ad[i])) return ad[i];
  return "e";
}

function sonHarf(ad) {
  for (let i = ad.length - 1; i >= 0; i--) if (/\p{L}/u.test(ad[i])) return ad[i];
  return "";
}

const kucuk = (h) => h.toLocaleLowerCase("tr");

/** Belirtme hâli: Mehmed'i, Süleyman'ı, Musa Çelebi'yi. */
export function iHali(ad) {
  const dar = DAR[kucuk(sonUnlu(ad))] ?? "i";
  return `${ad}'${UNLULER.includes(sonHarf(ad)) ? "y" : ""}${dar}`;
}

/** Yönelme hâli: Mehmed'e, Süleyman'a, Musa Çelebi'ye. */
export function eHali(ad) {
  const genis = KALIN.includes(sonUnlu(ad)) ? "a" : "e";
  return `${ad}'${UNLULER.includes(sonHarf(ad)) ? "y" : ""}${genis}`;
}

/** İlgi hâli: Mehmed'in, Süleyman'ın, Musa Çelebi'nin. */
export function inHali(ad) {
  const dar = DAR[kucuk(sonUnlu(ad))] ?? "i";
  return `${ad}'${UNLULER.includes(sonHarf(ad)) ? "n" : ""}${dar}n`;
}

/** "da / de" bağlacı: ayrı yazılır, yalnız ünlü uyumuna uyar (Bursa da, Edirne de, Üsküp uçları da). */
export function daBaglaci(ad) {
  return KALIN.includes(sonUnlu(ad)) ? "da" : "de";
}
