// Making a character, a small question at a time: a name, a face, a past, two traits, a few points. "Rastgele başla"
// skips all of it: one tap and the player is in the street.
import { isName, tidyName } from "../core/name.ts";
import type { Attr, Look } from "../core/types.ts";
import { tl } from "../core/money.ts";
import { FAITHS, ORIGINS, PEOPLE } from "../world/people.ts";
import { ATTRS, ATTR_LABELS, START_CAP, TRAITS, TRAIT_COUNT, freePoints, startAttrs } from "../sim/rpg.ts";
import { DEFAULT_LOOK } from "../sim/create.ts";
import { BOTTOMS, HAIR, SKIN, TOPS } from "../render/palette.ts";
import { FH, FW, LADY, person } from "../render/folk.ts";
import { esc } from "./esc.ts";
import { HOUSES, TOWNS } from "../world/family/kin.ts";
import { BOGAZICI } from "../world/work/schools.ts";
import { ADLAR, KOKLER, TOWNS_PL, kokOf } from "../world/family/pl.ts";
import { plKader } from "../sim/time/dogum.ts";

export type Birth = { name: string; sex: Sex; look: Look; origin?: string; /** A department of Boğaziçi, for whoever comes from the lycée. */ bolum?: string; /** Born in Poland: which of its pasts (world/family/pl.ts). */ kok?: string; /** The house they grew up in, and where. */ ev?: string; town?: string; faith: string; age?: number; traits: string[]; spend: Record<Attr, number> };

const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
const STEPS: [string, string][] = [["ad", "Adın ne?"], ["gorunus", "Nasıl görünüyorsun?"], ["gecmis", "Nereden geliyorsun?"], ["huy", "Nasıl birisin?"], ["nitelik", "Neyine güvenirsin?"], ["ozet", "İşte sen"]];
const STYLE_NAMES: [number, string][] = [[0, "Kısa"], [1, "Yana taralı"], [5, "Kıvırcık"], [2, "Uzun"], [8, "At kuyruğu"], [3, "Topuz"], [9, "Bere"]];
const SWATCH_NAMES: Record<string, string> = { skin: "Ten", hair: "Saç rengi", top: "Üst", bottom: "Alt" };
type Sex = "k" | "e";
const free = (list: string[]): string[] => list.filter((n) => !PEOPLE.some((p) => p.title.split(" ")[0] === n));
const NAMES: Record<Sex, string[]> = { e: free(["Umut", "Kerem", "Baran", "Emre", "Ozan", "Mert", "Can", "Onur", "Tolga", "Barış"]), k: free(["Derya", "Elif", "Selin", "Zeynep", "Ece", "Aslı", "Defne", "Yasemin", "Melis", "Naz"]) };
/** The cuts that chance gives; any of them can be chosen by anybody. */
const CUTS: Record<Sex, number[]> = { e: [0, 1, 5, 9, 0], k: [2, 8, 3, 5, 2] };
const any = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

