/** Small printed parts shared by the inner screens. Strings in, strings out. */
import { ikon } from "./ikon.js?v=10";

/** A fold: the title and a number stay visible, the rest waits. */
export const kat = (title, body, { acik = false, sayi = "", cls = "", simge = "" } = {}) => (body ? `<details class="kat${cls ? ` ${cls}` : ""}"${acik ? " open" : ""}><summary>${simge ? ikon(simge) : ""}<span>${title}</span>${sayi === "" ? "" : `<b>${sayi}</b>`}</summary><div class="kat-ic">${body}</div></details>` : "");
/** One line of a list: picture, name, a line below, something at the end. */
export const satir = ({ simge = "", resim = "", raf = "ev", ad, alt = "", son = "", sonAlt = "" }) => `${resim ? `<span class="satir-resim${simge ? " ikonlu" : ""}"><img src="${resim}" alt="" loading="lazy" decoding="async" draggable="false">${simge ? ikon(simge) : ""}</span>` : simge ? `<span class="oneri-simge s-${raf}">${ikon(simge)}</span>` : ""}<span class="satir-ad"><strong>${ad}</strong>${alt ? `<small>${alt}</small>` : ""}</span>${son || sonAlt ? `<span class="satir-son"><b>${son}</b>${sonAlt ? `<small>${sonAlt}</small>` : ""}</span>` : ""}`;
/** A bar with its number; `kotu` marks a value that hurts. */
export const olcer = (ad, value, { max = 100, kotu = false, yazi = value } = {}) => `<div class="body-row${kotu ? " kotu" : ""}"><span>${ad}</span><i><b style="width:${Math.max(0, Math.min(100, (value / max) * 100))}%"></b></i><strong>${yazi}</strong></div>`;
/** The big card at the top of a screen: one subject, one number, a few bars. */
export const kunye = ({ simge = "", resim = "", sol = "", yuz = "", baslik, alt = "", tutar = "", tutarAlt = "", ic = "" }) => `<section class="kunye"><div class="kunye-ust">${sol || (yuz ? `<span class="vesika">${yuz}</span>` : resim ? `<span class="kunye-resim"><img src="${resim}" alt="" draggable="false"></span>` : simge ? `<span class="kunye-simge">${ikon(simge)}</span>` : "")}<div class="kunye-ad"><h2>${baslik}</h2>${alt ? `<p>${alt}</p>` : ""}</div>${tutar ? `<div class="kunye-tutar"><strong>${tutar}</strong>${tutarAlt ? `<small>${tutarAlt}</small>` : ""}</div>` : ""}</div>${ic}</section>`;
