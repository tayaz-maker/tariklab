// FETRET arayüz v2: ipucu sistemi (05-ui-kilavuzu §6 "İpucu", §1.3 iç içe ipucu, §8.2-5).
//
// - Fareyle: üzerine gelince 220 ms sonra açılır; ipucunun içine geçilebilir (iç içe terimler için).
// - Klavyeyle: odaklanınca açılır, Escape kapatır (odak kutudaysa çapaya döner). Kısa ekranda kutu kırpılıp
//   kaydırılırsa çapa odaktayken oklar, PageUp/PageDown ve Home/End kutuyu kaydırır (yoksa kırpılan satırlara klavyeyle
//   ulaşılamazdı); kutu o yönde sona dayanınca tuş tarayıcıya kalır. Odaklanan çapayı görünür kılan kaydırma ipucunu
//   kapatmaz.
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
let odakGeriDonuyor = false;

const fareVar = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
// Telefon düzeni (cekmece.js ve v2.css ile aynı koşul): 600 px'ten dar ama yatay telefon (yükseklik ≤ 480) yüzen kutu kullanır;
// 320 px yükseklikte alt sayfa ekranın çoğunu örterdi.
const sayfaKipi = () => window.innerWidth < 600 && !window.matchMedia("(max-height: 480px) and (orientation: landscape)").matches;

function kutuDuzeyi(el) {
  const kutu = el?.closest?.(".v2-ipucu");
  return kutu ? Number(kutu.dataset.duzey) : 0;
}

/** Telefondaki ipucu sayfasında içeriğin kendi başlığı sayfanın başlığı olur: aynı ad iki kez yazmaz. */
function basligiTasi(kutu, govde = kutu.querySelector(".v2-ipucu-icerik")) {
  const ust = kutu.querySelector(".v2-ipucu-sayfa-baslik");
  const ic = govde.firstElementChild;
  if (!ust || !ic?.classList.contains("v2-ipucu-baslik")) return;
  ust.textContent = ic.textContent;
  ic.remove();
}

function icerikUret(k) {
  const c = typeof k.icerik === "function" ? k.icerik() : k.icerik;
  return Array.isArray(c) ? c : [c];
}

/**
 * Yüzen kutuyu çapanın altına, sığmazsa üstüne koyar. İkisine de sığmazsa (yatay telefon) çapanın yanında ekran boyunca
 * açılır; yanda da yer yoksa üst ile alttan geniş olanına konur ve boyu oraya sınırlanır (içi kaydırılır). Eskiden ekranın
 * tepesine iliştirilip çapayı ve portreyi örtüyordu.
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
  let sol = Math.min(Math.max(KENAR, r.left + r.width / 2 - g / 2), Math.max(KENAR, window.innerWidth - g - KENAR));
  const sagda = r.right + KENAR + g <= window.innerWidth - KENAR;
  if (y <= altYer) ust = r.bottom + KENAR;
  else if (y <= ustYer) ust = r.top - KENAR - y;
  else if (sagda || r.left - KENAR - g >= KENAR) {
    const enCok = window.innerHeight - 2 * KENAR;
    const boy = Math.min(y, enCok);
    if (y > enCok) kutu.style.maxHeight = `${enCok}px`;
    ust = Math.min(Math.max(KENAR, r.top + r.height / 2 - boy / 2), window.innerHeight - KENAR - boy);
    sol = sagda ? r.right + KENAR : r.left - KENAR - g;
  } else if (altYer >= ustYer) {
    kutu.style.maxHeight = `${Math.max(0, Math.floor(altYer))}px`;
    ust = r.bottom + KENAR;
  } else {
    const boy = Math.max(0, Math.floor(ustYer));
    kutu.style.maxHeight = `${boy}px`;
    ust = r.top - KENAR - boy;
  }
  kutu.style.top = `${Math.round(ust)}px`;
  kutu.style.left = `${Math.round(sol)}px`;
}

/**
 * Telefonda açık alt sayfanın boyunu CSS'e yazar (--v2-sayfa-yukseklik). Bildirim balonları buna göre sayfanın üst
 * kenarının üstünde durur: balon sayfanın (örneğin il kartının) başlık satırını örtmez, sayfa da balonu örtmez.
 */
function sayfaBoyuYaz() {
  const boylar = acik.filter((a) => a.kutu.classList.contains("v2-ipucu-sayfa")).map((a) => Math.ceil(a.kutu.getBoundingClientRect().height));
  const stil = document.documentElement.style;
  if (boylar.length) stil.setProperty("--v2-sayfa-yukseklik", `${Math.max(...boylar)}px`);
  else stil.removeProperty("--v2-sayfa-yukseklik");
}
// İçerik yenilenince (saat akarken) ya da ekran dönünce sayfanın boyu değişir.
const sayfaGozlem = typeof ResizeObserver === "function" ? new ResizeObserver(sayfaBoyuYaz) : null;

