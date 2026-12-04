// FETRET arayüz v2: ipucu sistemi (05-ui-kilavuzu §6 "İpucu", §1.3 iç içe ipucu, §8.2-5).
//
// - Fareyle: üzerine gelince 220 ms sonra açılır; ipucunun içine geçilebilir (iç içe terimler için).
// - Klavyeyle: odaklanınca açılır, Escape kapatır.
// - Dokunmatikte: "tık" ipuçları dokununca açılıp kapanır; öbürleri basılı tutunca (480 ms) açılır.
// - Telefonda (< 600 px, yatay telefon hariç) ipucu ekranın altında bir sayfa olarak açılır ve kapat düğmesi taşır.
// - İç içe en çok 2 düzey: ipucu içindeki terim kendi ipucunu açar; ikinci düzeydeki terim düz yazıdır.
// - Bilgi asla `title` özniteliğine konmaz.

import { h, kimlik } from "./dom.js";
import { ikon } from "../../tasarim/ikon.js";
import { m } from "./metin.js";

const FARE_BEKLEME = 220;
const BASILI_TUT = 480;
const KAPANMA_BEKLEME = 140;
const EN_COK_DUZEY = 2;
const KENAR = 8;

const kayit = new WeakMap(); // çapa → { icerik, tetik, etiket }
let katman = null;
/** Açık ipuçları, düzey sırasıyla: [{ capa, kutu, sabit }] */
let acik = [];
let acZamanlayici = 0;
let kapatZamanlayici = 0;
let basiliZamanlayici = 0;
let basiliAcildi = false;

const fareVar = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
// Telefon düzeni (cekmece.js ve v2.css ile aynı koşul): 600 px'ten dar ama yatay telefon (yükseklik ≤ 480) yüzen kutu kullanır;
// 320 px yükseklikte alt sayfa ekranın çoğunu örterdi.
const sayfaKipi = () => window.innerWidth < 600 && !window.matchMedia("(max-height: 480px) and (orientation: landscape)").matches;

function kutuDuzeyi(el) {
  const kutu = el?.closest?.(".v2-ipucu");
  return kutu ? Number(kutu.dataset.duzey) : 0;
}

function icerikUret(k) {
  const c = typeof k.icerik === "function" ? k.icerik() : k.icerik;
  return Array.isArray(c) ? c : [c];
}

/**
 * Yüzen kutuyu çapanın altına, sığmazsa üstüne koyar. İkisine de sığmazsa (kısa yatay ekran) daha geniş tarafa konur ve
 * boyu o tarafa sınırlanır (içi kaydırılır). Eskiden ekranın tepesine iliştirilip çapayı ve portreyi örtüyordu.
 */
function konumla(kutu, capa) {
  if (kutu.classList.contains("v2-ipucu-sayfa")) return;
  kutu.style.maxHeight = "";
  const r = capa.getBoundingClientRect();
  const g = kutu.offsetWidth;
  const y = kutu.offsetHeight;
  const altYer = window.innerHeight - KENAR - (r.bottom + KENAR);
  const ustYer = r.top - KENAR - KENAR;
  let ust;
  if (y <= altYer) ust = r.bottom + KENAR;
  else if (y <= ustYer) ust = r.top - KENAR - y;
  else if (altYer >= ustYer) {
    kutu.style.maxHeight = `${Math.max(0, Math.floor(altYer))}px`;
    ust = r.bottom + KENAR;
  } else {
    const boy = Math.max(0, Math.floor(ustYer));
    kutu.style.maxHeight = `${boy}px`;
    ust = r.top - KENAR - boy;
  }
  const sol = Math.min(Math.max(KENAR, r.left + r.width / 2 - g / 2), Math.max(KENAR, window.innerWidth - g - KENAR));
  kutu.style.top = `${Math.round(ust)}px`;
  kutu.style.left = `${Math.round(sol)}px`;
}

function kapatDuzeyden(duzey) {
  while (acik.length > duzey) {
    const { capa, kutu } = acik.pop();
    kutu.remove();
    capa.removeAttribute("aria-describedby");
    if (capa.hasAttribute("aria-expanded")) capa.setAttribute("aria-expanded", "false");
  }
}