export function mountCreator(on: { start: (b: Birth) => void; leave: () => void }): { open: () => void } {
  let look: Look = { ...DEFAULT_LOOK };
  let sex: Sex = any(["k", "e"]);
  let picked: string[] = [];
  let spend: Record<Attr, number> = zero();
  let step = 0;
  let yurt: "tr" | "pl" = "tr";
  const form = $<HTMLFormElement>("creator"),
    originSel = $<HTMLSelectElement>("origin"),
    bolumSel = $<HTMLSelectElement>("bolum"),
    faithSel = $<HTMLSelectElement>("faith"),
    houseSel = $<HTMLSelectElement>("house"),
    townSel = $<HTMLSelectElement>("town"),
    nameBox = $<HTMLInputElement>("name"),
    ageBox = $<HTMLInputElement>("age");
  function zero(): Record<Attr, number> {
    return { irade: 0, beden: 0, zihin: 0, karizma: 0, sokak: 0, maske: 0 };
  }
  const spent = (): number => ATTRS.reduce((s, a) => s + spend[a], 0);
  const say = (t: string): void => {
    $("creator-error").textContent = t;
  };
  /** The pasts and the towns of the country one is born in; and underneath a Polish past the one it is like. */
  const gecmisler = (): { id: string; label: string; text: string; money: number }[] => (yurt === "pl" ? KOKLER : ORIGINS);
  const kasabalar = (): typeof TOWNS => (yurt === "pl" ? TOWNS_PL : TOWNS);
  const gecmis = (): string => kokOf(originSel.value)?.gibi ?? originSel.value;
  const adlar = (): string[] => (yurt === "pl" ? [...ADLAR[sex]] : NAMES[sex]);
  function ulke(): void {
    originSel.innerHTML = `<option value="">Rastgele · kader ne verirse</option>${gecmisler().map((o) => `<option value="${o.id}">${esc(o.label)} · ${yurt === "pl" ? `${o.money} zł` : tl(o.money)}</option>`).join("")}`;
    townSel.innerHTML = `<option value="">Rastgele</option>${[...kasabalar()].sort((a, b) => a.name.localeCompare(b.name, "tr")).map((q) => `<option value="${q.id}">${esc(q.name)}</option>`).join("")}`;
    if (!inancSecildi) faithSel.value = yurt === "pl" ? "hristiyan" : FAITHS[0][0];
    $("dogum").querySelectorAll<HTMLButtonElement>("button").forEach((b) => {
      b.classList.toggle("on", b.dataset.yurt === yurt);
      b.setAttribute("aria-pressed", String(b.dataset.yurt === yurt));
    });
    $("dogum-text").textContent = yurt === "pl" ? "Paran zloty, ailen Polonyalı. İstanbul bir uçak uzakta; orada misafirsin." : "Daramcık, Kadıköy’ün deniz gören mahallesi. Varşova bir uçak uzakta.";
  }
  let inancSecildi = false,
    /** The name that was dealt last; one that was typed is nobody's to take away. */
    verilen = "";
  bolumSel.innerHTML = `${BOGAZICI.map((s) => `<option value="${s.id}">${esc(s.bolum!)}</option>`).join("")}<option value="">Şimdi değil · hakkın durur</option>`;
  houseSel.innerHTML = `<option value="">Rastgele · aile seçilmez</option>${HOUSES.map((q) => `<option value="${q.id}">${esc(q.name)} ailesi</option>`).join("")}`;
  faithSel.innerHTML = FAITHS.map(([id, label]) => `<option value="${id}">${esc(label)}</option>`).join("");
  faithSel.onchange = () => void (inancSecildi = true);
  ulke();
  $("dogum").onclick = (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-yurt]");
    if (!b) return;
    // a name that was dealt goes with the country it was dealt for
    if (nameBox.value === verilen) nameBox.value = "";
    yurt = b.dataset.yurt as typeof yurt;
    ulke();
  };

  function portrait(): void {
    const c = $<HTMLCanvasElement>("preview").getContext("2d")!;
    // The mirror in the hall, with stepped lights and a striped rug at the player's feet.
    const tile = (x: number, y: number, w: number, h: number, color: string): void => {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    };
    tile(0, 0, 40, 54, "#33205b");
    tile(4, 2, 32, 43, "#110a24");
    tile(6, 4, 28, 39, "#57498f");
    tile(6, 4, 28, 12, "#8272bf");
    for (const x of [1, 36]) for (let y = 3; y < 42; y += 6) {
      tile(x, y, 3, 3, "#d25c7a");
      tile(x, y, 2, 2, "#fff2d0");
    }
    for (let i = 0; i < 9; i++) tile(6 + i, 12 - i, 2, 1, "#b9aede");
    tile(0, 43, 40, 11, "#b96f47");
    for (let i = 0; i < 40; i += 8) tile(i, 44, 7, 10, "#d9a86c");
    tile(1, 48, 38, 4, "#ffcd85");
    tile(3, 46, 34, 7, "#992755");
    tile(5, 47, 30, 5, "#e85674");
    tile(11, 49, 18, 2, "#72214d");
    c.drawImage(person(look, { dir: 0, pose: "idle", step: 0 }), 20 - FW / 2, 52 - FH + 1);
  }

  const who = (): void => {
    for (const b of $("sex").querySelectorAll<HTMLButtonElement>("button")) {
      b.classList.toggle("on", b.dataset.sex === sex);
      b.setAttribute("aria-pressed", String(b.dataset.sex === sex));
    }
  };
  $("sex").onclick = (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-sex]");
    if (!b) return;
    sex = b.dataset.sex as Sex;
    who();
  };
  function swatches(): void {
    const palettes: Record<string, string[]> = { skin: SKIN, hair: HAIR, top: TOPS, bottom: BOTTOMS };
    form.querySelectorAll<HTMLElement>(".swatches[data-k]").forEach((row) => {
      const k = row.dataset.k as keyof Look;
      row.innerHTML = k === "style"
        ? STYLE_NAMES.map(([v, label]) => `<button type="button" data-v="${v}" class="${look.style === v ? "on" : ""}" aria-pressed="${look.style === v}">${label}</button>`).join("")
        : palettes[k].map((col, v) => `<button type="button" data-v="${v}" style="background-color:${col}" class="${look[k] === v ? "on" : ""}" aria-pressed="${look[k] === v}" aria-label="${SWATCH_NAMES[k]} ${v + 1}"></button>`).join("");
      row.onclick = (e) => {
        const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button");
        if (!b) return;
        look = { ...look, [k]: Number(b.dataset.v) };
        swatches();
        portrait();
      };
    });
  }

  /** Traits and points. A random background adds its own points when it is rolled. */
  function rpg(): void {
    const origin = gecmis(),
      base = startAttrs(origin, picked),
      free = freePoints(picked);
    // a trait taken away can leave more points spent than there are, or an attribute over the cap
    for (const a of ATTRS) spend[a] = Math.max(0, Math.min(spend[a], START_CAP - base[a]));
    while (spent() > free) spend[ATTRS.filter((x) => spend[x] > 0).pop()!]--;
    $("trait-left").textContent = `${picked.length}/${TRAIT_COUNT} seçildi`;
    $("traits").innerHTML = TRAITS.map((t) => `<button type="button" data-trait="${t.id}" class="${picked.includes(t.id) ? "on" : ""}" aria-pressed="${picked.includes(t.id)}"><b>${esc(t.label)}</b><small>${esc(t.text)}</small></button>`).join("");
    $("free-left").textContent = `${free - spent()} puan kaldı${origin ? "" : " · rastgele geçmiş kendi puanını ekler"}`;
    $("attrs").innerHTML = ATTRS.map((a) => {
      const v = base[a] + spend[a];
      return `<div class="attr-row"><b>${ATTR_LABELS[a][0]}</b><small>${esc(ATTR_LABELS[a][1].split(". ")[0])}</small><span class="pips" aria-label="${v}/10">${Array.from({ length: 10 }, (_, i) => `<i class="${i < base[a] ? "on" : i < v ? "add" : ""}"></i>`).join("")}</span><button type="button" data-attr="${a}" data-d="-1" aria-label="${ATTR_LABELS[a][0]} azalt" ${spend[a] ? "" : "disabled"}>−</button><button type="button" data-attr="${a}" data-d="1" aria-label="${ATTR_LABELS[a][0]} artır" ${spent() < free && v < START_CAP ? "" : "disabled"}>+</button></div>`;
    }).join("");
  }

  function summary(): void {
    const o = gecmisler().find((x) => x.id === originSel.value),
      base = startAttrs(gecmis(), picked);
    $("creator-sum").innerHTML = `<p><b>${esc(tidyName(nameBox.value) || "İsimsiz")}</b>${sex === "k" ? ", kadın" : ", erkek"}${ageBox.value ? `, ${esc(ageBox.value)} yaşında` : ""}</p>
      <p>${esc(o?.text ?? "Geçmişini kader belirleyecek.")}</p>
      ${o?.id === "gsl" && bolumSel.value ? `<p>Boğaziçi Üniversitesi: <b>${esc(bolumSel.selectedOptions[0].textContent!)}</b>, birinci dönem.</p>` : ""}
      <p>Annen, baban, kardeşin: <b>${esc(kasabalar().find((q) => q.id === townSel.value)?.name ?? (yurt === "pl" ? "Polonya’da" : "memlekette"))}</b>, ${esc(HOUSES.find((q) => q.id === houseSel.value)?.name.toLocaleLowerCase("tr") ?? "kaderin seçtiği")} evi. Pazar akşamları ararlar.</p>
      <p>Huyların: <b>${picked.map((id) => esc(TRAITS.find((t) => t.id === id)!.label)).join(", ") || "—"}</b></p>
      <p>${ATTRS.map((a) => `${ATTR_LABELS[a][0]} <b>${base[a] + spend[a]}</b>`).join(" · ")}</p>`;
  }

  /** What is still missing on a step, or nothing. */
  function lacking(id: string): string {
    if (id === "ad" && !isName(nameBox.value)) return "Adın boş kalmasın; tek harf de olur.";
    if (id === "huy" && picked.length !== TRAIT_COUNT) return `${TRAIT_COUNT} huy seç (ya da ilk adımda "Rastgele doldur"a bas).`;
    if (id === "nitelik" && spent() < freePoints(picked)) return `${freePoints(picked) - spent()} nitelik puanın duruyor; dağıt.`;
    return "";
  }

  function show(to: number): void {
    who();
    step = Math.max(0, Math.min(STEPS.length - 1, to));
    const [id, title] = STEPS[step],
      end = step === STEPS.length - 1;
    form.dataset.step = id;
    $("creator-title").textContent = title;
    $("creator-steps").innerHTML = STEPS.map((_, i) => `<li class="${i <= step ? "on" : ""}"></li>`).join("");
    form.querySelectorAll<HTMLElement>(".step").forEach((el) => (el.hidden = el.dataset.step !== id));
    $("creator-next").hidden = end;
    $("start").hidden = !end;
    $("origin-text").textContent = gecmisler().find((o) => o.id === originSel.value)?.text ?? "Geçmişini, yaşını ve cebindeki parayı kader belirler. Her yeni hayat başka başlar.";
    const lise = originSel.value === "gsl";
    $("bolum-field").hidden = $("bolum-text").hidden = !lise;
    $("bolum-text").textContent = BOGAZICI.find((s) => s.id === bolumSel.value)?.card ?? "Telefonunda, Okul sayfasında bekler. Kapı açık, acelesi yok.";
    const ev = HOUSES.find((q) => q.id === houseSel.value),
      town = kasabalar().find((q) => q.id === townSel.value);
    $("house-text").textContent = ev || town ? [ev?.text, town && `${town.name}: ${town.hava}`].filter(Boolean).join(" ") : "Annen, baban ve kardeşin orada kalır; telefonla yaşar, bayramda beklerler.";
    swatches();
    rpg();
    portrait();
    if (end) summary();
    form.querySelector(".creator-body")!.scrollTop = 0;
  }
  const next = (): void => {
    const why = lacking(STEPS[step][0]);
    say(why);
    if (!why) show(step + 1);
  };

  /** Everything but the name, by chance. */
  function roll(face: boolean): void {
    if (face) look = { ...look, skin: Math.floor(Math.random() * SKIN.length), hair: Math.floor(Math.random() * 5), style: any(CUTS[sex]), top: Math.floor(Math.random() * TOPS.length), bottom: Math.floor(Math.random() * BOTTOMS.length) };
    const pool = [...TRAITS];
    picked = [];
    while (picked.length < TRAIT_COUNT) picked.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0].id);
    spend = zero();
    const base = startAttrs(gecmis(), picked);
    for (let left = freePoints(picked), guard = 0; left > 0 && guard < 99; guard++) {
      const a = any(ATTRS);
      if (base[a] + spend[a] < START_CAP) {
        spend[a]++;
        left--;
      }
    }
  }
  function start(): void {
    const bad = STEPS.findIndex(([id]) => lacking(id));
    if (bad >= 0) {
      show(bad);
      say(lacking(STEPS[bad][0]));
      return;
    }
    say("");
    const age = Number(ageBox.value);
    on.start({ name: tidyName(nameBox.value), sex, look: { ...look, extra: sex === "k" ? look.extra | LADY : look.extra & ~LADY }, origin: gecmis() || undefined, kok: yurt === "pl" ? originSel.value || plKader(Math.random()) : undefined, bolum: originSel.value === "gsl" ? bolumSel.value || undefined : undefined, ev: houseSel.value || undefined, town: townSel.value || undefined, faith: faithSel.value, age: age >= 18 && age <= 70 ? age : undefined, traits: picked, spend });
  }

  originSel.onchange = bolumSel.onchange = houseSel.onchange = townSel.onchange = () => {
    const at = form.querySelector(".creator-body")!.scrollTop;
    show(step);
    form.querySelector(".creator-body")!.scrollTop = at;
  };
  $("traits").onclick = (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-trait]");
    if (!b) return;
    const id = b.dataset.trait!;
    picked = picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id].slice(-TRAIT_COUNT);
    say("");
    rpg();
  };
  $("attrs").onclick = (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("button[data-attr]");
    if (!b || b.disabled) return;
    spend[b.dataset.attr as Attr] += Number(b.dataset.d);
    say("");
    rpg();
  };
  $("rpg-roll").onclick = () => {
    if (!nameBox.value.trim()) nameBox.value = verilen = any(adlar());
    const why = lacking("ad");
    if (why) return say(why);
    say("");
    roll(true);
    show(STEPS.length - 1);
  };
  $("quick").onclick = () => {
    if (lacking("ad")) nameBox.value = verilen = any(adlar());
    originSel.value = houseSel.value = townSel.value = "";
    roll(true);
    start();
  };
  $("creator-next").onclick = next;
  $("creator-back").onclick = () => {
    say("");
    if (step > 0) show(step - 1);
    else on.leave();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    if (step < STEPS.length - 1) next();
    else start();
  };
  return {
    open: () => {
      say("");
      show(0);
    },
  };
}
