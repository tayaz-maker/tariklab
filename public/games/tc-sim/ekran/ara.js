/** The search box of the long lists: jobs, schools and people. It only hides rows; nothing is chosen or saved. */
import { ikon } from "./ikon.js?v=10";
import { soz } from "./dil.js?v=10";

const LISTELER = { career: ".satirlar > li", education: ".satirlar > li", people: ".person-select" };
const aranan = {};
/** "sofor" finds "Şoför": case, accents and the dotless ı do not matter. */
export const sade = (text) => String(text).toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/ł/g, "l");

export function listeAra(view, root) {
  const selector = LISTELER[view], rows = selector ? [...(root?.querySelectorAll?.(selector) || [])] : [];
  if (rows.length < 6) return;
  const box = document.createElement("div"), first = view === "people" ? rows[0] : rows[0].closest(".panel, .kat");
  box.className = "ara";
  box.innerHTML = `<label class="desk-search-label">${ikon("ara")}<input type="search" class="desk-search" autocomplete="off" enterkeyhint="search" placeholder="${soz("Bu bölümde ara", "Search this section", "Szukaj w tej sekcji")}" aria-label="${soz("Bu bölümde ara", "Search this section", "Szukaj w tej sekcji")}"></label><p class="desk-empty" role="status" hidden>${soz("Aradığın burada yok. Başka bir kelime dene.", "Nothing like that here. Try another word.", "Nie ma tu nic takiego. Spróbuj innego słowa.")}</p>`;
  first.before(box);
  const input = box.querySelector("input"), empty = box.querySelector(".desk-empty"), folds = [...new Set(rows.map((row) => row.closest(".kat")).filter(Boolean))], groups = [...new Set(rows.map((row) => row.closest(".kat, .panel")).filter(Boolean))];
  const wasOpen = new Map();
  const suz = () => {
    const query = sade(input.value.trim()); aranan[view] = input.value;
    let found = 0;
    for (const row of rows) { row.hidden = Boolean(query) && !sade(row.textContent).includes(query); if (!row.hidden) found += 1; }
    for (const group of groups) group.hidden = Boolean(query) && !rows.some((row) => group.contains(row) && !row.hidden);
    for (const fold of folds) { if (query) { if (!wasOpen.has(fold)) wasOpen.set(fold, fold.open); fold.open = true; } else if (wasOpen.has(fold)) { fold.open = wasOpen.get(fold); wasOpen.delete(fold); } }
    empty.hidden = !query || found > 0;
  };
  input.value = aranan[view] || ""; input.addEventListener("input", suz); if (input.value) suz();
}