/** Bütün ipuçlarını kapatır. */
export function ipucuKapat() {
  clearTimeout(acZamanlayici);
  clearTimeout(kapatZamanlayici);
  kapatDuzeyden(0);
}

function ac(capa, { sabit = false } = {}) {
  const k = kayit.get(capa);
  if (!k || !katman) return;
  const duzey = kutuDuzeyi(capa) + 1;
  if (duzey > EN_COK_DUZEY) return;
  // Aynı çapa zaten açıksa yalnız sabitlik güncellenir.
  const var_ = acik.find((a) => a.capa === capa);
  if (var_) {
    var_.sabit ||= sabit;
    return;
  }
  kapatDuzeyden(duzey - 1);
  const id = kimlik("ipucu");
  const sayfa = sayfaKipi();
  const kutu = h(
    "div",
    {
      class: ["ipucu-kutu", "v2-ipucu", sayfa && "v2-ipucu-sayfa"],
      id,
      role: sayfa ? "dialog" : "tooltip",
      "aria-label": sayfa ? (k.etiket ?? null) : null,
      "data-duzey": duzey,
    },
    sayfa
      ? h(
          "div",
          { class: "v2-ipucu-sayfa-ust" },
          h("span", { class: "v2-ipucu-sayfa-baslik" }, k.etiket ?? ""),
          h("button", { type: "button", class: "dgm dgm-koyu dgm-simge v2-ipucu-kapat", "aria-label": m("ipucu.kapat"), onclick: () => kapatDuzeyden(duzey - 1) }, ikon("kapat")),
        )
      : null,
    h("div", { class: "v2-ipucu-icerik" }, icerikUret(k)),
  );
  katman.append(kutu);
  konumla(kutu, capa);
  capa.setAttribute("aria-describedby", id);
  if (capa.hasAttribute("aria-expanded")) capa.setAttribute("aria-expanded", "true");
  acik.push({ capa, kutu, sabit: sabit || sayfa });
}

function capaBul(hedef) {
  const el = hedef?.closest?.("[data-ipucu]");
  return el && kayit.has(el) ? el : null;
}

function icerdeMi(el) {
  return acik.some((a) => a.capa.contains(el) || a.kutu.contains(el));
}

function kapatmayiPlanla() {
  clearTimeout(kapatZamanlayici);
  kapatZamanlayici = setTimeout(() => {
    // Sabitlenmemiş (fareyle açılmış) ipuçlarını, imleç ne çapada ne kutuda değilse kapat.
    const ustte = document.querySelectorAll(":hover");
    const son = ustte[ustte.length - 1];
    for (let i = acik.length - 1; i >= 0; i--) {
      const a = acik[i];
      if (a.sabit) break;
      if (son && (a.capa.contains(son) || a.kutu.contains(son) || acik.slice(i + 1).some((b) => b.kutu.contains(son)))) break;
      if (a.capa.contains(document.activeElement) && a.capa.matches(":focus-visible")) break;
      kapatDuzeyden(i);
    }
  }, KAPANMA_BEKLEME);
}

