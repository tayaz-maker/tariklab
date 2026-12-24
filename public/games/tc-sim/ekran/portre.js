/**
 * Portraits on paper: the same people as in the room, drawn from the front.
 * Pure string output, usable before any scene exists and in every language.
 */
const TEN = ["#f0c8a4", "#e2b48c", "#d19f78", "#b98260"], GOLGE = ["#dcae86", "#cc9a70", "#b98560", "#9c6b4a"];
const SAC = { siyah: "#231b18", kahve: "#4a2f22", kumral: "#7a5636", kizil: "#8c4324", gri: "#9c9892", beyaz: "#dcdcd6" };
const hex = (n) => `#${(n ?? 0x3f6277).toString(16).padStart(6, "0")}`;

// Once the room can draw, the same people sit for a real portrait; the drawing stays for devices without it.
const CEKIM = new Map(), sira = new Map();
let cizen = null, saat = 0, cekiliyor = false;
const yuzAdi = (look, ruh, tam) => JSON.stringify([tam ? "boy" : "", ruh, look.ten, look.sac, look.tarz, look.boy, look.kadin, look.ust, look.hirka, look.yaka, look.onluk, look.sakal, look.biyik, look.gozluk, look.sapka, look.ortu, look.genis, look.etek && 1]);
/** `draw(look)` resolves to a picture; the room hands it over when it is ready and takes it back when it goes. */
export function portreCizeni(draw) { cizen = draw; if (cizen) cek(); }
function cek() {
  if (saat || cekiliyor || !cizen || !sira.size) return;
  const run = window.requestIdleCallback || ((f) => setTimeout(f, 60));
  saat = run(async () => {
    saat = 0; if (!cizen) return;
    const [key, look] = sira.entries().next().value || []; if (!key) return;
    sira.delete(key);
    cekiliyor = true;
    let src = ""; try { src = await cizen(look); } catch { /* the drawing stays */ }
    cekiliyor = false;
    if (src) { CEKIM.set(key, src); if (CEKIM.size > 160) { const [en, eski] = CEKIM.entries().next().value; URL.revokeObjectURL(eski); CEKIM.delete(en); } document.querySelectorAll("svg[data-yuz]").forEach((el) => { if (el.dataset.yuz !== key) return; const img = document.createElement("img"); img.className = "portre"; img.alt = el.getAttribute("aria-label") || ""; img.src = src; img.draggable = false; if (!img.alt) img.setAttribute("aria-hidden", "true"); el.replaceWith(img); }); }
    cek();
  }, { timeout: 400 });
}

