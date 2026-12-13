// FETRET arayüz v2: atlas. Oyunun harita verisinden küçük levhalar çizer: tarihî akışın sekiz durağında hangi
// payitaht kimin elindeydi (veri: tarih_verisi.json tarihiAkis; yalnız kaynağın söylediği iller boyanır, ötekiler boş
// kalır) ve yanında oyuncunun kendi oyununun bugünkü haritası.

import { doldur, h } from "./dom.js";
import { m } from "./metin.js";
import { kimlikRozeti } from "./portre.js";
import { kaynakKisaAdi } from "./olay.js";

const SVG = "http://www.w3.org/2000/svg";
const s = (ad, oz = {}, ...cocuk) => {
  const el = document.createElementNS(SVG, ad);
  for (const [k, v] of Object.entries(oz)) if (v !== null && v !== undefined) el.setAttribute(k, v);
  el.append(...cocuk);
  return el;
};

let haritaSozu = null;
/** Harita geometrisi (tuval haritasının verisi); bir kez indirilir. */
const haritaGetir = () => (haritaSozu ??= fetch(new URL("../../veri/harita-tuval.json", import.meta.url)).then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))))));

/** Bir levha: komşu ülkeler soluk, iller sahibinin renginde (sahip yoksa kâğıt), il merkezlerinde nokta. */
function levha(H, sahip, { ad }) {
  const [x, y, w, yuk] = H.gorunum;
  const kok = s("svg", { class: "v2-atlas-levha", viewBox: `${x + 180} ${y + 150} ${w - 330} ${yuk - 330}`, role: "img", "aria-label": ad });
  for (const u of Object.values(H.ulkeler)) kok.append(s("path", { class: "v2-atlas-ulke", d: u.yol }));
  for (const [id, il] of Object.entries(H.iller)) {
    const kim = sahip[id] ?? null;
    kok.append(s("path", { class: "v2-atlas-il", d: il.yol, "data-il": id, "data-sahip": kim ?? "", style: kim ? `fill: var(--sehzade-${kim})` : null }));
  }
  for (const [id, il] of Object.entries(H.iller)) {
    if (!sahip[id] || !il.sehir?.nokta) continue;
    kok.append(s("circle", { class: "v2-atlas-sehir", cx: il.sehir.nokta[0], cy: il.sehir.nokta[1], r: 5 }));
    const yazi = s("text", { class: "v2-atlas-yazi", x: il.sehir.nokta[0] + 9, y: il.sehir.nokta[1] + 5 });
    yazi.textContent = il.sehir.ad;
    kok.append(yazi);
  }
  return kok;
}

/**
 * Atlas penceresinin içeriği. `A.atlas()`: { levhalar: [{ id, zaman, sahip, hayatta, kaynaklar }], bugun: { zaman,
 * sahip }, sehzadeler: [{ id, ad }] }.
 */
export function atlasIcerigi(A) {
  const veri = A.atlas();
  if (!veri) return [];
  let secili = Math.max(0, veri.levhalar.findLastIndex((l) => l.gecti));
  const sahne = h("div", { class: "v2-atlas-sahne", "data-is": "atlas-sahne" }, h("p", { class: "v2-panel-not", role: "status" }, m("harita.yukleniyor")));
  const duraklar = h("div", { class: "v2-atlas-duraklar", role: "group", "aria-label": m("atlas.duraklar") });

  function ciz(H) {
    const l = veri.levhalar[secili];
    for (const d of duraklar.children) d.setAttribute("aria-pressed", String(Number(d.dataset.sira) === secili));
    doldur(
      sahne,
      h(
        "div",
        { class: "v2-atlas-cift" },
        h("figure", { class: "v2-atlas-kutu", "data-is": "atlas-tarih" }, levha(H, l.sahip, { ad: m("atlas.tarihte", { zaman: l.zaman }) }), h("figcaption", {}, h("strong", {}, m("atlas.tarihte", { zaman: l.zaman })))),
        h("figure", { class: "v2-atlas-kutu", "data-is": "atlas-bugun" }, levha(H, veri.bugun.sahip, { ad: m("atlas.senin", { zaman: veri.bugun.zaman }) }), h("figcaption", {}, h("strong", {}, m("atlas.senin", { zaman: veri.bugun.zaman })))),
      ),
      h("p", { class: "v2-atlas-not" }, m(`atlas.levha.${l.id}`)),
      h("p", { class: "v2-panel-ozet-alt" }, m("atlas.hayatta", { adlar: l.hayatta.join(", ") })),
      l.kaynaklar.length ? h("p", { class: "v2-panel-ozet-alt" }, m("atlas.kaynak", { adlar: [...new Set(l.kaynaklar.map(kaynakKisaAdi))].join(" · ") })) : null,
      h("p", { class: "v2-panel-ozet-alt" }, m("atlas.bosNot")),
      h("div", { class: "v2-atlas-lejant" }, veri.sehzadeler.map((z) => kimlikRozeti(z.id, z.ad))),
    );
  }

  haritaGetir().then(
    (H) => {
      doldur(
        duraklar,
        veri.levhalar.map((l, i) =>
          h("button", { type: "button", class: "v2-harita-kip", "data-sira": i, "data-is": "atlas-durak", "aria-pressed": "false", onclick: () => ((secili = i), ciz(H)) }, l.kisa),
        ),
      );
      ciz(H);
    },
    (hata) => doldur(sahne, h("p", { class: "v2-panel-not", role: "alert" }, m("harita.hata", { hata: hata.message }))),
  );
  return [h("p", { class: "v2-panel-not" }, m("atlas.giris")), duraklar, sahne];
}