/** Katmanı kurar ve belge düzeyinde dinleyicileri bağlar. Bir kez çağrılır. */
export function ipucuKur(kok = document.body) {
  if (katman) return katman;
  katman = h("div", { class: "v2-ipucu-katmani" });
  kok.append(katman);

  document.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse" || !fareVar()) return;
    const capa = capaBul(e.target);
    if (capa) {
      clearTimeout(kapatZamanlayici);
      if (acik.some((a) => a.capa === capa)) return;
      clearTimeout(acZamanlayici);
      acZamanlayici = setTimeout(() => ac(capa), FARE_BEKLEME);
    } else if (!icerdeMi(e.target)) {
      clearTimeout(acZamanlayici);
      if (acik.length) kapatmayiPlanla();
    } else clearTimeout(kapatZamanlayici);
  });

  document.addEventListener("pointerout", (e) => {
    if (e.pointerType !== "mouse") return;
    if (capaBul(e.target) && !e.relatedTarget) {
      clearTimeout(acZamanlayici);
      kapatmayiPlanla();
    }
  });

  document.addEventListener("focusin", (e) => {
    const capa = capaBul(e.target);
    if (capa && capa.matches(":focus-visible")) ac(capa);
  });

  document.addEventListener("focusout", (e) => {
    const sonraki = e.relatedTarget;
    if (!acik.length || (sonraki && icerdeMi(sonraki))) return;
    const capa = capaBul(e.target);
    if (capa && acik.some((a) => a.capa === capa && !a.sabit)) kapatDuzeyden(acik.findIndex((a) => a.capa === capa));
  });

  document.addEventListener("pointerdown", (e) => {
    if (!icerdeMi(e.target) && !capaBul(e.target)) ipucuKapat();
    if (e.pointerType === "mouse") return;
    const capa = capaBul(e.target);
    clearTimeout(basiliZamanlayici);
    basiliAcildi = false;
    if (!capa || kayit.get(capa).tetik === "tik") return;
    basiliZamanlayici = setTimeout(() => {
      basiliAcildi = true;
      ac(capa, { sabit: true });
    }, BASILI_TUT);
  });
  const basiliBitir = () => clearTimeout(basiliZamanlayici);
  document.addEventListener("pointerup", basiliBitir);
  document.addEventListener("pointercancel", basiliBitir);
  document.addEventListener("contextmenu", (e) => {
    // Basılı tutma ipucu açtıysa tarayıcı menüsü açılmasın.
    if (capaBul(e.target) && e.pointerType !== "mouse") e.preventDefault();
  });

  document.addEventListener(
    "click",
    (e) => {
      const capa = capaBul(e.target);
      if (basiliAcildi) {
        // Basılı tutma ipucu açtı: ardından gelen tık çapanın kendi işini yapmasın.
        basiliAcildi = false;
        if (capa) {
          e.preventDefault();
          e.stopPropagation();
        }
        return;
      }
      if (!capa || kayit.get(capa).tetik !== "tik") return;
      const a = acik.find((x) => x.capa === capa);
      if (a && a.sabit) kapatDuzeyden(acik.indexOf(a));
      else if (a) a.sabit = true;
      else ac(capa, { sabit: true });
    },
    true,
  );

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !acik.length) return;
    const son = acik[acik.length - 1];
    kapatDuzeyden(acik.length - 1);
    if (son.kutu.contains(document.activeElement)) son.capa.focus();
    e.stopPropagation();
  });

  window.addEventListener("resize", ipucuKapat);
  document.addEventListener(
    "scroll",
    (e) => {
      if (!acik.some((a) => a.kutu.contains(e.target))) ipucuKapat();
    },
    true,
  );
  return katman;
}

/**
 * Bir çapaya ipucu bağlar. `icerik`: metin, öğe, dizi ya da bunları döndüren işlev (her açılışta yeniden üretilir).
 * `tetik: "tik"` dokununca/tıklayınca açılan bilgi düğmeleri içindir (çapanın başka işi yoktur);
 * varsayılan "uzerine": fareyle üzerine gelince, dokunmatikte basılı tutunca açılır.
 * `etiket`: telefondaki ipucu sayfasının başlığı.
 */
export function ipucu(capa, icerik, { tetik = "uzerine", etiket = null } = {}) {
  kayit.set(capa, { icerik, tetik, etiket });
  capa.setAttribute("data-ipucu", tetik);
  if (tetik === "tik") capa.setAttribute("aria-expanded", "false");
  return capa;
}

/** İç içe ipucu için altı çizili terim (ipucu içinde kullanılır). */
export function terim(metin, icerik) {
  return ipucu(h("button", { type: "button", class: "v2-terim" }, metin), icerik, { tetik: "tik", etiket: metin });
}

/** (i) düğmesi: dokunmatikte ipucunu açmanın görünür yolu. */
export function bilgiDugmesi(etiket, icerik) {
  return ipucu(h("button", { type: "button", class: "dgm dgm-simge v2-bilgi", "aria-label": m("ipucu.bilgi", { ad: etiket }) }, ikon("bilgi")), icerik, { tetik: "tik", etiket });
}

/** Testler için: açık ipuçlarının sayısı. */
export const acikIpucuSayisi = () => acik.length;