/** `ruh`: iyi, dusuk or gergin changes brows and mouth. */
/** `tam`: the whole figure, where the room can draw it; the bust stands in until then. */
export function portre(look, { ruh = "iyi", zemin = "#263641", etiket = "", tam = false } = {}) {
  const key = yuzAdi(look, ruh, tam), done = CEKIM.get(key);
  if (done) return `<img class="portre" src="${done}" alt="${etiket}"${etiket ? "" : ' aria-hidden="true"'} draggable="false">`;
  if (typeof window !== "undefined" && typeof document !== "undefined") { sira.set(key, { ...look, ruh, tam }); cek(); }
  const ten = TEN[look.ten ?? 1], golge = GOLGE[look.ten ?? 1], sac = SAC[look.sac] || "#231b18", ust = hex(look.ust), t = look.tarz || "kisa", kid = look.boy === "bebek" || look.boy === "cocuk";
  const back = [], front = [];
  if (look.boy === "bebek") { /* a baby has a curl, not a hairstyle */ }
  else if (t === "uzun") back.push(`<path d="M27 40c-3 14-4 30-2 40h46c2-10 1-26-2-40z" fill="${sac}"/>`);
  else if (t === "kut") back.push(`<path d="M27 40c-2 8-2 16 0 22h42c2-6 2-14 0-22z" fill="${sac}"/>`);
  else if (t === "at") back.push(`<path d="M66 28c12 2 13 18 8 32-3-8-8-14-12-18z" fill="${sac}"/>`);
  else if (t === "topuz") back.push(`<circle cx="48" cy="13" r="8.5" fill="${sac}"/>`);
  else if (t === "yemeni") back.push(`<path d="M22 44c0-20 12-31 26-31s26 11 26 31c0 12-3 24-8 33H30c-5-9-8-21-8-33z" fill="${hex(look.ortu ?? 0xb5432f)}"/>`);
  // Shoulders, collar, cardigan
  const w = look.genis ? 40 : kid ? 27 : look.kadin ? 32 : 36;
  const a = 48 - w, z = 48 + w;
  back.push(`<path d="M${a} 100C${a} 84 ${a + 11} 76 38 74h20C${z - 11} 76 ${z} 84 ${z} 100z" fill="${ust}"/>`);
  if (look.hirka) back.push(`<path d="M${a} 100C${a} 84 ${a + 11} 76 38 74l6 26zM${z} 100C${z} 84 ${z - 11} 76 58 74l-6 26z" fill="${hex(look.hirka)}"/>`);
  if (look.onluk) back.push(`<path d="M36 100V84h24v16z" fill="${hex(look.onluk)}"/>`);
  back.push(`<path d="M41 62h14v13c0 4-14 4-14 0z" fill="${golge}"/>`);
  if (look.yaka) back.push(`<path d="M38 73l10 8 10-8 3 5-13 9-13-9z" fill="${hex(look.yaka)}"/>`);
  // Head
  const head = `<ellipse cx="29.5" cy="47" rx="3.6" ry="5" fill="${golge}"/><ellipse cx="66.5" cy="47" rx="3.6" ry="5" fill="${golge}"/><path d="M30 42c0-14 8-21 18-21s18 7 18 21c0 15-8 26-18 26S30 57 30 42z" fill="${ten}"/>`;
  if (look.sakal) front.push(`<path d="M30.4 46c.6 14 8 22 17.600 22s17-8 17.600-22c-3 7-6 9-9 9.500-3-2.600-14.200-2.600-17.200 0-3-.5-6-2.500-9-9.500z" fill="${sac}"/>`);
  front.push(`<circle cx="36.500" cy="52" r="3.400" fill="#e08a74" opacity=".38"/><circle cx="59.500" cy="52" r="3.400" fill="#e08a74" opacity=".38"/>`);
  const brow = ruh === "gergin" ? [2.2, 0] : ruh === "dusuk" ? [-1.4, 1.2] : [0, 0];
  front.push(`<path d="M36 ${39.500 + brow[1]}q4-2.400 8 ${brow[0]}M60 ${39.500 + brow[1]}q-4-2.400-8 ${brow[0]}" stroke="${look.sac === "beyaz" || look.sac === "gri" ? "#7d7973" : sac}" stroke-width="${kid ? 1.400 : 2}" fill="none" stroke-linecap="round"/>`);
  front.push(`<circle cx="40.500" cy="45" r="${kid ? 2.900 : 2.100}" fill="#211a17"/><circle cx="55.500" cy="45" r="${kid ? 2.900 : 2.100}" fill="#211a17"/><path d="M47 47.500q1.800 3.200 0 4.400" stroke="${golge}" stroke-width="1.700" fill="none" stroke-linecap="round"/>`);
  if (look.biyik) front.push(`<path d="M39.500 57c1.500-3.600 6-4 8.500-1.800 2.500-2.200 7-1.800 8.500 1.800-3 1.600-6.500 1.400-8.500.4-2 1-5.500 1.200-8.500-.4z" fill="${sac}"/>`);
  else front.push(`<path d="${ruh === "gergin" ? "M43 59h10" : ruh === "dusuk" ? "M43 60q5-3 10 0" : "M42.500 57.500q5.500 4.200 11 0"}" stroke="${look.sakal ? "#f0d2c0" : "#9c4a3e"}" stroke-width="2" fill="none" stroke-linecap="round"/>`);
  if (look.gozluk) front.push(`<g fill="none" stroke="#2a2320" stroke-width="1.700"><circle cx="40.500" cy="45" r="5.600"/><circle cx="55.500" cy="45" r="5.600"/><path d="M46.100 44.500q1.900-1.400 3.800 0"/></g>`);
  // Hair over the forehead
  if (look.boy === "bebek") front.push(`<path d="M44 21c1-5 7-6 8-2 .800 3-3 4-4.500 2.200M36 27c6-6 18-6 24 0-8-3-16-3-24 0z" fill="${sac}" stroke="${sac}" stroke-width="1.400" stroke-linecap="round"/>`);
  else if (t === "kel") front.push(`<path d="M29.500 45c-1.600-7 0-12 3-15.500.3 4 .3 9-1 15.500zM66.500 45c1.600-7 0-12-3-15.500-.3 4-.3 9 1 15.500z" fill="${sac}"/>`);
  else if (t === "yemeni") front.push(`<path d="M28 46c-1-16 8-27 20-27s21 11 20 27c-1.500-9-8-15-20-15s-18.500 6-20 15z" fill="${hex(look.ortu ?? 0xb5432f)}"/>`);
  else if (t === "kivircik") front.push(`<g fill="${sac}">${[[31, 33], [34, 26], [40, 21], [47, 19], [54, 20.500], [60, 25], [65, 32], [37, 29], [45, 26], [53, 26], [60, 31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6"/>`).join("")}</g>`);
  else if (t === "kisa") front.push(`<path d="M29 42c-1.500-15 7-24.500 19-24.500S68.500 27 67 42c-1.500-5-3-8.500-5.500-11-5 2-15 2.500-21.500-1.500-5 2-9.500 6.500-11 12.500z" fill="${sac}"/>`);
  else front.push(`<path d="M28.500 46C27 29 35 17.500 48 17.500S69 29 67.500 46c-1-7-4-11.500-8-15-4 3.500-13 5-20 3.500-5 1.500-9.500 5.500-11 11.500z" fill="${sac}"/>`);
  if (look.sapka) front.push(`<path d="M27 33c0-11 9-17.500 21-17.500S69 22 69 33z" fill="${hex(look.sapka)}"/><path d="M27 31.500h42c4 0 6 1.500 6 4H27z" fill="${hex(look.sapka)}" style="filter:brightness(.78)"/>`);
  const scale = kid ? "translate(48 58) scale(1.05) translate(-48 -58)" : "";
  return `<svg class="portre" data-yuz="${key.replaceAll('"', "&quot;")}" viewBox="8 6 80 88" ${etiket ? `role="img" aria-label="${etiket}"` : 'aria-hidden="true"'} focusable="false"><rect x="8" y="6" width="80" height="88" fill="${zemin}"/><g${scale ? ` transform="${scale}"` : ""}>${back.join("")}${head}${front.join("")}</g></svg>`;
}