function kapatDuzeyden(duzey) {
  while (acik.length > duzey) {
    const { capa, kutu } = acik.pop();
    sayfaGozlem?.unobserve(kutu);
    kutu.remove();
    capa.removeAttribute("aria-describedby");
    if (capa.hasAttribute("aria-expanded")) capa.setAttribute("aria-expanded", "false");
  }
  sayfaBoyuYaz();
}

/**
 * Odağı bir öğeye geri verir; odaklanma onun ipucunu açmaz (Esc'le kapanan pencerenin ardından haritanın köşesini kimlik
 * ipucu örterdi). Kaydırma yapılmaz (kaydırma açık ipuçlarını kapatırdı).
 */
export function odagiGeriVer(capa) {
  if (!capa?.isConnected) return;
  odakGeriDonuyor = true;
  try {
    capa.focus({ preventScroll: true });
  } finally {
    odakGeriDonuyor = false;
  }
}

/**
 * Açık ipuçlarının içeriğini güncel veriden yeniden üretir (saat akarken sabitlenmiş tarih ipucu eskimesin).
 * Çapası belgeden çıkmış ya da artık çizilmeyen (gizlenmiş) ipucu kapatılır: yoksa kutu sıfır boyutlu çapaya göre
 * ekranın köşesine taşınıp portreyi örterdi, ya da seçilip kapanan karar penceresinin eski satırlarını gösterirdi.
 * İçinde odak olan ya da üstünde iç içe ipucu açık olan kutuya dokunulmaz: içerik değişirse odak ve alt düzeyin
 * çapası kopardı. Yazı aynıysa DOM'a dokunulmaz.
 */
export function ipucuYenile() {
  if (!acik.length) return;
  const kopuk = acik.findIndex((a) => !a.capa.isConnected || !a.capa.getClientRects().length);
  if (kopuk >= 0) kapatDuzeyden(kopuk);
  acik.forEach((a, i) => {
    if (i < acik.length - 1 || a.kutu.contains(document.activeElement)) return;
    const k = kayit.get(a.capa);
    if (!k || typeof k.icerik !== "function") return;
    const govde = a.kutu.querySelector(".v2-ipucu-icerik");
    const yeni = h("div", { class: "v2-ipucu-icerik" }, icerikUret(k));
    basligiTasi(a.kutu, yeni);
    if (!govde || govde.textContent === yeni.textContent) return;
    const kaydirma = a.kutu.scrollTop;
    govde.replaceWith(yeni);
    konumla(a.kutu, a.capa);
    a.kutu.scrollTop = kaydirma;
  });
}

