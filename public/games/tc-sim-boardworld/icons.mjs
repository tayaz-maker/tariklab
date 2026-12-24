import { capital } from "./i18n.mjs";

/** One line-icon family for the whole game: 24 grid, 1.9 stroke, drawn here. */
const P = {
  health: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.2 4.3 4.3 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10z"/>',
  energy: '<path d="M13 3 5.500 13.500H11L10 21l8-11h-5.500z"/>',
  food: '<path d="M4 11h16a8 8 0 0 1-5 7.400V20H9v-1.600A8 8 0 0 1 4 11z"/><path d="M9 8c-1-1.200 1-2.300 0-3.800M13 8c-1-1.200 1-2.300 0-3.800"/>',
  stress: '<path d="M7 17.500a4 4 0 0 1-.6-7.950A5.500 5.500 0 0 1 17 8.500a4.500 4.500 0 0 1 .5 9z"/><path d="m12.500 11-2 3h3l-2 3"/>',
  coin: '<circle cx="12" cy="12" r="8"/><path d="M10.500 7.500V16M8.500 11.500l5-1.700M8.500 14l5-1.700M10.500 16c3 0 5-1.500 5-4"/>',
  bank: '<path d="M4 10 12 5l8 5zM6 10v7M10 10v7M14 10v7M18 10v7M4 19.500h16"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12l3 2"/>',
  work: '<rect x="4" y="8" width="16" height="11" rx="2"/><path d="M9 8V6.500A1.500 1.500 0 0 1 10.500 5h3A1.500 1.500 0 0 1 15 6.500V8M4 13h16"/>',
  apply: '<path d="M7 4h7l4 4v12H7zM14 4v4h4M10 12h5M10 15.500h5"/>',
  shop: '<path d="M5 10v9h14v-9M4 10l1.500-5h13L20 10a2.700 2.700 0 0 1-5.300 0 2.700 2.700 0 0 1-5.400 0A2.700 2.700 0 0 1 4 10zM10 19v-4.500h4V19"/>',
  basket: '<path d="M4.500 10h15l-1.700 9H6.200zM8.500 10 11 5M15.500 10 13 5"/>',
  bed: '<path d="M4 18V7M4 14.500h16V18M20 14.500V12a2 2 0 0 0-2-2h-7v4.500"/><circle cx="7.500" cy="11.500" r="1.500"/>',
  rest: '<path d="M5 9h12v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM17 10.500h1.500a2 2 0 0 1 0 4H17M8.500 6c-.7-.9.7-1.500 0-2.500M12.500 6c-.7-.9.700-1.500 0-2.500"/>',
  gym: '<path d="M4 9.500v5M7 7.500v9M17 7.500v9M20 9.500v5M7 12h10"/>',
  book: '<path d="M12 7c-2-1.500-4.500-1.800-7-1.500v12c2.500-.3 5 0 7 1.500 2-1.500 4.500-1.800 7-1.500v-12C16.500 5.200 14 5.500 12 7zM12 7v12"/>',
  practice: '<path d="m5 19 1-4L16.500 4.500l3 3L9 18zM14 7l3 3"/>',
  chat: '<path d="M5 6h14v9.500h-7L8 19v-3.500H5z"/><path d="M8.500 9.500h7M8.500 12.200h4.500"/>',
  phone: '<path d="M7 4.500h3l1 4-2 1.300a10 10 0 0 0 5.200 5.200l1.300-2 4 1v3A2 2 0 0 1 17.500 19 13 13 0 0 1 5 6.500a2 2 0 0 1 2-2z"/>',
  people: '<circle cx="9" cy="9" r="3"/><path d="M3.500 18.500c.5-3.300 2.700-5 5.500-5s5 1.700 5.500 5M15.500 6.500a2.700 2.700 0 0 1 0 5.200M17 14c2 .4 3.200 1.900 3.500 4.500"/>',
  person: '<circle cx="12" cy="8.500" r="3.500"/><path d="M5.500 19.500c.7-3.700 3.200-5.500 6.500-5.500s5.800 1.800 6.500 5.500"/>',
  family: '<circle cx="8" cy="8" r="2.700"/><circle cx="16" cy="8" r="2.700"/><circle cx="12" cy="14.200" r="2"/><path d="M3.500 18.500c.3-3 1.700-4.700 4-5M20.500 18.500c-.3-3-1.700-4.700-4-5M8.800 20c.3-1.700 1.500-2.600 3.200-2.600s2.900.900 3.200 2.600"/>',
  heartbeat: '<path d="M3.500 12.500H8l1.700-4 3 8 2-4h5.800"/>',
  pin: '<path d="M12 20.500s-6.500-5.700-6.500-10.500a6.500 6.500 0 0 1 13 0c0 4.800-6.500 10.500-6.500 10.500z"/><circle cx="12" cy="10" r="2.300"/>',
  route: '<circle cx="6.500" cy="18" r="2"/><circle cx="17.500" cy="6" r="2"/><path d="M8.500 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.500"/>',
  walk: '<circle cx="13" cy="5" r="1.700"/><path d="m9 20 2.500-5.500L10 11l3-2.500 2 2.500h3M10 11l-2.500 1.500M12.500 14.500l2.500 2V20"/>',
  home: '<path d="m4 11.500 8-7 8 7M6 10v9.500h12V10M10 19.500V14h4v5.500"/>',
  key: '<circle cx="8.500" cy="14.500" r="3.500"/><path d="m11 12 7.500-7.500M15.500 7.500l2.500 2.500M13.500 9.500l2 2"/>',
  office: '<path d="M6 20V5h8v15M14 9.500h4.500V20M4 20h16M8.500 8.500h3M8.500 12h3M8.500 15.500h3"/>',
  tree: '<path d="M12 20.500v-7M12 13.500a5 5 0 0 1-4.500-7.300 4.700 4.700 0 0 1 9 0A5 5 0 0 1 12 13.500zM12 17l2.500-2"/>',
  school: '<path d="m3 9.500 9-4.500 9 4.500-9 4.500zM7 11.500V16c1.500 1.300 3 2 5 2s3.500-.7 5-2v-4.500M21 9.500v5"/>',
  civic: '<path d="M4 9.500 12 5l8 4.500zM5.500 19.500h13M7 12v5M12 12v5M17 12v5"/>',
  city: '<path d="M4 20V9l5-2.500V20M9 20V4.500l6 3V20M15 11h5v9M3 20h18M12 10v.01M12 13.500v.01M17.500 14v.01"/>',
  calendar: '<rect x="4.500" y="5.500" width="15" height="14" rx="2"/><path d="M4.500 10h15M8.500 3.500v3.500M15.500 3.500v3.500M8.500 13.500h2M13.500 13.500h2M8.500 16.500h2"/>',
  goal: '<path d="M6 21V4.500M6 5.500c4-2 7 2 12 0v8c-5 2-8-2-12 0"/>',
  growth: '<path d="M4 19.500h16M6.500 16v-3M11 16V9.500M15.500 16v-5M20 16V5.500"/>',
  gift: '<path d="M5 11h14v8.500H5zM4 7.500h16V11H4zM12 7.500v12M12 7.500C9 7.500 7.500 6 8.500 4.700S12 5 12 7.500c0-2.500 2.500-4 3.500-2.800S15 7.500 12 7.500z"/>',
  tools: '<path d="M14.500 7.500a3.800 3.800 0 0 1 4.800-3.200L17 6.600l.4 2 2 .4 2.300-2.300a3.800 3.800 0 0 1-5.100 4.500L8.500 19.300a2 2 0 0 1-2.900-2.900z"/>',
  project: '<path d="M5 5h6v6H5zM13 13h6v6h-6zM11 8h5v5M8 11v5h5"/>',
  night: '<path d="M19 14.500A7.500 7.500 0 1 1 10 4.500a6 6 0 0 0 9 10z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3.500v2M12 18.500v2M3.500 12h2M18.500 12h2M6 6l1.400 1.400M16.600 16.600 18 18M18 6l-1.400 1.400M7.400 16.600 6 18"/>',
  cloud: '<path d="M7 18a4 4 0 0 1-.5-8A5.500 5.500 0 0 1 17 9.500a4.300 4.300 0 0 1 .5 8.500z"/>',
  rain: '<path d="M7 14.500a3.700 3.700 0 0 1-.5-7.400A5.300 5.300 0 0 1 16.700 6.700a4 4 0 0 1 .8 7.800M8.500 17.500l-1 2.500M12.500 16l-1.500 4M16.500 17.500l-1 2.500"/>',
  wind: '<path d="M4 9.500h9.500a2.500 2.500 0 1 0-2.300-3.500M4 13h13.500a2.500 2.500 0 1 1-2.300 3.500M4 16.500h6"/>',
  bag: '<path d="M5.500 8.500h13l1 11h-15zM9 8.500V7a3 3 0 0 1 6 0v1.500"/>',
  log: '<path d="M6 4.500h12v15H6zM9 8.500h6M9 12h6M9 15.500h3.500"/>',
  story: '<path d="M6 4.500h9.500l2.500 2.500v12.500H6zM9 9.500h6M9 13h3"/><path d="m14.500 13.500 1 1.900 2 .3-1.500 1.400.4 2-1.900-1"/>',
  next: '<path d="M5 12h13M13 7l5 5-5 5"/>',
  down: '<path d="m6 9.500 6 6 6-6"/>', back: '<path d="m14.500 6-6 6 6 6"/>', close: '<path d="m6.500 6.500 11 11M17.500 6.500l-11 11"/>',
  mobile: '<rect x="7" y="3" width="10" height="18" rx="2.300"/><path d="M10.500 18h3"/>', map: '<path d="m4 6.500 5-2 6 2 5-2v13l-5 2-6-2-5 2zM9 4.500v13M15 6.500v13"/>',
  dice: '<rect x="4.500" y="4.500" width="15" height="15" rx="3"/><path d="M9 9v.01M15 9v.01M12 12v.01M9 15v.01M15 15v.01" stroke-width="2.600"/>',
  gear: '<path d="M4 7.500h7M16 7.500h4M4 16.500h4M13 16.500h7"/><circle cx="13.500" cy="7.500" r="2.500"/><circle cx="10.500" cy="16.500" r="2.500"/>', contact: '<rect x="5" y="4" width="14" height="16" rx="2"/><circle cx="12" cy="10" r="2.300"/><path d="M8.500 16.500c.4-2 1.700-3 3.500-3s3.100 1 3.500 3"/>',
  watch: '<rect x="6.500" y="6.500" width="11" height="11" rx="3.200"/><path d="M9 6.500 9.500 3h5l.500 3.500M9 17.500l.500 3.500h5l.500-3.500M19 11v2M9 12.200h1.500l1-1.900 1.300 3.400.900-1.500H15"/>',
  menu: '<path d="M5 7.500h14M5 12h14M5 16.500h14"/>', search: '<circle cx="11" cy="11" r="5.500"/><path d="m15.500 15.500 4 4"/>',
  info: '<circle cx="12" cy="12" r="8"/><path d="M12 11.300V16M12 8.200v.01"/>', check: '<path d="m5.500 12.500 4.200 4.200 9-9.400"/>', warn: '<path d="M12 4.500 20.500 19h-17zM12 10.500v4M12 16.800v.01"/>',
  plus: '<path d="M12 6v12M6 12h12"/>', minus: '<path d="M6 12h12"/>', frame: '<path d="M5 9V5h4M15 5h4v4M19 15v4h-4M9 19H5v-4"/>', target: '<circle cx="12" cy="12" r="6"/><path d="M12 3.500v4M12 16.500v4M3.500 12h4M16.500 12h4"/>', list: '<path d="M9 7h10M9 12h10M9 17h10M5 7v.01M5 12v.01M5 17v.01"/>',
  save: '<path d="M5 5h11.500L19 7.500V19H5zM8.500 5v5h7V5M8 19v-5.500h8V19"/>', download: '<path d="M12 4v10M8 10.500l4 4 4-4M5 18.500h14"/>', upload: '<path d="M12 15V5M8 8.500l4-4 4 4M5 18.500h14"/>', lock: '<rect x="6" y="11" width="12" height="8.500" rx="1.500"/><path d="M8.500 11V8.500a3.500 3.500 0 0 1 7 0V11"/>',
};
export const icon = (name, className = "") => `<svg class="icon ${className}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${(P[name] || P.goal).replace(/(\.\d*?[1-9])0+(?=\D)/g, "$1")}</svg>`;
export const weatherIcon = (weather, night) => (weather === "Yağmurlu" ? "rain" : weather === "Rüzgârlı" ? "wind" : weather === "Bulutlu" ? "cloud" : night ? "night" : "sun");
export const venueIcon = (kind) => ({ work: "work", social: "tree", park: "tree", cafe: "rest", meeting: "rest", class: "school", academy: "school", housing: "key", institution: "civic", personal: "tree" })[kind] || "pin";

