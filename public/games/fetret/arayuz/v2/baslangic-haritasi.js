// FETRET arayüz v2: şehzade seçim ekranının küçük başlangıç haritası. Dört şehzadenin seçilen senaryoda elindeki iller
// kendi renginde, seçili şehzadeninki parlak çizilir; ordusunun (sürgündeyse sığındığı sarayın) yerinde sancağı durur.
// İl sınırları veri/harita-secim.json'dan gelir (oyun haritasının sadeleştirilmişi); dosya gelmezse harita hiç çizilmez.

import { h } from "./dom.js";
import { sancak } from "../../tasarim/ikon.js";

const SVG_AD = "http://www.w3.org/2000/svg";
const yol = (d, sinif) => {
  const el = document.createElementNS(SVG_AD, "path");
  el.setAttribute("d", d);
  el.setAttribute("class", sinif);
  return el;
};

/**
 * `veri`: harita-secim.json (ya da onun sözü). `goster(baslangiclar, secili, etiket)`: `baslangiclar[şehzade]` =
 * { bolgeler, konum, saray }; `etiket` resmin ekran okuyucuya okunan adıdır.
 */
export function baslangicHaritasiKur(veri, sehzadeler) {
  const kok = h("div", { class: "v2-bas-harita", role: "img", "data-is": "baslangic-haritasi", hidden: true });
  const iller = {};
  const sancaklar = {};
  let hazir = null;
  let son = null;

  function kur(d) {
    if (!d?.gorunum || !d.iller) return;
    const [x, y, en, boy] = d.gorunum;
    const svg = document.createElementNS(SVG_AD, "svg");
    svg.setAttribute("viewBox", d.gorunum.join(" "));
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.append(yol(d.kara, "v2-bas-kara"));
    for (const [id, cizim] of Object.entries(d.iller)) svg.append((iller[id] = yol(cizim, "v2-bas-il")));
    for (const id of sehzadeler) sancaklar[id] = h("span", { class: "v2-bas-sancak", "data-sehzade": id, "aria-hidden": "true", hidden: true }, sancak(id));
    kok.append(svg, ...Object.values(sancaklar));
    kok.style.setProperty("--v2-bas-oran", `${en} / ${boy}`);
    hazir = (yer) => {
      const n = d.sehirler?.[yer];
      return n ? [((n[0] - x) / en) * 100, ((n[1] - y) / boy) * 100] : null;
    };
    kok.hidden = false;
    if (son) goster(...son);
  }

  function goster(baslangiclar, secili, etiket) {
    son = [baslangiclar, secili, etiket];
    if (!hazir) return;
    kok.dataset.secili = secili;
    kok.setAttribute("aria-label", etiket);
    const sahip = {};
    for (const [id, b] of Object.entries(baslangiclar)) for (const il of b.bolgeler) sahip[il] = id;
    for (const [id, el] of Object.entries(iller)) {
      el.dataset.sahip = sahip[id] ?? "";
      // Seçili şehzadenin illeri en üstte: parlak kenarı komşu ilin altında kalmasın.
      if (sahip[id] === secili) el.parentNode.append(el);
    }
    for (const [id, el] of Object.entries(sancaklar)) {
      const n = hazir(baslangiclar[id]?.konum ?? baslangiclar[id]?.saray);
      el.hidden = !n;
      if (n) {
        el.style.left = `${n[0]}%`;
        el.style.top = `${n[1]}%`;
      }
    }
  }

  Promise.resolve(veri).then(kur, () => {});
  return { kok, goster };
}