const KAYDIRMA_TUSLARI = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"]);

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
  // Sayfa bir iletişim kutusudur: adı yoksa (etiket verilmemişse) çapanın adı kullanılır, başlık boş kalmaz.
  const ad = k.etiket ?? (capa.getAttribute("aria-label") || capa.textContent.trim());
  const kutu = h(
    "div",
    {
      class: ["ipucu-kutu", "v2-ipucu", sayfa && "v2-ipucu-sayfa"],
      id,
      role: sayfa ? "dialog" : "tooltip",
      "aria-label": sayfa ? ad : null,
      "data-duzey": duzey,
    },
    sayfa
      ? h(
          "div",
          { class: "v2-ipucu-sayfa-ust" },
          h("span", { class: "v2-ipucu-sayfa-baslik" }, ad),
          h(
            "button",
            {
              type: "button",
              class: "dgm dgm-koyu dgm-simge v2-ipucu-kapat",
              "aria-label": m("ipucu.kapat"),
              onclick: () => {
                kapatDuzeyden(duzey - 1);
                odagiGeriVer(capa);
              },
            },
            ikon("kapat"),
          ),
        )
      : null,
    h("div", { class: "v2-ipucu-icerik" }, icerikUret(k)),
  );
  basligiTasi(kutu);
  katman.append(kutu);
  konumla(kutu, capa);
  capa.setAttribute("aria-describedby", id);
  if (capa.hasAttribute("aria-expanded")) capa.setAttribute("aria-expanded", "true");
  acik.push({ capa, kutu, sabit: sabit || sayfa });
  if (sayfa) {
    sayfaGozlem?.observe(kutu);
    sayfaBoyuYaz();
  }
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
      // Tuval haritasında il çapası haritanın altında kalır (fare ona değmez): üzerinde olma bilgisini harita işaretler.
      if (a.capa.hasAttribute("data-ipucu-ustunde")) break;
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
    if (capa && !odakGeriDonuyor && capa.matches(":focus-visible")) ac(capa);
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
    if (!acik.length) return;
    if (KAYDIRMA_TUSLARI.has(e.key) && !e.altKey && !e.ctrlKey && !e.metaKey) {
      // Kırpılmış kutu, çapası odaktayken klavyeyle kaydırılır (kutunun içindeki öğe odaktaysa tarayıcı kendisi kaydırır).
      const a = acik.findLast((x) => x.capa.contains(document.activeElement));
      const k = a?.kutu;
      if (!k || k.scrollHeight <= k.clientHeight + 1) return;
      // Kutu o yönde sona dayandıysa tuş tarayıcıya kalır (ör. karar penceresinin kendisi kaydırılır).
      const asagi = e.key === "ArrowDown" || e.key === "PageDown" || e.key === "End";
      if (asagi ? k.scrollTop >= k.scrollHeight - k.clientHeight - 1 : k.scrollTop <= 0) return;
      const sayfaBoyu = Math.max(24, k.clientHeight - 32);
      const adim = { ArrowDown: 40, ArrowUp: -40, PageDown: sayfaBoyu, PageUp: -sayfaBoyu }[e.key];
      e.preventDefault();
      if (adim === undefined) k.scrollTop = e.key === "Home" ? 0 : k.scrollHeight;
      else k.scrollTop += adim;
      return;
    }
    if (e.key !== "Escape") return;
    const son = acik[acik.length - 1];
    // Odak kutunun içindeyse kutu kaldırılmadan önce bakılır; sonra odak <body>'ye düşmüş olurdu.
    const odakIcerde = son.kutu.contains(document.activeElement);
    kapatDuzeyden(acik.length - 1);
    if (odakIcerde) odagiGeriVer(son.capa);
    e.stopPropagation();
  });

  window.addEventListener("resize", ipucuKapat);
  document.addEventListener(
    "scroll",
    (e) => {
      if (acik.some((a) => a.kutu.contains(e.target))) return;
      // Klavyeyle odaklanan çapayı görünür kılmak için tarayıcının yaptığı kaydırma, o çapanın ipucunu kapatmaz:
      // kutu yeniden konumlanır. Çapa kaydırılan alanın dışına çıktıysa kapanır.
      const hedef = e.target === document ? document.documentElement : e.target;
      const odak = document.activeElement;
      if (odak && hedef.contains?.(odak) && acik.some((a) => a.capa === odak) && odak.matches(":focus-visible")) {
        const r = odak.getBoundingClientRect();
        const alan = hedef === document.documentElement ? { top: 0, bottom: window.innerHeight } : hedef.getBoundingClientRect();
        if (r.bottom > alan.top && r.top < alan.bottom) {
          acik.forEach((a) => konumla(a.kutu, a.capa));
          return;
        }
      }
      ipucuKapat();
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

/** Panel yerinde yenilenirken (dom.js yenile) olduğu gibi kalan çapalar yeni içeriğin ipucunu devralır: sayılar eskimez. */
export function ipucuDevral(eski, yeni, butun) {
  if (yeni.nodeType !== 1) return;
  if (kayit.has(yeni)) kayit.set(eski, kayit.get(yeni));
  if (!butun) return;
  const [a, b] = [eski.querySelectorAll("[data-ipucu]"), yeni.querySelectorAll("[data-ipucu]")];
  b.forEach((y, i) => a[i] && kayit.has(y) && kayit.set(a[i], kayit.get(y)));
}

/** Bir çapanın ipucunu elle açar, sabit olarak (dışarı dokununca ya da Escape ile kapanır). Haritada il seçilince. */
export function ipucuAc(capa) {
  if (capa && kayit.has(capa)) ac(capa, { sabit: true });
}

/**
 * Tuval haritası için: fare bir ilin üstünde durunca harita ipucunu kendisi açtırır (sabit değil) ve ilden çıkınca
 * kapanmasını ister. Çapa görünmez bir düğmedir; fare olayları ona değil haritaya gelir.
 */
export function ipucuGoster(capa) {
  if (!capa || !kayit.has(capa) || !fareVar()) return;
  clearTimeout(kapatZamanlayici);
  ac(capa);
}

export function ipucuBirak() {
  clearTimeout(acZamanlayici);
  if (acik.length) kapatmayiPlanla();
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