/** Icon and suit of a move. Four suits, like the four colours of an okey set. */
const FACES = [
  [/^(sleep)$/, "bed", "red"], [/^(rest|world:rest)$/, "rest", "red"], [/^(cook|eat|soup|snack|world:meal)$/, "food", "red"], [/^buy:groceries|^buy:snack/, "basket", "red"],
  [/^(doctor|medicine|buy:medicine|institution:clinic)/, "health", "red"], [/^exercise/, "gym", "red"], [/^household:|^housing:|^move:|^lease:/, "home", "red"], [/^buy:gift/, "gift", "yellow"], [/^buy:book/, "book", "black"], [/^buy:/, "basket", "red"],
  [/^(work|district:shift|world:shift)$/, "work", "blue"], [/^(district:)?apply|^resign|^district:quit|^career:notice/, "apply", "blue"], [/^(career|promote)/, "growth", "blue"],
  [/^(withdraw|deposit)/, "bank", "blue"], [/^(repay|loan|finance|flow:payments|economy)/, "coin", "blue"], [/^(business|freelance|enterprise)/, "shop", "blue"],
  [/^(study|enroll|institution:school)/, "school", "black"], [/^practice:/, "practice", "black"], [/^project:/, "project", "black"], [/^institution:/, "civic", "black"],
  [/^calendar:attend/, "calendar", "yellow"], [/^(calendar|schedule|policy|flow|wait)/, "clock", "black"],
  [/^life:colleague/, "people", "yellow"], [/^(talk|meet|district:meet)/, "chat", "yellow"], [/^call/, "phone", "yellow"], [/^(gift)/, "gift", "yellow"], [/^family/, "family", "yellow"], [/^(deep|society|life|npc)/, "people", "yellow"],
  [/^(travel|district:travel|world:move|walk)/, "route", "black"], [/work$/, "work", "blue"], [/housing$/, "key", "red"], [/(academy|class)$/, "school", "black"], [/institution$/, "civic", "black"], [/(cafe|meeting)$/, "rest", "yellow"], [/(social|park)$/, "tree", "yellow"], [/^(district:)?visit/, "pin", "black"],
  [/^(story|systemic|event)/, "story", "yellow"], [/^underworld/, "night", "black"], [/^life-path/, "goal", "black"],
];
export function faceOf(id) {
  for (const [test, name, suit] of FACES) if (test.test(id)) return { name, suit };
  return { name: "goal", suit: "black" };
}
/** "Object · verb" labels split so the object can lead; plain labels stay whole. */
export function titleOf(label) {
  const parts = String(label).split(" · ").map((x) => x.trim()).filter(Boolean);
  if (parts.length < 2) return { title: parts[0] || "", verb: "" };
  const verb = parts.at(-1), title = parts.at(-2);
  return { title: capital(title), verb: capital(verb) };
}
